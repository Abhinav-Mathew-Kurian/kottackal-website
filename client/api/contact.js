/*
  POST /api/contact: the website's contact form.
  Runs as a Vercel function in production and is mounted by server/index.js in development.

  Every message goes straight into the admin panel (/admin), through the store in ./_store.js.
  An email copy is optional, through Resend's HTTPS API (no SDK), when the host sets:
    RESEND_API_KEY   the API key (without it no email is sent; the panel still gets the message)
    CONTACT_TO       where the copy lands (default director@kottackal.org)
    CONTACT_FROM     a sender on a domain verified in Resend, e.g. "Kottackal website <web@kottackal.org>"
  With neither a store nor Resend configured the endpoint answers 503 and the form tells the
  visitor to email directly.

  Defences: JSON only, small body, same-origin check, strict field validation and length caps,
  a honeypot field, a minimum fill time, a per-IP limit, and no user text ever reaches a header.
*/

import { randomUUID } from 'node:crypto'
import { storeReady, putMessage } from './_store.js'
import { validate } from '../src/contactRules.js'

const MIN_FILL_MS = 2500
const MAX_FILL_MS = 1000 * 60 * 60 * 6

/* best effort per instance: 5 messages per IP per 10 minutes */
const WINDOW_MS = 10 * 60_000
const PER_IP = 5
const seen = new Map()
function limited(ip) {
  const now = Date.now()
  for (const [k, v] of seen) if (now - v.start > WINDOW_MS) seen.delete(k)
  const h = seen.get(ip)
  if (!h) { seen.set(ip, { start: now, n: 1 }); return false }
  h.n += 1
  return h.n > PER_IP
}

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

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

async function deliver(f) {
  const key = process.env.RESEND_API_KEY
  if (!key) return { ok: false, unconfigured: true }
  const to = process.env.CONTACT_TO || 'director@kottackal.org'
  const from = process.env.CONTACT_FROM || 'Kottackal website <onboarding@resend.dev>'
  const subject = `Website enquiry · ${f.topic} · ${f.name}`.slice(0, 180)
  const rows = [['Name', f.name], ['Email', f.email], ['Organisation', f.company || '—'], ['Topic', f.topic]]
  const html =
    `<table style="font:14px/1.5 sans-serif;border-collapse:collapse">${rows
      .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#666">${k}</td><td style="padding:4px 0">${esc(v)}</td></tr>`)
      .join('')}</table>` +
    `<p style="font:14px/1.6 sans-serif;white-space:pre-wrap;margin-top:16px">${esc(f.message)}</p>`
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${f.message}`

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 8000)
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: f.email, subject, html, text }),
      signal: ctrl.signal,
    })
    return { ok: r.ok }
  } catch {
    return { ok: false }
  } finally {
    clearTimeout(timer)
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  // GET: can the form deliver right now? The page hides the form (and shows the email address) when not
  if (req.method === 'GET') return res.status(200).json({ ready: storeReady() || Boolean(process.env.RESEND_API_KEY) })
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'method' })
  }
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return res.status(415).json({ error: 'type' })
  if (Number(req.headers['content-length'] || 0) > 16_384) return res.status(413).json({ error: 'size' })
  if (!sameOrigin(req)) return res.status(403).json({ error: 'origin' })

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()
  if (limited(ip)) return res.status(429).json({ error: 'rate' })

  const body = req.body && typeof req.body === 'object' ? req.body : {}
  // bots: a filled honeypot or an impossible fill time gets a quiet "thanks" and nothing is sent
  const elapsed = Date.now() - Number(body.t || 0)
  if (body.website || !(elapsed > MIN_FILL_MS && elapsed < MAX_FILL_MS)) return res.status(200).json({ ok: true })

  const { fields, errors } = validate(body)
  if (Object.keys(errors).length) return res.status(422).json({ error: 'invalid', fields: errors })

  // 1. the admin panel
  let saved = false
  if (storeReady()) {
    try {
      await putMessage({ id: randomUUID(), at: new Date().toISOString(), read: false, ...fields })
      saved = true
    } catch {
      saved = false
    }
  }
  // 2. an optional email copy; when the message is already saved, a mail failure is not the visitor's problem
  const sent = await deliver(fields)
  if (saved || sent.ok) return res.status(200).json({ ok: true })
  if (!storeReady() && sent.unconfigured) return res.status(503).json({ error: 'unconfigured' })
  return res.status(502).json({ error: 'delivery' })
}
