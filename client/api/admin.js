/*
  /api/admin: the admin panel's API (the page is /admin).
    GET   list every contact-form message, newest first
    POST  { action: 'read' | 'unread' | 'delete', id }

  Access: the password in ADMIN_PASSWORD (set on the host, never in the code), sent as
  "Authorization: Bearer <password>". Without ADMIN_PASSWORD the endpoint answers 503.
  Wrong passwords are limited per IP, and POST must come from this site.
*/

import { createHash, timingSafeEqual } from 'node:crypto'
import { storeReady, listMessages, getMessage, putMessage, deleteMessage } from './_store.js'

/* best effort per instance: 10 wrong passwords per IP per 15 minutes */
const WINDOW_MS = 15 * 60_000
const MAX_FAILS = 10
const fails = new Map()
function blocked(ip) {
  const now = Date.now()
  for (const [k, v] of fails) if (now - v.start > WINDOW_MS) fails.delete(k)
  return (fails.get(ip)?.n || 0) >= MAX_FAILS
}
function failed(ip) {
  const h = fails.get(ip)
  if (!h) fails.set(ip, { start: Date.now(), n: 1 })
  else h.n += 1
}

const digest = (s) => createHash('sha256').update(String(s)).digest()
function authorised(req) {
  const want = process.env.ADMIN_PASSWORD
  const got = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!want || !got) return false
  return timingSafeEqual(digest(got), digest(want))
}

function sameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return false
  const host = req.headers['x-forwarded-host'] || req.headers.host
  try {
    const o = new URL(origin)
    if (o.host === host) return true
    return process.env.NODE_ENV !== 'production' && /^(localhost|127\.0\.0\.1)$/.test(o.hostname)
  } catch {
    return false
  }
}

const ID_RE = /^[0-9a-f-]{36}$/

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'method' })
  }
  if (!process.env.ADMIN_PASSWORD || !storeReady()) return res.status(503).json({ error: 'unconfigured' })

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()
  if (blocked(ip)) return res.status(429).json({ error: 'rate' })
  if (!authorised(req)) {
    failed(ip)
    return res.status(401).json({ error: 'auth' })
  }

  try {
    if (req.method === 'GET') return res.status(200).json({ messages: await listMessages() })

    if (!sameOrigin(req)) return res.status(403).json({ error: 'origin' })
    const { action, id } = req.body && typeof req.body === 'object' ? req.body : {}
    if (typeof id !== 'string' || !ID_RE.test(id)) return res.status(400).json({ error: 'id' })
    if (action === 'delete') {
      await deleteMessage(id)
      return res.status(200).json({ ok: true })
    }
    if (action === 'read' || action === 'unread') {
      const m = await getMessage(id)
      if (!m) return res.status(404).json({ error: 'missing' })
      await putMessage({ ...m, read: action === 'read' })
      return res.status(200).json({ ok: true })
    }
    return res.status(400).json({ error: 'action' })
  } catch {
    return res.status(502).json({ error: 'store' })
  }
}
