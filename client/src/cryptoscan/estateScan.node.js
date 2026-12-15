/*
  CryptoScan "beyond the edge" checks (Node only: /api/cryptoscan-tls and the CLI).

  A site behind a CDN shows the CDN's TLS settings, not the company's. This module:
    1. names the edge network in front of the scanned host (response headers, DNS),
    2. checks the company's own hostnames from public certificate logs that are NOT behind
       a CDN or hosting platform (api., vpn., portal., mail. …) for post-quantum key exchange,
    3. checks the domain's mail servers (its MX records) the same way, over STARTTLS.

  Same line as the rest of the scanner: only names the domain publishes itself (DNS, CT logs),
  only ordinary handshakes that any client or mail server makes, closed straight away.
  No origin-address discovery: what a CDN hides stays hidden.
*/
import tls from 'node:tls'
import net from 'node:net'
import dns from 'node:dns/promises'
import { finding } from './rules.js'
import { parseTarget, resolvePublic } from './tlsScan.node.js'
import { apexOf, onPlatform, isSuffix } from './webScan.node.js'

const PQ_GROUP = 'X25519MLKEM768'
const EHLO = 'cryptoscan.kottackal.com'
const MAX_HOSTS = 6
const MAX_RESOLVE = 30
const MAX_MX = 2

/* ---------- who is in front: CDNs and hosting platforms ---------- */

/* response headers of the scanned page → provider */
const HEADER_RULES = [
  ['Cloudflare', (h) => h['cf-ray'] || /cloudflare/i.test(h.server || '')],
  ['Amazon CloudFront', (h) => h['x-amz-cf-id'] || /cloudfront/i.test(h.via || '')],
  ['Akamai', (h) => /akamai/i.test(h.server || '') || Object.keys(h).some((k) => k.startsWith('x-akamai')) || /ak_p/.test(h['server-timing'] || '')],
  ['Fastly', (h) => h['x-fastly-request-id'] || (/^cache-/i.test(h['x-served-by'] || '') && /varnish/i.test(h.via || ''))],
  ['Vercel', (h) => h['x-vercel-id'] || /^vercel$/i.test(h.server || '')],
  ['Netlify', (h) => h['x-nf-request-id'] || /netlify/i.test(h.server || '')],
  ['Azure Front Door', (h) => h['x-azure-ref'] || h['x-fd-int-roxy-purgeid']],
  ['Imperva', (h) => h['x-iinfo'] || /imperva|incapsula/i.test(h['x-cdn'] || '')],
  ['Sucuri', (h) => h['x-sucuri-id']],
  ['Bunny CDN', (h) => /bunnycdn/i.test(h.server || '')],
  ['Google', (h) => /^(gws|esf|gse|sffe)$/i.test(h.server || '') || /\b1\.1 google\b/i.test(h.via || '')],
]
const HEADER_EVIDENCE = { Cloudflare: 'cf-ray / server header', 'Amazon CloudFront': 'x-amz-cf-id / via header', Akamai: 'Akamai server headers', Fastly: 'Fastly cache headers', Vercel: 'x-vercel-id header', Netlify: 'x-nf-request-id header', 'Azure Front Door': 'x-azure-ref header', Imperva: 'x-iinfo header', Sucuri: 'x-sucuri-id header', 'Bunny CDN': 'server header', Google: 'Google front-end headers' }

export function edgeFromHeaders(headers = {}) {
  for (const [name, test] of HEADER_RULES) if (test(headers)) return { provider: name, evidence: HEADER_EVIDENCE[name] }
  return null
}

/* DNS alias targets → provider */
const CNAME_RULES = [
  [/\.cdn\.cloudflare\.net$/, 'Cloudflare'],
  [/\.(edgekey|edgesuite|akamaiedge|akamai|akamaized|akamaihd)\.net$/, 'Akamai'],
  [/\.cloudfront\.net$/, 'Amazon CloudFront'],
  [/\.(fastly|fastlylb)\.net$/, 'Fastly'],
  [/\.(azurefd|azureedge|msecnd)\.net$/, 'Azure Front Door'],
  [/\.azurewebsites\.net$/, 'Azure App Service'],
  [/(\.vercel-dns\.com|\.vercel\.app)$/, 'Vercel'],
  [/\.netlify\.(app|com)$/, 'Netlify'],
  [/(^|\.)googlehosted\.com$/, 'Google'],
  [/\.(incapdns|impervadns)\.net$/, 'Imperva'],
  [/\.b-cdn\.net$/, 'Bunny CDN'],
  [/\.(llnwd|edgecastcdn)\.net$/, 'Edgio'],
  [/\.github\.io$/, 'GitHub Pages'],
  [/\.myshopify\.com$/, 'Shopify'],
  [/\.wixdns\.net$/, 'Wix'],
  [/\.squarespace\.com$/, 'Squarespace'],
  [/\.herokudns\.com$/, 'Heroku'],
  [/\.(hubspot|hs-sites)\.(net|com)$/, 'HubSpot'],
  [/\.zendesk\.com$/, 'Zendesk'],
  [/\.(ghost\.io|webflow\.io|framer\.app)$/, 'Website builder'],
]

/* published address ranges of the proxies that sit in front without a DNS alias */
const RANGES = {
  Cloudflare: [
    '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20',
    '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
    '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32',
  ],
  Fastly: [
    '23.235.32.0/20', '43.249.72.0/22', '103.244.50.0/24', '103.245.222.0/23', '103.245.224.0/24', '104.156.80.0/20', '140.248.64.0/18',
    '140.248.128.0/17', '146.75.0.0/17', '151.101.0.0/16', '157.52.64.0/18', '167.82.0.0/17', '167.82.128.0/20', '167.82.160.0/20',
    '167.82.224.0/20', '172.111.64.0/18', '185.31.16.0/22', '199.27.72.0/21', '199.232.0.0/16',
  ],
  Vercel: ['76.76.21.0/24', '216.198.79.0/24', '66.33.60.0/24'],
}
const RANGE_LISTS = Object.entries(RANGES).map(([name, cidrs]) => {
  const l = new net.BlockList()
  for (const c of cidrs) { const [a, p] = c.split('/'); l.addSubnet(a, Number(p), a.includes(':') ? 'ipv6' : 'ipv4') }
  return [name, l]
})
const providerOfIp = (ip) => {
  const fam = net.isIP(ip) === 6 ? 'ipv6' : 'ipv4'
  for (const [name, l] of RANGE_LISTS) if (l.check(ip, fam)) return name
  return null
}

/* reverse-DNS names of edge networks with too many ranges to list */
const PTR_RULES = [
  [/\.akamaitechnologies\.com$/, 'Akamai'],
  [/\.cloudfront\.net$/, 'Amazon CloudFront'],
  [/\.1e100\.net$/, 'Google'],
]

const withTimeout = (p, ms, fallback) => Promise.race([p, new Promise((r) => setTimeout(() => r(fallback), ms))])

async function cnameChain(host) {
  const out = []
  let cur = host
  for (let i = 0; i < 6; i++) {
    const r = await withTimeout(dns.resolveCname(cur).catch(() => []), 2500, [])
    if (!r.length) break
    cur = r[0].toLowerCase().replace(/\.$/, '')
    out.push(cur)
  }
  return out
}

/* which edge network or platform serves this name, if any: { provider, evidence } or null */
export async function providerOfHost(host, ip) {
  const chain = await cnameChain(host)
  for (const name of chain) for (const [re, p] of CNAME_RULES) if (re.test(name)) return { provider: p, evidence: `DNS alias ${name}` }
  if (ip) {
    const r = providerOfIp(ip)
    if (r) return { provider: r, evidence: `address ${ip} in ${r}'s published ranges` }
    const ptr = await withTimeout(dns.reverse(ip).catch(() => []), 2000, [])
    for (const n of ptr) for (const [re, p] of PTR_RULES) if (re.test(n)) return { provider: p, evidence: `reverse DNS ${n}` }
  }
  return null
}

/* ---------- handshakes ---------- */

/* one TLS handshake on a fresh connection or an upgraded socket; resolves with what was negotiated */
function tlsHandshake({ ip, port, servername, socket, pqOnly, timeout = 5000 }) {
  return new Promise((resolve) => {
    let s
    let settled = false
    const done = (r) => { if (settled) return; settled = true; try { s?.destroy(); socket?.destroy() } catch { /* closed */ } resolve(r) }
    try {
      s = tls.connect({
        ...(socket ? { socket } : { host: ip, port }),
        servername, rejectUnauthorized: false,
        ...(pqOnly ? { minVersion: 'TLSv1.3', ecdhCurve: PQ_GROUP } : { minVersion: 'TLSv1', ciphers: 'DEFAULT:@SECLEVEL=0' }),
      }, () => {
        const k = s.getEphemeralKeyInfo?.() || {}
        done({ ok: true, protocol: s.getProtocol(), group: pqOnly ? PQ_GROUP : k.name || null })
      })
    } catch (e) { return done({ ok: false, error: e.code || 'unsupported', local: true }) }
    s.setTimeout(timeout, () => done({ ok: false, error: 'timeout' }))
    s.on('error', (e) => done({ ok: false, error: e.code || 'error' }))
  })
}

/* the post-quantum handshake first; if refused, an ordinary one to say what is offered instead */
async function pqProbe(connect) {
  const pq = await connect(true)
  if (pq.ok) return { result: 'pq', protocol: pq.protocol, group: PQ_GROUP }
  if (pq.local) return { result: 'unknown' }
  const plain = await connect(false)
  if (plain.ok) return { result: 'classical', protocol: plain.protocol, group: plain.group }
  return { result: pq.error === 'timeout' && plain.error === 'timeout' ? 'no-answer' : 'no-tls', error: plain.error }
}

/* plain TCP connection that resolves once open */
function tcp(ip, port, timeout) {
  return new Promise((resolve) => {
    const s = net.connect({ host: ip, port })
    const fail = (e) => { s.destroy(); resolve({ ok: false, error: e }) }
    s.setTimeout(timeout, () => fail('timeout'))
    s.once('error', (e) => fail(e.code || 'error'))
    s.once('connect', () => { s.setTimeout(0); s.removeAllListeners('error'); resolve({ ok: true, socket: s }) })
  })
}

/* read one (possibly multi-line) SMTP reply */
function smtpReply(socket, timeout) {
  return new Promise((resolve) => {
    let buf = ''
    const finish = (r) => { clearTimeout(t); socket.off('data', on); socket.off('error', err); socket.off('close', err); resolve(r) }
    const on = (d) => {
      buf += d.toString('latin1')
      if (buf.length > 16_000) return finish({ code: 0, text: buf })
      const lines = buf.split(/\r?\n/).filter(Boolean)
      const last = lines[lines.length - 1]
      if (/\r?\n$/.test(buf) && /^\d{3} /.test(last || '')) finish({ code: Number(last.slice(0, 3)), text: buf })
    }
    const err = () => finish({ code: 0, text: buf })
    const t = setTimeout(err, timeout)
    socket.on('data', on)
    socket.once('error', err)
    socket.once('close', err)
  })
}

/* SMTP greeting → EHLO → STARTTLS; resolves with the socket ready for TLS, or the reason not */
async function smtpStartTls(ip, port, timeout) {
  const c = await tcp(ip, port, timeout)
  if (!c.ok) return { ok: false, error: c.error, closed: true }
  const s = c.socket
  s.on('error', () => {})
  const hello = await smtpReply(s, timeout)
  if (hello.code !== 220) { s.destroy(); return { ok: false, error: 'greeting' } }
  s.write(`EHLO ${EHLO}\r\n`)
  const ehlo = await smtpReply(s, timeout)
  if (ehlo.code !== 250) { s.destroy(); return { ok: false, error: 'ehlo' } }
  if (!/^250[ -]STARTTLS\b/im.test(ehlo.text)) { s.write('QUIT\r\n'); s.destroy(); return { ok: false, error: 'no-starttls' } }
  s.write('STARTTLS\r\n')
  const go = await smtpReply(s, timeout)
  if (go.code !== 220) { s.destroy(); return { ok: false, error: 'starttls-refused' } }
  s.removeAllListeners('data')
  return { ok: true, socket: s }
}

/* ---------- mail servers ---------- */

const MAIL_PROVIDERS = [
  [/(^|\.)(google|googlemail)\.com$/, 'Google Workspace'],
  [/\.mail\.protection\.outlook\.com$|(^|\.)outlook\.com$/, 'Microsoft 365'],
  [/(^|\.)zoho\.(com|in|eu|com\.au|jp)$|(^|\.)zohomail\.(com|in)$/, 'Zoho Mail'],
  [/(^|\.)mgovcloud\.in$/, 'Government mail cloud (mgovcloud)'],
  [/(^|\.)(pphosted|ppe-hosted)\.com$/, 'Proofpoint'],
  [/(^|\.)mimecast\.(com|co\.za)$/, 'Mimecast'],
  [/(^|\.)barracudanetworks\.com$/, 'Barracuda'],
  [/(^|\.)iphmx\.com$/, 'Cisco Secure Email'],
  [/(^|\.)protonmail\.ch$/, 'Proton Mail'],
  [/(^|\.)messagingengine\.com$/, 'Fastmail'],
  [/(^|\.)amazonaws\.com$/, 'Amazon SES / WorkMail'],
  [/(^|\.)secureserver\.net$/, 'GoDaddy'],
  [/(^|\.)yahoodns\.net$/, 'Yahoo'],
  [/(^|\.)titan\.email$/, 'Titan'],
  [/(^|\.)hostinger\.(com|in)$/, 'Hostinger'],
  [/(^|\.)mailgun\.org$/, 'Mailgun'],
  [/(^|\.)rediffmailpro\.com$/, 'Rediffmail Pro'],
  [/(^|\.)icloud\.com$/, 'iCloud Mail'],
  [/(^|\.)emailsrvr\.com$/, 'Rackspace'],
  [/(^|\.)messagelabs\.com$/, 'Broadcom Email Security'],
  [/(^|\.)hydra\.sophos\.com$/, 'Sophos'],
  [/(^|\.)tmes\.trendmicro\.(com|eu)$/, 'Trend Micro'],
  [/(^|\.)ovh\.net$/, 'OVHcloud'],
]
const mailProvider = (mx) => MAIL_PROVIDERS.find(([re]) => re.test(mx))?.[1] || null

export async function checkMx(host, deadline) {
  const provider = mailProvider(host)
  const ip = await withTimeout(resolvePublic(host), 3000, undefined)
  if (!ip) return { host, provider, result: 'unresolved' }
  const left = () => deadline - Date.now()
  const t = () => Math.max(500, Math.min(5000, left() - 300))

  // the mail port itself first; many networks block outbound 25, so fall back to the
  // same server's submission ports, which run the same TLS stack on most mail servers
  let port = null
  for (const set of [[25], [465, 587]]) {
    if (left() < 1500) break
    const tries = await Promise.all(set.map((p) => tcp(ip, p, t()).then((r) => { r.socket?.destroy(); return r.ok ? p : null })))
    port = tries.find(Boolean) || null
    if (port) break
  }
  if (!port) return { host, provider, ip, result: 'unreachable' }

  const connect = async (pqOnly) => {
    if (left() < 1200) return { ok: false, error: 'budget' }
    if (port === 465) return tlsHandshake({ ip, port, servername: host, pqOnly, timeout: t() })
    const st = await smtpStartTls(ip, port, t())
    if (!st.ok) return { ok: false, error: st.error }
    return tlsHandshake({ socket: st.socket, servername: host, pqOnly, timeout: t() })
  }
  const r = await pqProbe(connect)
  // a port that opens but never completes a session tells us nothing: count it as unreachable
  if (!['pq', 'classical'].includes(r.result) && r.error !== 'no-starttls') return { host, provider, ip, result: 'unreachable' }
  return { host, provider, ip, port, ...r }
}

/* ---------- own hostnames from certificate logs ---------- */

const KEY_NAMES = /^(api|mail|webmail|smtp|imap|vpn|remote|portal|login|auth|sso|id|accounts?|secure|my|app|apps|admin|owa|autodiscover|exchange|citrix|gateway|gw|connect|pay|payments?|online|netbanking|ibank|corp|intranet|extranet|crm|erp|hr|files?|ftp|sftp|cloud|support|helpdesk|status)\./i

function candidates(list, target, apex) {
  const names = [...new Set(list)].filter((n) => n !== target && n !== `www.${target}` && target !== `www.${n}` && !n.includes('*'))
  const rank = (n) => (KEY_NAMES.test(n) ? 0 : 1) * 1000 + n.split('.').length * 50 + n.length
  return names.filter((n) => n === apex || n.endsWith(`.${apex}`)).sort((a, b) => rank(a) - rank(b)).slice(0, MAX_RESOLVE)
}

async function pool(items, n, fn) {
  const out = new Array(items.length)
  let i = 0
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k]) }
  }))
  return out
}

async function checkOwnHosts(list, target, apex, deadline) {
  const left = () => deadline - Date.now()
  const names = candidates(list, target, apex)
  const resolved = (await pool(names, 8, async (host) => {
    if (left() < 2000) return null
    const ip = await withTimeout(resolvePublic(host), 2500, undefined)
    if (!ip) return null
    const p = await providerOfHost(host, ip)
    return { host, ip, provider: p?.provider || null, evidence: p?.evidence || null }
  })).filter(Boolean)

  const onEdge = resolved.filter((h) => h.provider)
  const own = []
  const seenIp = new Set()
  for (const h of resolved.filter((x) => !x.provider)) {
    if (seenIp.has(h.ip)) continue // several names on one server: one check covers them
    seenIp.add(h.ip)
    own.push(h)
    if (own.length >= MAX_HOSTS) break
  }
  const checked = await pool(own, 3, async (h) => {
    const t = () => Math.max(500, Math.min(5000, left() - 300))
    const r = left() < 1500 ? { result: 'not-checked' } : await pqProbe((pqOnly) => (left() < 1200 ? Promise.resolve({ ok: false, error: 'budget' }) : tlsHandshake({ ip: h.ip, port: 443, servername: h.host, pqOnly, timeout: t() })))
    return { ...h, ...r }
  })
  return { resolved: resolved.length, considered: names.length, onEdge, own: checked }
}

/* ---------- findings ---------- */

const tlsName = (p) => (p || '').replace(/^TLSv/, 'TLS ')
const E = (o) => finding({ source: 'estate', method: 'TLS handshake', cls: 'confirmed', confidence: 'High', ...o })

function hostFinding(h, kind) {
  const port = kind === 'mail' ? h.port : 443
  const where = `${h.host}:${port}`
  const asset = kind === 'mail' ? 'Mail server' : 'Own server'
  const via = kind === 'mail' && port !== 25 ? ` (checked on port ${port}; port 25 was not reachable from the scanner)` : ''
  const hosted = h.provider ? `Run by ${h.provider}: ` : ''
  if (h.result === 'pq') {
    return E({ location: where, asset, algo: 'Hybrid', name: 'Post-quantum key exchange', detail: `${h.host} · ${tlsName(h.protocol)}, ${PQ_GROUP}${h.provider ? ` · ${h.provider}` : ''}`, evidence: `TLS 1.3 handshake completed offering only ${PQ_GROUP}${via}`, fix: `${hosted}Hybrid post-quantum key exchange is on. Keep it enabled.` })
  }
  if (h.result === 'classical') {
    const old = /TLSv1(\.[01])?$/.test(h.protocol || '')
    const fix = kind === 'mail'
      ? (h.provider ? `${hosted}post-quantum support for mail is the provider's to switch on; ask them for their ML-KEM timeline.` : 'Enable X25519MLKEM768 on the mail server (OpenSSL 3.5+ for Postfix, Exim or Dovecot). Mail is stored and forwarded, so recorded STARTTLS traffic is a prime harvest-now-decrypt-later target.')
      : 'This server is not behind the CDN, so it does not inherit the CDN\'s post-quantum support. Enable X25519MLKEM768 here (OpenSSL 3.5+, BoringSSL or AWS-LC; nginx, Apache, HAProxy and load balancers expose it as a group setting).'
    return E({ location: where, asset, algo: old ? 'TLS-old' : 'X25519', status: old ? 'weak' : 'vulnerable', name: old ? `${tlsName(h.protocol)} only` : 'No post-quantum key exchange', detail: `${h.host} · ${tlsName(h.protocol)}${h.group ? `, ${h.group}` : ''}${h.provider ? ` · ${h.provider}` : ''}`, evidence: `${PQ_GROUP}-only handshake refused; ordinary handshake completed${via}`, fix })
  }
  if (kind === 'mail' && h.result === 'no-tls' && h.error === 'no-starttls') {
    return E({ location: where, asset, algo: 'Web', status: 'weak', name: 'Mail without encryption', detail: `${h.host} does not offer STARTTLS${h.provider ? ` · ${h.provider}` : ''}`, evidence: h.error || 'no STARTTLS', method: 'SMTP STARTTLS', fix: 'Enable STARTTLS on the mail server, then post-quantum key exchange; until then mail to this domain crosses the internet unencrypted.' })
  }
  return null
}

/* ---------- the whole check ---------- */

export async function scanEstate(input, { web, deadline = Date.now() + 22_000 } = {}) {
  const t = parseTarget(input)
  if (!t || t.error || t.ip) return { error: 'skipped' }
  const apex = apexOf(t.host)
  const platform = onPlatform(t.host) || isSuffix(apex)
  const findings = []

  const mailP = platform ? Promise.resolve(null) : (async () => {
    const mx = await withTimeout(dns.resolveMx(apex).catch(() => []), 3000, [])
    const hosts = mx.filter((m) => m.exchange && m.exchange !== '.').sort((a, b) => a.priority - b.priority).map((m) => m.exchange.toLowerCase().replace(/\.$/, ''))
    const uniq = [...new Set(hosts)].slice(0, MAX_MX)
    return { total: hosts.length, servers: await Promise.all(uniq.map((h) => checkMx(h, deadline - 500))) }
  })()

  const w = (await web) || {}
  const ip = await withTimeout(resolvePublic(t.host), 2500, undefined)
  const edge = edgeFromHeaders(w.headers) || (ip ? await providerOfHost(t.host, ip) : null)

  const ownP = platform || !w.subdomains?.length ? Promise.resolve(null) : checkOwnHosts(w.subdomains, t.host, apex, deadline - 500)
  const [mail, own] = await Promise.all([mailP, ownP])

  if (edge) {
    findings.push(E({
      location: t.host, asset: 'Edge network', algo: 'Web', status: 'review', method: edge.evidence.startsWith('DNS') || edge.evidence.startsWith('address') || edge.evidence.startsWith('reverse') ? 'DNS' : 'Response headers',
      name: `Served through ${edge.provider}`,
      detail: `The TLS results above are ${edge.provider}'s edge settings. The link from ${edge.provider} to the company's own server cannot be seen from outside.`,
      evidence: edge.evidence,
      fix: `Make sure the connection from ${edge.provider} to your origin also uses TLS 1.3 with post-quantum key exchange (in ${edge.provider}'s origin settings and on the origin server), and check your own hostnames below that are not behind ${edge.provider}.`,
    }))
  }
  for (const h of own?.own || []) { const f = hostFinding(h, 'own'); if (f) findings.push(f) }
  for (const h of mail?.servers || []) { const f = hostFinding(h, 'mail'); if (f) findings.push(f) }

  findings.forEach((f, i) => { f.id = `CE-${String(i + 1).padStart(4, '0')}` })
  return {
    edge: edge ? { provider: edge.provider, evidence: edge.evidence } : null,
    own: own ? {
      considered: own.considered, resolved: own.resolved,
      onEdge: own.onEdge.slice(0, 40).map((h) => ({ host: h.host, provider: h.provider })),
      checked: own.own.map((h) => ({ host: h.host, result: h.result, protocol: h.protocol || null, group: h.group || null })),
    } : null,
    mail: mail ? { total: mail.total, servers: mail.servers.map((m) => ({ host: m.host, provider: m.provider, port: m.port || null, result: m.result, protocol: m.protocol || null })) } : null,
    findings,
  }
}
