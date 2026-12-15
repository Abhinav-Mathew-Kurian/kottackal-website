/*
  CryptoScan passive web security checks (Node only: /api/cryptoscan-web and the CLI).
  Reads only what the site shows every visitor: the home page, its response headers and
  cookies, /.well-known/security.txt, the site's own script files, public DNS records and
  public certificate-transparency logs. No attack payloads, no probing for hidden files.

  Every request goes to an address resolved and checked to be public, pinned for that request,
  and redirects are followed by hand so each hop is checked again.
*/
import http from 'node:http'
import https from 'node:https'
import dns from 'node:dns/promises'
import net from 'node:net'
import { finding } from './rules.js'
import { parseTarget, resolvePublic } from './tlsScan.node.js'

const UA = 'KottackalCryptoScan/1.0 (+passive security check)'
const MAX_BODY = 1_500_000

/* one GET to a pinned public address; never follows redirects itself */
async function get(url, { timeout = 7000, max = MAX_BODY } = {}) {
  const u = new URL(url)
  if (!['http:', 'https:'].includes(u.protocol)) return { error: 'scheme' }
  const port = u.port ? Number(u.port) : u.protocol === 'https:' ? 443 : 80
  if (![80, 443, 8080, 8443].includes(port)) return { error: 'port' }
  const ip = await resolvePublic(u.hostname)
  if (!ip) return { error: ip === null ? 'private' : 'dns' }
  const mod = u.protocol === 'https:' ? https : http
  return new Promise((resolve) => {
    const req = mod.request({
      host: ip, port, method: 'GET', path: u.pathname + u.search,
      servername: net.isIP(u.hostname) ? undefined : u.hostname,
      headers: { Host: u.host, 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml,*/*;q=0.8', 'Accept-Encoding': 'identity' },
      rejectUnauthorized: false, timeout,
    }, (res) => {
      const chunks = []
      let size = 0
      res.on('data', (c) => { size += c.length; if (size <= max) chunks.push(c); else res.destroy() })
      const done = () => resolve({ status: res.statusCode, headers: res.headers, raw: res.rawHeaders, body: Buffer.concat(chunks).toString('utf8'), url })
      res.on('end', done)
      res.on('close', done)
    })
    req.on('timeout', () => { req.destroy(); resolve({ error: 'timeout' }) })
    req.on('error', (e) => resolve({ error: e.code || 'error' }))
    req.end()
  })
}

async function follow(url, hops = 5) {
  const chain = []
  let cur = url
  for (let i = 0; i <= hops; i++) {
    const r = await get(cur)
    chain.push({ url: cur, status: r.status, error: r.error })
    if (r.error) return { ...r, chain }
    if (r.status >= 300 && r.status < 400 && r.headers.location) {
      cur = new URL(r.headers.location, cur).toString()
      continue
    }
    return { ...r, chain, final: cur }
  }
  return { error: 'redirects', chain }
}

/*
  Registrable domain (the part a company owns), so DNS policy, certificate-log and own-server
  checks stay on that company. Two-label public suffixes are listed: missing one would make the
  "apex" the shared suffix itself (bank.in, nhs.uk …) and pull in every other organisation under it.
*/
const GENERIC_SLD = /^(co|com|net|org|gov|govt|edu|ac|mil|nic|res|gen|firm|ind|ltd|plc|sch|int)\.[a-z]{2}$/
const SUFFIXES = new Set([
  // India (incl. the RBI-mandated bank.in and fin.in)
  'bank.in', 'fin.in', 'ernet.in', 'co.in', 'net.in', 'org.in', 'gen.in', 'firm.in', 'ind.in', 'ac.in', 'edu.in', 'res.in', 'gov.in', 'mil.in', 'nic.in',
  // United Kingdom
  'me.uk', 'nhs.uk', 'police.uk', 'mod.uk', 'ltd.uk', 'plc.uk', 'sch.uk',
  // Australia, New Zealand
  'asn.au', 'id.au', 'school.nz', 'geek.nz', 'kiwi.nz', 'maori.nz', 'iwi.nz', 'health.nz', 'cri.nz',
  // Japan, Korea, others with non-generic second levels
  'ne.jp', 'or.jp', 'go.jp', 'ad.jp', 'ed.jp', 'gr.jp', 'lg.jp', 'ne.kr', 'or.kr', 'go.kr', 're.kr', 'pe.kr',
  'or.id', 'go.id', 'web.id', 'my.id', 'or.th', 'go.th', 'in.th', 'or.ke', 'go.ke', 'ne.ke', 'or.tz', 'go.tz', 'or.ug', 'go.ug', 'or.at', 'gv.at',
  'gob.mx', 'gob.ar', 'gob.es', 'nom.es', 'gob.pe', 'nom.br', 'blog.br', 'eti.br', 'gouv.fr', 'asso.fr', 'nom.fr',
])

export function apexOf(host) {
  const parts = host.split('.')
  if (parts.length <= 2) return host
  const last2 = parts.slice(-2).join('.')
  return SUFFIXES.has(last2) || GENERIC_SLD.test(last2) ? parts.slice(-3).join('.') : last2
}

/* true when the name is itself a public suffix: never treat it as anyone's domain */
export const isSuffix = (name) => SUFFIXES.has(name) || GENERIC_SLD.test(name)

/* shared hosting suffixes: their DNS and certificate logs belong to the platform, not the site */
const PLATFORM = /\.(vercel\.app|netlify\.app|github\.io|herokuapp\.com|pages\.dev|workers\.dev|web\.app|firebaseapp\.com|azurewebsites\.net|cloudfront\.net|onrender\.com|fly\.dev|railway\.app|surge\.sh|glitch\.me|repl\.co|appspot\.com|amplifyapp\.com|blogspot\.com|wordpress\.com|wixsite\.com|squarespace\.com|webflow\.io|myshopify\.com)$/i
export const onPlatform = (host) => PLATFORM.test(host)


const W = (o) => finding({ source: 'web', algo: 'Web', method: 'Passive check', cls: 'confirmed', confidence: 'High', ...o })

function headerChecks(where, h) {
  const out = []
  const hsts = h['strict-transport-security']
  if (!hsts) out.push(W({ location: where, asset: 'HTTP header', name: 'HSTS missing', detail: 'Strict-Transport-Security not sent', status: 'weak', evidence: '(no header)', fix: 'Send Strict-Transport-Security: max-age=31536000; includeSubDomains so browsers never fall back to plain HTTP.' }))
  else {
    const age = Number((hsts.match(/max-age=(\d+)/i) || [])[1] || 0)
    if (age < 15_552_000) out.push(W({ location: where, asset: 'HTTP header', name: 'HSTS too short', detail: `max-age ${age} s`, status: 'review', evidence: hsts, fix: 'Raise max-age to at least 6 months (15552000), ideally a year.' }))
    else out.push(W({ location: where, asset: 'HTTP header', name: 'HSTS', detail: `max-age ${age} s${/includesubdomains/i.test(hsts) ? ', includeSubDomains' : ''}${/preload/i.test(hsts) ? ', preload' : ''}`, status: 'pass', evidence: hsts, fix: 'No change needed.' }))
  }
  const csp = h['content-security-policy']
  if (!csp) out.push(W({ location: where, asset: 'HTTP header', name: 'Content-Security-Policy missing', detail: 'No CSP: injected scripts run unrestricted', status: 'review', evidence: '(no header)', fix: "Add a Content-Security-Policy, starting with default-src 'self' and listing the origins the site really uses." }))
  else {
    const loose = []
    if (/script-src[^;]*'unsafe-inline'/.test(csp) || (!/script-src/.test(csp) && /default-src[^;]*'unsafe-inline'/.test(csp))) loose.push("'unsafe-inline' scripts")
    if (/'unsafe-eval'/.test(csp)) loose.push("'unsafe-eval'")
    if (/(script-src|default-src)[^;]*\s(\*|https:|http:)(\s|;|$)/.test(csp)) loose.push('wildcard script sources')
    out.push(W({ location: where, asset: 'HTTP header', name: loose.length ? 'Content-Security-Policy is loose' : 'Content-Security-Policy', detail: loose.length ? `Allows ${loose.join(', ')}` : 'Present without unsafe script sources', status: loose.length ? 'review' : 'pass', evidence: csp.slice(0, 180), fix: loose.length ? 'Remove unsafe-inline/unsafe-eval and wildcards from script sources; use nonces or hashes for inline scripts.' : 'No change needed.' }))
  }
  const xfo = h['x-frame-options']
  const fa = csp && /frame-ancestors/.test(csp)
  out.push(W({ location: where, asset: 'HTTP header', name: xfo || fa ? 'Clickjacking protection' : 'Clickjacking protection missing', detail: xfo ? `X-Frame-Options ${xfo}` : fa ? 'CSP frame-ancestors' : 'The site can be framed by any other site', status: xfo || fa ? 'pass' : 'review', evidence: xfo || (fa ? 'frame-ancestors' : '(none)'), fix: xfo || fa ? 'No change needed.' : "Send X-Frame-Options: DENY or CSP frame-ancestors 'none'." }))
  const nos = /nosniff/i.test(h['x-content-type-options'] || '')
  out.push(W({ location: where, asset: 'HTTP header', name: nos ? 'X-Content-Type-Options' : 'X-Content-Type-Options missing', detail: nos ? 'nosniff' : 'Browsers may guess content types', status: nos ? 'pass' : 'review', evidence: h['x-content-type-options'] || '(none)', fix: nos ? 'No change needed.' : 'Send X-Content-Type-Options: nosniff.' }))
  const rp = h['referrer-policy']
  out.push(W({ location: where, asset: 'HTTP header', name: rp ? 'Referrer-Policy' : 'Referrer-Policy missing', detail: rp || 'Full URLs may leak to other sites', status: rp && !/unsafe-url/.test(rp) ? 'pass' : 'review', evidence: rp || '(none)', fix: rp && !/unsafe-url/.test(rp) ? 'No change needed.' : 'Send Referrer-Policy: strict-origin-when-cross-origin.' }))
  const pp = h['permissions-policy']
  out.push(W({ location: where, asset: 'HTTP header', name: pp ? 'Permissions-Policy' : 'Permissions-Policy missing', detail: pp ? 'Browser features restricted' : 'Camera, microphone and similar features not restricted', status: pp ? 'pass' : 'review', evidence: (pp || '(none)').slice(0, 160), fix: pp ? 'No change needed.' : 'Send a Permissions-Policy that turns off features the site does not use, e.g. camera=(), microphone=(), geolocation=().' }))
  for (const k of ['server', 'x-powered-by', 'x-aspnet-version', 'x-aspnetmvc-version']) {
    const v = h[k]
    if (v && /\d/.test(v)) out.push(W({ location: where, asset: 'HTTP header', name: 'Software version disclosed', detail: `${k}: ${v}`, status: 'review', evidence: `${k}: ${v}`, fix: 'Hide version numbers in response headers; they help attackers pick known exploits.' }))
  }
  return out
}

function cookieChecks(where, raw) {
  const out = []
  for (let i = 0; i < raw.length; i += 2) {
    if (raw[i].toLowerCase() !== 'set-cookie') continue
    const c = raw[i + 1]
    const name = c.split('=')[0].trim()
    const missing = []
    if (!/;\s*secure/i.test(c)) missing.push('Secure')
    if (!/;\s*httponly/i.test(c)) missing.push('HttpOnly')
    if (!/;\s*samesite=/i.test(c)) missing.push('SameSite')
    const sessionish = /sess|sid|auth|token|login|jwt|connect\.|csrf/i.test(name)
    out.push(W({
      location: where, asset: 'Cookie', name: missing.length ? `Cookie missing ${missing.join(', ')}` : 'Cookie flags',
      detail: name, evidence: `${name}=[…]${c.slice(c.indexOf(';')).slice(0, 120)}`,
      status: !missing.length ? 'pass' : sessionish && (missing.includes('Secure') || missing.includes('HttpOnly')) ? 'weak' : 'review',
      fix: missing.length ? `Set ${missing.join(', ')} on this cookie${sessionish ? '; it looks like a session cookie, so this matters' : ''}.` : 'No change needed.',
    }))
  }
  return out
}

/* known-vulnerable or end-of-life front-end libraries */
const cmp = (a, b) => { const x = a.split('.').map(Number); const y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0) } return 0 }
const LIBS = [
  { lib: 'jQuery', re: /jquery[.-]?(\d+\.\d+\.\d+)(?:\.min)?\.js|\/jquery\/(\d+\.\d+\.\d+)\/|jquery@(\d+\.\d+\.\d+)|jQuery v(\d+\.\d+\.\d+)|jQuery JavaScript Library v(\d+\.\d+\.\d+)/i, bad: (v) => cmp(v, '3.5.0') < 0, why: 'XSS in versions before 3.5.0 (CVE-2020-11022, CVE-2020-11023)', fix: 'Upgrade to jQuery 3.5.0 or later.' },
  { lib: 'jQuery UI', re: /jquery-ui[.-]?(\d+\.\d+\.\d+)|\/jqueryui\/(\d+\.\d+\.\d+)\/|jquery-ui@(\d+\.\d+\.\d+)|jQuery UI - v(\d+\.\d+\.\d+)/i, bad: (v) => cmp(v, '1.13.0') < 0, why: 'XSS in versions before 1.13.0 (CVE-2021-41182, -41183, -41184)', fix: 'Upgrade to jQuery UI 1.13.0 or later.' },
  { lib: 'Bootstrap', re: /bootstrap[.-]?(\d+\.\d+\.\d+)(?:\.min)?\.(?:js|css)|\/bootstrap\/(\d+\.\d+\.\d+)\/|bootstrap@(\d+\.\d+\.\d+)|Bootstrap v(\d+\.\d+\.\d+)/i, bad: (v) => cmp(v, '3.4.1') < 0 || (v.startsWith('4.') && cmp(v, '4.3.1') < 0), why: 'XSS in data attributes before 3.4.1 / 4.3.1 (CVE-2019-8331)', fix: 'Upgrade Bootstrap to 3.4.1, 4.3.1 or later (5.x is current).' },
  { lib: 'AngularJS', re: /angular(?:js)?[.-]?(1\.\d+\.\d+)(?:\.min)?\.js|\/angular\.js\/(1\.\d+\.\d+)\/|angular@(1\.\d+\.\d+)|AngularJS v(1\.\d+\.\d+)/i, bad: () => true, why: 'AngularJS reached end of life in December 2021 and gets no security fixes', fix: 'Migrate off AngularJS.' },
  { lib: 'Lodash', re: /lodash[.-]?(\d+\.\d+\.\d+)|\/lodash\.js\/(\d+\.\d+\.\d+)\/|lodash@(\d+\.\d+\.\d+)|lodash (\d+\.\d+\.\d+)/i, bad: (v) => cmp(v, '4.17.21') < 0, why: 'Command injection and prototype pollution before 4.17.21 (CVE-2021-23337)', fix: 'Upgrade to Lodash 4.17.21 or later.' },
  { lib: 'Moment.js', re: /moment[.-]?(\d+\.\d+\.\d+)(?:\.min)?\.js|\/moment\.js\/(\d+\.\d+\.\d+)\/|moment@(\d+\.\d+\.\d+)|version : (\d+\.\d+\.\d+)[\s\S]{0,40}momentjs/i, bad: (v) => cmp(v, '2.29.4') < 0, why: 'ReDoS before 2.29.4 (CVE-2022-31129)', fix: 'Upgrade to Moment 2.29.4 or later, or move to a maintained date library.' },
  { lib: 'Handlebars', re: /handlebars[.-]?(\d+\.\d+\.\d+)|\/handlebars\.js\/(\d+\.\d+\.\d+)\/|handlebars@(\d+\.\d+\.\d+)|Handlebars\.VERSION\s*=\s*["'](\d+\.\d+\.\d+)/i, bad: (v) => cmp(v, '4.7.7') < 0, why: 'Remote code execution in templates before 4.7.7 (CVE-2021-23369)', fix: 'Upgrade to Handlebars 4.7.7 or later.' },
  { lib: 'Vue 2', re: /vue[.-]?(2\.\d+\.\d+)(?:\.min)?\.js|\/vue\/(2\.\d+\.\d+)\/|vue@(2\.\d+\.\d+)|Vue\.js v(2\.\d+\.\d+)/i, bad: () => true, why: 'Vue 2 reached end of life on 31 December 2023', fix: 'Migrate to Vue 3.' },
]

export function libsIn(text, where, out, seen) {
  for (const L of LIBS) {
    const m = text.match(L.re)
    if (!m) continue
    const v = m.slice(1).find(Boolean)
    const key = `${L.lib}@${v}`
    if (!v || seen.has(key)) continue
    seen.add(key)
    const bad = L.bad(v)
    out.push(W({ location: where, asset: 'JavaScript library', name: `${L.lib} ${v}`, detail: bad ? L.why : 'No known vulnerability in this version', evidence: m[0].slice(0, 120), status: bad ? 'weak' : 'pass', method: 'Version fingerprint', fix: bad ? L.fix : 'No change needed.' }))
  }
}

async function txt(name) {
  try { return (await dns.resolveTxt(name)).map((r) => r.join('')) } catch { return [] }
}

async function dnsChecks(host) {
  const out = []
  const apex = apexOf(host)
  if (isSuffix(apex)) return out
  const [records, dmarc, mx, caa] = await Promise.all([
    txt(apex), txt(`_dmarc.${apex}`),
    dns.resolveMx(apex).catch(() => []),
    dns.resolveCaa(apex).catch(() => []),
  ])
  const D = (o) => W({ location: apex, asset: 'DNS', method: 'DNS lookup', ...o })
  const spf = records.find((r) => /^v=spf1/i.test(r))
  const sendsMail = mx.length > 0
  if (!spf) out.push(D({ name: 'SPF missing', detail: sendsMail ? 'Anyone can send email that claims to be from this domain' : 'No SPF; the domain receives no mail but can still be spoofed', status: sendsMail ? 'weak' : 'review', evidence: '(no v=spf1 record)', fix: sendsMail ? 'Publish an SPF record listing your mail senders, ending in -all or ~all.' : 'Publish "v=spf1 -all" to say this domain sends no email.' }))
  else {
    const loose = /[+?]all\b/i.test(spf) || !/[-~]all\b/i.test(spf)
    out.push(D({ name: loose ? 'SPF too permissive' : 'SPF', detail: spf.slice(0, 120), status: loose ? 'weak' : 'pass', evidence: spf.slice(0, 160), fix: loose ? 'End the SPF record with -all (or ~all while testing).' : 'No change needed.' }))
  }
  const dm = dmarc.find((r) => /^v=DMARC1/i.test(r))
  if (!dm) out.push(D({ location: `_dmarc.${apex}`, name: 'DMARC missing', detail: 'Spoofed email from this domain is not rejected', status: sendsMail ? 'weak' : 'review', evidence: '(no record)', fix: 'Publish a DMARC record, e.g. "v=DMARC1; p=quarantine; rua=mailto:dmarc@your-domain", then move to p=reject.' }))
  else {
    const p = (dm.match(/;\s*p=(\w+)/i) || [])[1]?.toLowerCase()
    out.push(D({ location: `_dmarc.${apex}`, name: p === 'none' ? 'DMARC not enforced' : 'DMARC', detail: `policy ${p || 'unset'}`, status: p === 'reject' || p === 'quarantine' ? 'pass' : 'review', evidence: dm.slice(0, 160), fix: p === 'reject' || p === 'quarantine' ? 'No change needed.' : 'Move the DMARC policy from p=none to quarantine, then reject, once reports look clean.' }))
  }
  out.push(caa.length
    ? D({ name: 'CAA', detail: caa.map((c) => c.issue || c.issuewild).filter(Boolean).join(', ') || 'present', status: 'pass', evidence: `${caa.length} record${caa.length > 1 ? 's' : ''}`, fix: 'No change needed.' })
    : D({ name: 'CAA missing', detail: 'Any certificate authority may issue certificates for this domain', status: 'review', evidence: '(no record)', fix: 'Publish CAA records naming the authorities you use (e.g. letsencrypt.org, pki.goog).' }))
  // DNSSEC: ask a validating resolver whether the answer is authenticated
  try {
    const ctl = AbortSignal.timeout(5000)
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(apex)}&type=A&do=1`, { headers: { Accept: 'application/dns-json' }, signal: ctl })
    const j = await r.json()
    out.push(D({ name: j.AD ? 'DNSSEC' : 'DNSSEC not enabled', detail: j.AD ? 'Answers are signed and validate' : 'DNS answers for this domain can be forged in transit', status: j.AD ? 'pass' : 'review', evidence: `AD=${j.AD ? 1 : 0} from a validating resolver`, method: 'DNSSEC validation', fix: j.AD ? 'No change needed.' : 'Turn on DNSSEC at your DNS host and registrar.' }))
  } catch { /* resolver unreachable: skip */ }
  return out
}

/* subdomains from public certificate-transparency logs */
const RISKY = /(^|[.-])(dev|stag(e|ing)?|test|qa|uat|old|legacy|backup|admin|internal|jenkins|gitlab|grafana|kibana|phpmyadmin|vpn|beta|demo|preprod|sandbox)([.-]|$)/i
async function subdomains(host) {
  const apex = apexOf(host)
  if (isSuffix(apex)) return { list: [], findings: [] }
  const names = new Set()
  let source = ''
  try {
    const r = await fetch(`https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(apex)}&include_subdomains=true&expand=dns_names`, { signal: AbortSignal.timeout(8000), headers: { 'User-Agent': UA } })
    if (r.ok) { for (const i of await r.json()) for (const n of i.dns_names || []) names.add(n.toLowerCase().replace(/^\*\./, '')); source = 'Cert Spotter' }
  } catch { /* try the next log */ }
  if (!source) {
    try {
      const r = await fetch(`https://crt.sh/?q=${encodeURIComponent('%.' + apex)}&output=json`, { signal: AbortSignal.timeout(10000), headers: { 'User-Agent': UA } })
      if (r.ok) { for (const i of await r.json()) for (const n of String(i.name_value).split('\n')) names.add(n.toLowerCase().replace(/^\*\./, '')); source = 'crt.sh' }
    } catch { /* unavailable */ }
  }
  if (!source) return { list: [], findings: [] }
  const list = [...names].filter((n) => n === apex || n.endsWith(`.${apex}`)).sort().slice(0, 300)
  const risky = list.filter((n) => RISKY.test(n.slice(0, -apex.length)))
  const findings = [W({ location: apex, asset: 'Subdomains', name: `${list.length} hostnames in certificate logs`, detail: risky.length ? `${risky.length} look like staging, admin or internal systems` : 'None look like staging or admin systems', status: risky.length ? 'review' : 'pass', method: `Certificate transparency (${source})`, evidence: list.slice(0, 12).join(', ') + (list.length > 12 ? ', …' : ''), fix: risky.length ? `Check these are meant to be public: ${risky.slice(0, 8).join(', ')}${risky.length > 8 ? ', …' : ''}. Forgotten staging and admin hosts are a common way in.` : 'No change needed.' })]
  return { list, risky, findings }
}

export async function scanWeb(input) {
  const t = parseTarget(input)
  if (!t) return { error: 'invalid' }
  if (t.error) return { error: t.error }
  const started = Date.now()
  const base = `https://${t.host}${t.port === 443 ? '' : `:${t.port}`}/`
  const findings = []

  const [page, plain, sec, dnsF, subs] = await Promise.all([
    follow(base),
    t.port === 443 ? get(`http://${t.host}/`, { timeout: 5000, max: 20_000 }) : Promise.resolve(null),
    get(`${base}.well-known/security.txt`, { timeout: 5000, max: 50_000 }),
    t.ip || onPlatform(t.host) ? Promise.resolve([]) : dnsChecks(t.host),
    t.ip || onPlatform(t.host) ? Promise.resolve({ list: [], findings: [] }) : subdomains(t.host),
  ])
  if (page.error) return { error: page.error === 'timeout' ? 'timeout' : page.error === 'private' ? 'private' : 'connect' }
  const where = page.final || base

  // HTTP → HTTPS
  if (plain) {
    if (plain.error) findings.push(W({ location: `http://${t.host}/`, asset: 'Redirect', name: 'Plain HTTP closed', detail: 'Port 80 does not answer', status: 'pass', evidence: plain.error, fix: 'No change needed.' }))
    else {
      const loc = plain.headers.location || ''
      const ok = plain.status >= 300 && plain.status < 400 && /^https:/i.test(new URL(loc, `http://${t.host}/`).toString())
      findings.push(W({ location: `http://${t.host}/`, asset: 'Redirect', name: ok ? 'HTTP redirects to HTTPS' : 'Site served over plain HTTP', detail: ok ? `${plain.status} → ${loc.slice(0, 80)}` : `HTTP ${plain.status} without redirect`, status: ok ? 'pass' : 'weak', evidence: `HTTP ${plain.status}${loc ? ` Location: ${loc.slice(0, 100)}` : ''}`, fix: ok ? 'No change needed.' : 'Redirect every plain-HTTP request to HTTPS with a 301 or 308.' }))
    }
  }

  // a bot wall or error page would be judged instead of the real site: say so and skip page checks
  const walled = page.status >= 400 || /security checkpoint|attention required|just a moment\.\.\.|cf-challenge|captcha/i.test((page.body || '').slice(0, 5000))
  if (walled) {
    findings.push(W({ location: where, asset: 'Home page', name: 'Home page not readable', detail: `HTTP ${page.status}: the site blocked automated reads (bot protection or an error page), so header, cookie and page checks were skipped`, status: 'review', confidence: 'High', evidence: `HTTP ${page.status}`, fix: 'Nothing to fix if this is deliberate bot protection. To check headers, allow the scanner or run it from a browser session.' }))
  }
  if (!walled) {
  findings.push(...headerChecks(where, page.headers))
  findings.push(...cookieChecks(where, page.raw))

  // mixed content and front-end libraries
  const html = page.body || ''
  const mixed = [...html.matchAll(/<(script|link|iframe|img|source|video|audio)\b[^>]*\s(?:src|href)\s*=\s*["']http:\/\/([^"']+)["']/gi)]
  const active = mixed.filter((m) => /script|link|iframe/i.test(m[1]))
  if (mixed.length) findings.push(W({ location: where, asset: 'Page content', name: 'Mixed content', detail: `${mixed.length} resource${mixed.length > 1 ? 's' : ''} loaded over plain HTTP${active.length ? `, ${active.length} of them scripts, styles or frames` : ''}`, status: active.length ? 'weak' : 'review', evidence: mixed.slice(0, 3).map((m) => `http://${m[2]}`.slice(0, 80)).join(', '), fix: 'Load every resource over HTTPS.' }))
  else findings.push(W({ location: where, asset: 'Page content', name: 'No mixed content', detail: 'All page resources use HTTPS', status: 'pass', evidence: 'home page', fix: 'No change needed.' }))

  const seen = new Set()
  libsIn(html, where, findings, seen)
  const scripts = [...html.matchAll(/<script\b[^>]*\ssrc\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1])
  for (const s of scripts) libsIn(s, where, findings, seen)
  const own = scripts.map((s) => { try { return new URL(s, where) } catch { return null } }).filter((u) => u && u.hostname === new URL(where).hostname).slice(0, 6)
  const bodies = await Promise.all(own.map((u) => get(u.toString(), { timeout: 5000, max: 400_000 })))
  bodies.forEach((b, i) => { if (b.body) libsIn(b.body.slice(0, 4000), own[i].pathname, findings, seen) })
  }
  if (onPlatform(t.host)) findings.push(W({ location: t.host, asset: 'DNS', name: 'Shared platform domain', detail: 'DNS and certificate-log checks skipped: this hostname belongs to a hosting platform; scan your own domain for them', status: 'review', confidence: 'High', evidence: t.host, fix: 'Use a custom domain you control, then scan it.' }))

  // security.txt (RFC 9116)
  const hasSec = sec && sec.status === 200 && /contact:/i.test(sec.body || '')
  const exp = hasSec ? (sec.body.match(/expires:\s*(\S+)/i) || [])[1] : null
  const expired = exp && new Date(exp) < new Date()
  if (!(walled && !hasSec)) findings.push(W({ location: `${base}.well-known/security.txt`, asset: 'Disclosure policy', name: hasSec ? (expired ? 'security.txt expired' : 'security.txt') : 'security.txt missing', detail: hasSec ? (exp ? `Expires ${exp.slice(0, 10)}` : 'No Expires field') : 'Researchers have no published way to report a vulnerability', status: hasSec && !expired ? 'pass' : 'review', evidence: hasSec ? (sec.body.match(/contact:.*$/im) || [''])[0].slice(0, 120) : `HTTP ${sec?.status ?? sec?.error}`, fix: hasSec && !expired ? 'No change needed.' : 'Publish /.well-known/security.txt with Contact and Expires fields (RFC 9116).' }))

  findings.push(...dnsF, ...subs.findings)
  findings.forEach((f, i) => { f.id = `CW-${String(i + 1).padStart(4, '0')}` })
  return {
    target: `${t.host}:${t.port}`, host: t.host, finalUrl: where, status: page.status,
    redirects: page.chain.map((c) => `${c.status ?? c.error} ${c.url}`),
    headers: page.headers, subdomains: subs.list, scannedAt: new Date().toISOString(), durationMs: Date.now() - started, findings,
  }
}
