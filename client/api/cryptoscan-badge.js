/*
  GET /api/cryptoscan-badge?host=example.com
  A live CryptoScan post-quantum readiness badge for a public HTTPS endpoint, as SVG, for
  embedding on the endpoint owner's own pages. The grade comes from a fresh read-only TLS scan,
  cached for a day here and at the CDN, so a badge always reflects the endpoint as it is.
  Same safeguards as the scan API: public addresses only, HTTPS ports only, per-IP limit.
*/
import { scanEndpoint, parseTarget } from '../src/cryptoscan/tlsScan.node.js'
import { gradeTls, badgeSvg } from '../src/cryptoscan/grade.js'

const DAY = 86_400_000
const cache = new Map()
const running = new Map()
const hits = new Map()
const WINDOW_MS = 10 * 60_000
const PER_IP = 30

function limited(ip) {
  const now = Date.now()
  for (const [k, v] of hits) if (now - v.start > WINDOW_MS) hits.delete(k)
  const h = hits.get(ip)
  if (!h) { hits.set(ip, { start: now, n: 1 }); return false }
  h.n += 1
  return h.n > PER_IP
}

function send(res, svg, maxAge) {
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8')
  res.setHeader('Cache-Control', `public, max-age=${Math.min(maxAge, 3600)}, s-maxage=${maxAge}`)
  // embeddable on other sites
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'")
  res.status(200).send(svg)
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return res.status(405).end()
  }
  const url = new URL(req.url, 'http://x')
  const t = parseTarget(url.searchParams.get('host'))
  if (!t || t.error) return send(res, badgeSvg('?', 'invalid host'), 3600)
  const key = `${t.host}:${t.port}`

  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < DAY) return send(res, badgeSvg(hit.grade), 86_400)

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()
  if (limited(ip)) return send(res, badgeSvg('…', 'try later'), 60)

  let job = running.get(key)
  if (!job) {
    job = scanEndpoint(key).finally(() => running.delete(key))
    running.set(key, job)
  }
  let r
  try { r = await job } catch { r = { error: 'scan' } }
  if (r.error) return send(res, badgeSvg('?', 'unavailable'), 600)
  const { grade } = gradeTls(r.findings)
  for (const [k, v] of cache) if (Date.now() - v.at > DAY) cache.delete(k)
  cache.set(key, { at: Date.now(), grade })
  return send(res, badgeSvg(grade), 86_400)
}
