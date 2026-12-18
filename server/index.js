import 'dotenv/config'
import express from 'express'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import contact from '../client/api/contact.js'
import admin from '../client/api/admin.js'
import cryptoscanTls from '../client/api/cryptoscan-tls.js'
import cryptoscanBadge from '../client/api/cryptoscan-badge.js'

/*
  Hardened server for the Kottackal site.
  - Serves the built client (client/dist) and a tiny read-only API.
  - Security headers on every response (one list, shared with vercel.json and _headers).
  - GET and HEAD only, except POST /api/contact (JSON, 16 KB cap) and POST /api/admin; small per-IP rate limit.
  - No stack traces, framework banners, directory listings or dotfiles.
*/

const here = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.resolve(here, '../client/dist')
const HEADERS = JSON.parse(readFileSync(path.join(here, 'security-headers.json'), 'utf8'))
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)
const PROD = process.env.NODE_ENV === 'production'

const app = express()
app.disable('x-powered-by')
app.disable('etag')
app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false)

// security headers on everything
app.use((req, res, next) => {
  for (const [k, v] of HEADERS) {
    if (k === 'Strict-Transport-Security' && !PROD) continue // HSTS only over real HTTPS
    res.setHeader(k, v)
  }
  next()
})

// read-only site: refuse every method but GET and HEAD
app.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') return next()
  if (req.method === 'POST' && (req.path === '/api/contact' || req.path === '/api/admin' || req.path === '/api/cryptoscan-tls')) return next()
  if (req.method === 'OPTIONS' && ALLOWED_ORIGINS.length) return next()
  res.setHeader('Allow', 'GET, HEAD')
  return res.status(405).end()
})

// reject oversized URLs and path tricks early
app.use((req, res, next) => {
  if (req.url.length > 2048 || req.url.includes('\0') || /%2e%2e|\.\.[/\\]/i.test(req.url)) return res.status(400).end()
  next()
})

// hidden files and host config never resolve (only /.well-known is public)
app.use((req, res, next) => {
  const p = decodeURIComponent(req.path)
  if (/(^|\/)\.(?!well-known(\/|$))/.test(p) || /^\/_(headers|redirects)$/.test(p)) return res.status(404).end()
  next()
})

// small in-memory rate limit: 120 requests per minute per IP
const WINDOW_MS = 60_000
const LIMIT = Number(process.env.RATE_LIMIT || 120)
const hits = new Map()
setInterval(() => {
  const now = Date.now()
  for (const [ip, h] of hits) if (now - h.start > WINDOW_MS) hits.delete(ip)
}, WINDOW_MS).unref()
app.use((req, res, next) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown'
  const now = Date.now()
  const h = hits.get(ip)
  if (!h || now - h.start > WINDOW_MS) { hits.set(ip, { start: now, n: 1 }); return next() }
  h.n += 1
  if (h.n > LIMIT) {
    res.setHeader('Retry-After', String(Math.ceil((h.start + WINDOW_MS - now) / 1000)))
    return res.status(429).end()
  }
  next()
})

// API: read-only, same-origin by default; cross-origin only for listed origins
const api = express.Router()
api.use((req, res, next) => {
  const origin = req.headers.origin
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD')
    if (req.method === 'OPTIONS') return res.status(204).end()
  } else if (req.method === 'OPTIONS') {
    return res.status(405).end()
  }
  res.setHeader('Cache-Control', 'no-store')
  next()
})
const projects = [
  { id: 'trust-q', specialty: 'GRID RESILIENCE', name: 'TRUST-Q' },
  { id: 'vericura-ai', specialty: 'HEALTHCARE', name: 'VeriCura AI' },
  { id: 'greenpoint', specialty: 'ENERGY', name: 'GreenPoint' },
  { id: 'tradetrip', specialty: 'TRADE FINANCE', name: 'TradeTrip' },
]
api.get('/health', (_, res) => res.json({ ok: true }))
api.get('/projects', (_, res) => res.json(projects))
// the contact form: same handler as the Vercel function in client/api/contact.js
api.get('/contact', (req, res, next) => contact(req, res).catch(next))
api.post('/contact', express.json({ limit: '16kb', strict: true }), (req, res, next) => contact(req, res).catch(next))
// the admin panel's API: same handler as client/api/admin.js
api.get('/admin', (req, res, next) => admin(req, res).catch(next))
api.post('/admin', express.json({ limit: '2kb', strict: true }), (req, res, next) => admin(req, res).catch(next))
// CryptoScan TLS scan: same handler as the Vercel function in client/api/cryptoscan-tls.js
api.post('/cryptoscan-tls', express.json({ limit: '2kb', strict: true }), (req, res, next) => cryptoscanTls(req, res).catch(next))
// CryptoScan live badge: same handler as client/api/cryptoscan-badge.js
api.get('/cryptoscan-badge', (req, res, next) => cryptoscanBadge(req, res).catch(next))
api.use((_, res) => res.status(404).json({ error: 'not found' }))
app.use('/api', api)

// the built site
if (existsSync(DIST)) {
  app.use('/assets', express.static(path.join(DIST, 'assets'), {
    dotfiles: 'deny', index: false, redirect: false, fallthrough: false,
    immutable: true, maxAge: '1y',
  }))
  app.use(express.static(DIST, {
    dotfiles: 'ignore', index: false, redirect: false,
    setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache'),
  }))
  app.use('/.well-known', express.static(path.join(DIST, '.well-known'), { dotfiles: 'allow', index: false }))
  const indexHtml = path.join(DIST, 'index.html')
  // single-page app: unknown paths get the app shell (the router shows its own 404)
  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(indexHtml)
  })
}

// nothing else, and never a stack trace
app.use((_, res) => res.status(404).end())
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (!PROD) console.error(err)
  res.status(err.status && err.status < 500 ? err.status : 500).end()
})

const port = Number(process.env.PORT || 5000)
const server = app.listen(port, () => console.log(`Kottackal site on port ${port}`))
server.headersTimeout = 15_000
server.requestTimeout = 15_000
server.keepAliveTimeout = 5_000
