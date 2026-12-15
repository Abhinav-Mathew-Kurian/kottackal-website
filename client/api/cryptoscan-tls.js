/*
  POST /api/cryptoscan-tls  { target, consent: true }
  CryptoScan's hosted website scan: TLS handshakes plus passive web checks (headers, cookies,
  redirects, DNS, certificate-log subdomains, front-end libraries, security.txt), and the same
  post-quantum check on the domain's own servers beyond its CDN and on its mail servers. Runs as a Vercel function in production and is
  mounted by server/index.js in development.

  Safeguards: same-origin only, JSON only, explicit authorisation flag, HTTPS ports only,
  public addresses only (resolved once and pinned), a per-IP limit, a per-target cooldown
  with a short result cache, and a hard time budget. Nothing about the scan is stored.
*/
import { scanEndpoint, parseTarget } from '../src/cryptoscan/tlsScan.node.js'
import { scanWeb } from '../src/cryptoscan/webScan.node.js'
import { scanEstate } from '../src/cryptoscan/estateScan.node.js'

const WINDOW_MS = 10 * 60_000
const PER_IP = 8
const CACHE_MS = 5 * 60_000
const hits = new Map()
const cache = new Map()
const running = new Map()

function limited(ip) {
  const now = Date.now()
  for (const [k, v] of hits) if (now - v.start > WINDOW_MS) hits.delete(k)
  const h = hits.get(ip)
  if (!h) { hits.set(ip, { start: now, n: 1 }); return false }
  h.n += 1
  return h.n > PER_IP
}

function sameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return false
  const host = req.headers['x-forwarded-host'] || req.headers.host
  try {
    const o = new URL(origin)
    if (o.host === host) return true
    if (process.env.NODE_ENV !== 'production' && /^(localhost|127\.0\.0\.1)$/.test(o.hostname)) return true
    return (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).includes(origin)
  } catch {
    return false
  }
}

const MESSAGES = {
  invalid: 'Enter a public domain name, such as example.com.',
  port: 'Only HTTPS ports are scanned (443, 8443, 4443, 4433, 9443, 10443).',
  private: 'That address is private or reserved. CryptoScan only scans public endpoints.',
  dns: 'That name does not resolve.',
  timeout: 'The endpoint did not answer in time.',
  connect: 'No TLS handshake was possible with that endpoint.',
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'method' })
  }
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return res.status(415).json({ error: 'type' })
  if (Number(req.headers['content-length'] || 0) > 2048) return res.status(413).json({ error: 'size' })
  if (!sameOrigin(req)) return res.status(403).json({ error: 'origin' })

  const body = req.body && typeof req.body === 'object' ? req.body : {}
  if (body.consent !== true) return res.status(422).json({ error: 'consent', message: 'Confirm you are authorised to scan this endpoint.' })
  const t = parseTarget(body.target)
  if (!t || t.error) return res.status(422).json({ error: t?.error || 'invalid', message: MESSAGES[t?.error || 'invalid'] })

  const key = `${t.host}:${t.port}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < CACHE_MS) return res.status(200).json({ ...hit.result, cached: true })

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()
  if (limited(ip)) return res.status(429).json({ error: 'rate', message: 'Scan limit reached. Try again in a few minutes.' })

  // one scan per target at a time: concurrent requests share it
  let job = running.get(key)
  if (!job) {
    // TLS handshakes and the passive web checks run side by side
    // and, once the web checks have the hostname list, the servers beyond the CDN edge
    const webP = scanWeb(key).catch(() => ({ error: 'web' }))
    const estateP = scanEstate(key, { web: webP, deadline: Date.now() + 25_000 }).catch(() => ({ error: 'estate' }))
    job = Promise.all([scanEndpoint(key), webP, estateP])
      .then(([tls, web, estate]) => (tls.error ? tls : {
        ...tls,
        web: web.error ? { error: web.error } : { finalUrl: web.finalUrl, status: web.status, redirects: web.redirects, subdomains: web.subdomains },
        estate: estate.error ? null : { edge: estate.edge, own: estate.own, mail: estate.mail },
        findings: [...tls.findings, ...(web.findings || []), ...(estate.findings || [])],
      }))
      .finally(() => running.delete(key))
    running.set(key, job)
  }
  let result
  try { result = await job } catch { return res.status(500).json({ error: 'scan', message: 'The scan failed.' }) }
  if (result.error) return res.status(result.error === 'timeout' || result.error === 'connect' ? 502 : 422).json({ error: result.error, message: MESSAGES[result.error] || 'The scan failed.' })

  for (const [k, v] of cache) if (Date.now() - v.at > CACHE_MS) cache.delete(k)
  cache.set(key, { at: Date.now(), result })
  return res.status(200).json(result)
}
