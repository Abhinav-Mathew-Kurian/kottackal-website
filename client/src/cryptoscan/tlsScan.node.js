/*
  CryptoScan TLS endpoint scanner (Node only: used by /api/cryptoscan-tls and the CLI).
  Non-invasive: ordinary TLS handshakes, closed as soon as they complete. No HTTP requests.

  SSRF guard: the name is resolved once, every address must be public, and every handshake
  goes to that pinned address (so DNS rebinding cannot redirect later connections).
*/
import tls from 'node:tls'
import net from 'node:net'
import dns from 'node:dns/promises'
import { finding, rsaAlgo } from './rules.js'
import { parseCertificate } from './x509.js'

export const PORTS = [443, 8443, 4443, 4433, 9443, 10443]

const blocked4 = new net.BlockList()
const blocked6 = new net.BlockList() // kept apart: Node matches IPv4 against IPv4-mapped IPv6 ranges
for (const [a, p] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
]) blocked4.addSubnet(a, p, 'ipv4')
for (const [a, p] of [
  ['::', 128], ['::1', 128], ['::ffff:0:0', 96], ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['100::', 64], ['2001::', 23],
  ['2001:db8::', 32], ['2002::', 16], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8],
]) blocked6.addSubnet(a, p, 'ipv6')

export const isPublicIp = (ip) => {
  const fam = net.isIP(ip)
  if (!fam) return false
  return fam === 4 ? !blocked4.check(ip, 'ipv4') : !blocked6.check(ip, 'ipv6')
}

/* accept "example.com", "https://example.com/x", "example.com:8443" */
export function parseTarget(input) {
  let s = String(input || '').trim().toLowerCase()
  if (!s || s.length > 260) return null
  if (!/^[a-z]+:\/\//.test(s)) s = `https://${s}`
  let u
  try { u = new URL(s) } catch { return null }
  if (u.protocol !== 'https:' || u.username || u.password) return null
  const host = u.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '')
  const port = u.port ? Number(u.port) : 443
  if (!PORTS.includes(port)) return { error: 'port' }
  if (net.isIP(host)) return isPublicIp(host) ? { host, port, ip: true } : { error: 'private' }
  if (!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,62}$/.test(host)) return null
  if (/(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain|home\.arpa)$/.test(host)) return { error: 'private' }
  return { host, port }
}

export async function resolvePublic(host) {
  if (net.isIP(host)) return isPublicIp(host) ? host : null
  let addrs
  try { addrs = await dns.lookup(host, { all: true, verbatim: true }) } catch { return undefined }
  if (!addrs.length) return undefined
  // only public answers are ever used; the handshakes then go to this one pinned address
  const pub = addrs.filter((a) => isPublicIp(a.address))
  if (!pub.length) return null
  return (pub.find((a) => a.family === 4) || pub[0]).address
}

function handshake(ip, host, port, opts, timeout = 5000) {
  return new Promise((resolve) => {
    let s
    const done = (r) => { try { s?.destroy() } catch { /* closed */ } resolve(r) }
    try {
      s = tls.connect({
        host: ip, port, servername: net.isIP(host) ? undefined : host,
        rejectUnauthorized: false, ALPNProtocols: ['h2', 'http/1.1'], ...opts,
      }, () => {
        const cert = opts.wantCert ? s.getPeerCertificate(true) : null
        done({ ok: true, protocol: s.getProtocol(), cipher: s.getCipher(), authorized: s.authorized, authError: s.authorizationError ? String(s.authorizationError) : null, cert })
      })
    } catch (e) { return resolve({ ok: false, error: e.code || 'unsupported', local: true }) }
    s.setTimeout(timeout, () => done({ ok: false, error: 'timeout' }))
    s.on('error', (e) => done({ ok: false, error: e.code || 'error' }))
  })
}

async function pool(tasks, n) {
  const out = new Array(tasks.length)
  let i = 0
  await Promise.all(Array.from({ length: Math.min(n, tasks.length) }, async () => {
    while (i < tasks.length) { const k = i++; out[k] = await tasks[k]() }
  }))
  return out
}

const VERSIONS = [
  ['TLSv1', 'TLS 1.0'], ['TLSv1.1', 'TLS 1.1'], ['TLSv1.2', 'TLS 1.2'], ['TLSv1.3', 'TLS 1.3'],
]

const GROUPS = [
  ['X25519MLKEM768', 'Hybrid', 'X25519 + ML-KEM-768 hybrid'],
  ['SecP256r1MLKEM768', 'Hybrid', 'P-256 + ML-KEM-768 hybrid'],
  ['X25519', 'X25519', 'X25519'],
  ['P-256', 'ECDH', 'ECDH P-256'],
  ['P-384', 'ECDH', 'ECDH P-384'],
  ['P-521', 'ECDH', 'ECDH P-521'],
  ['ffdhe2048', 'DH', 'Finite-field DH 2048'],
]

const TLS12_SUITES = [
  'ECDHE-ECDSA-AES256-GCM-SHA384', 'ECDHE-RSA-AES256-GCM-SHA384', 'ECDHE-ECDSA-CHACHA20-POLY1305', 'ECDHE-RSA-CHACHA20-POLY1305',
  'ECDHE-ECDSA-AES128-GCM-SHA256', 'ECDHE-RSA-AES128-GCM-SHA256', 'ECDHE-ECDSA-AES256-SHA384', 'ECDHE-RSA-AES256-SHA384',
  'ECDHE-ECDSA-AES128-SHA256', 'ECDHE-RSA-AES128-SHA256', 'ECDHE-ECDSA-AES256-SHA', 'ECDHE-RSA-AES256-SHA',
  'ECDHE-ECDSA-AES128-SHA', 'ECDHE-RSA-AES128-SHA', 'DHE-RSA-AES256-GCM-SHA384', 'DHE-RSA-AES128-GCM-SHA256',
  'DHE-RSA-AES256-SHA256', 'DHE-RSA-AES128-SHA', 'AES256-GCM-SHA384', 'AES128-GCM-SHA256', 'AES256-SHA256', 'AES128-SHA256',
  'AES256-SHA', 'AES128-SHA', 'DES-CBC3-SHA', 'ECDHE-RSA-DES-CBC3-SHA',
]
const TLS13_SUITES = ['TLS_AES_256_GCM_SHA384', 'TLS_CHACHA20_POLY1305_SHA256', 'TLS_AES_128_GCM_SHA256']

/* split an OpenSSL suite name into its key exchange and its bulk cipher */
function suiteParts(name) {
  if (name.startsWith('TLS_')) {
    return { kex: null, enc: name.includes('AES_256') ? 'AES-256' : name.includes('AES_128') ? 'AES-128' : 'ChaCha20', cbc: false }
  }
  const kex = name.startsWith('ECDHE') ? 'ECDHE' : name.startsWith('DHE') ? 'DHE' : 'RSA'
  const enc = /DES-CBC3/.test(name) ? '3DES' : /RC4/.test(name) ? 'RC4' : /CHACHA20/.test(name) ? 'ChaCha20' : /AES256/.test(name) ? 'AES-256' : /AES128/.test(name) ? 'AES-128' : 'AES'
  return { kex, enc, cbc: !/GCM|CHACHA20|CCM/.test(name) && !['3DES', 'RC4'].includes(enc) }
}

const chainOf = (leaf) => {
  const out = []
  let c = leaf
  const seen = new Set()
  while (c && c.raw && !seen.has(c.fingerprint256)) {
    seen.add(c.fingerprint256)
    out.push(c)
    c = c.issuerCertificate
  }
  return out
}

export async function scanEndpoint(input, { budgetMs = 22_000, concurrency = 6 } = {}) {
  const t = parseTarget(input)
  if (!t) return { error: 'invalid' }
  if (t.error) return { error: t.error }
  const ip = await resolvePublic(t.host)
  if (ip === undefined) return { error: 'dns' }
  if (ip === null) return { error: 'private' }

  const started = Date.now()
  const left = () => budgetMs - (Date.now() - started)
  const hs = (opts, timeout) => (left() < 800 ? Promise.resolve({ ok: false, error: 'budget' }) : handshake(ip, t.host, t.port, opts, Math.min(timeout || 5000, left())))
  const where = `${t.host}:${t.port}`
  const source = 'tls'
  const findings = []

  // 1. the default handshake, with the certificate chain
  let base = await hs({ wantCert: true }, 7000)
  if (!base.ok && base.error === 'ECONNRESET') { await new Promise((r) => setTimeout(r, 600)); base = await hs({ wantCert: true }, 7000) }
  // a server that only speaks legacy suites refuses the modern default: retry permissively
  if (!base.ok && base.error !== 'timeout') base = await hs({ wantCert: true, minVersion: 'TLSv1', ciphers: 'ALL:@SECLEVEL=0' }, 7000)
  if (!base.ok) return { error: base.error === 'timeout' ? 'timeout' : 'connect', detail: base.error, target: where }

  // 2. protocol versions, groups and suites, in parallel
  const legacy = 'DEFAULT:@SECLEVEL=0'
  const versionTasks = VERSIONS.map(([v]) => () => hs({ minVersion: v, maxVersion: v, ciphers: v === 'TLSv1.3' ? undefined : legacy }))
  const groupTasks = GROUPS.map(([g]) => () => hs({ minVersion: 'TLSv1.3', ecdhCurve: g }))
  const suite12Tasks = TLS12_SUITES.map((c) => () => hs({ maxVersion: 'TLSv1.2', minVersion: 'TLSv1', ciphers: `${c}:@SECLEVEL=0` }))
  const suite13Tasks = TLS13_SUITES.map((c) => () => hs({ minVersion: 'TLSv1.3', ciphers: c }))
  const all = await pool([...versionTasks, ...groupTasks, ...suite12Tasks, ...suite13Tasks], concurrency)
  const versions = all.slice(0, 4)
  const groups = all.slice(4, 4 + GROUPS.length)
  const s12 = all.slice(4 + GROUPS.length, 4 + GROUPS.length + TLS12_SUITES.length)
  const s13 = all.slice(4 + GROUPS.length + TLS12_SUITES.length)

  const supported = VERSIONS.filter((_, i) => versions[i]?.ok).map(([, label]) => label)
  for (const [i, [, label]] of VERSIONS.entries()) {
    const r = versions[i]
    if (!r?.ok) continue
    const algo = label === 'TLS 1.3' ? 'TLS-1.3' : label === 'TLS 1.2' ? 'TLS-1.2' : 'TLS-old'
    findings.push(finding({ source, location: where, asset: 'Protocol version', algo, detail: `${label} accepted`, evidence: `Handshake completed with ${label} only`, method: 'TLS handshake', cls: 'confirmed', confidence: 'High' }))
  }
  if (!supported.includes('TLS 1.3')) {
    findings.push(finding({ source, location: where, asset: 'Protocol version', algo: 'TLS-1.2', detail: 'TLS 1.3 not offered', evidence: 'TLS 1.3-only handshake refused', method: 'TLS handshake', cls: 'confirmed', confidence: 'High', status: 'vulnerable', fix: 'Enable TLS 1.3: post-quantum hybrid key exchange is only available there.' }))
  }

  // key exchange groups
  const groupList = []
  GROUPS.forEach(([g, algo, label], i) => {
    const r = groups[i]
    if (r?.local) return // this scanner's OpenSSL cannot offer the group
    groupList.push({ group: g, label, supported: !!r?.ok, algo })
  })
  const pq = groupList.filter((g) => g.supported && /MLKEM/.test(g.group))
  for (const g of groupList.filter((x) => x.supported)) {
    const classical = !/MLKEM/.test(g.group)
    findings.push(finding({
      source, location: where, asset: 'Key exchange', algo: g.algo, detail: `${g.label} accepted`,
      evidence: `TLS 1.3 handshake completed offering only ${g.group}`, method: 'TLS handshake', cls: 'confirmed', confidence: 'High',
      ...(classical && pq.length ? { status: 'review', fix: 'Kept for clients without post-quantum support; post-quantum capable clients negotiate the hybrid. Retire once client support allows.' } : {}),
    }))
  }
  if (supported.includes('TLS 1.3') && !pq.length && groupList.some((g) => /MLKEM/.test(g.group))) {
    findings.push(finding({ source, location: where, asset: 'Key exchange', algo: 'ECDH', detail: 'No post-quantum key exchange', evidence: 'Hybrid ML-KEM groups refused', method: 'TLS handshake', cls: 'confirmed', confidence: 'High', fix: 'Enable the X25519MLKEM768 group (supported by OpenSSL 3.5+, BoringSSL, AWS-LC, Cloudflare and major CDNs) so recorded traffic stays confidential.' }))
  }

  // cipher suites
  const suites = []
  const addSuite = (name, r) => {
    if (!r?.ok) return
    const std = r.cipher?.standardName || name
    const p = suiteParts(name)
    suites.push({ name: std, openssl: name, version: r.protocol, kex: p.kex, enc: p.enc })
    let algo = p.enc
    if (['3DES', 'RC4'].includes(p.enc)) algo = p.enc
    else if (p.kex === 'RSA') algo = 'RSA-kex'
    else if (p.cbc) algo = 'CBC'
    findings.push(finding({ source, location: where, asset: 'Cipher suite', algo, detail: std, evidence: `${r.protocol} handshake completed offering only ${name}`, method: 'TLS handshake', cls: 'confirmed', confidence: 'High' }))
  }
  TLS12_SUITES.forEach((c, i) => addSuite(c, s12[i]))
  TLS13_SUITES.forEach((c, i) => addSuite(c, s13[i]))

  // certificates
  const chain = chainOf(base.cert).map((c, idx) => {
    let parsed = null
    try { parsed = parseCertificate(new Uint8Array(c.raw)) } catch { /* unparsed */ }
    return { idx, c, parsed }
  })
  const certs = []
  for (const { idx, c, parsed } of chain) {
    const k = parsed?.key
    const role = idx === 0 ? 'Server certificate' : chain.length - 1 === idx && c.issuer?.CN === c.subject?.CN ? 'Root certificate' : 'Intermediate certificate'
    const info = {
      subject: c.subject?.CN || c.subject?.O || '',
      issuer: c.issuer?.CN || c.issuer?.O || '',
      notBefore: new Date(c.valid_from).toISOString(),
      notAfter: new Date(c.valid_to).toISOString(),
      signature: parsed?.signature.name || null,
      fingerprint256: c.fingerprint256,
      san: idx === 0 ? (c.subjectaltname || '').split(', ').slice(0, 12).join(', ') : undefined,
    }
    certs.push({ role, ...info, key: k ? `${k.keyType}${k.keySize ? ` ${k.keySize}` : ''}${k.curve ? ` ${k.curve}` : ''}` : null })
    if (k) {
      const algo = k.algo === 'RSA' ? rsaAlgo(k.keySize) : k.algo === 'ECC' ? 'ECDSA' : k.algo
      findings.push(finding({ source, location: where, asset: role, algo, detail: `${info.subject} · ${k.keyType}${k.keySize ? ` ${k.keySize}-bit` : ''}${k.curve ? ` ${k.curve}` : ''}`, keySize: k.keySize, curve: k.curve, cert: info, evidence: `issuer "${info.issuer}"`, method: 'X.509 parsing', cls: 'confirmed', confidence: 'High' }))
    }
    if (parsed && ['MD5', 'SHA-1'].includes(parsed.signature.family) && role !== 'Root certificate') {
      findings.push(finding({ source, location: where, asset: `${role} signature`, algo: parsed.signature.family, detail: `${info.subject} signed with ${parsed.signature.name}`, cert: info, evidence: parsed.signature.name, method: 'X.509 parsing', cls: 'confirmed', confidence: 'High' }))
    }
    if (idx === 0) {
      const days = (new Date(c.valid_to) - Date.now()) / 86_400_000
      if (days < 0) findings.push(finding({ source, location: where, asset: 'Certificate validity', algo: 'Cert-expired', detail: `Expired ${info.notAfter.slice(0, 10)}`, cert: info, evidence: `notAfter ${info.notAfter}`, method: 'X.509 parsing', cls: 'confirmed', confidence: 'High' }))
      else if (days < 30) findings.push(finding({ source, location: where, asset: 'Certificate validity', algo: 'Cert-expiring', detail: `Expires in ${Math.floor(days)} days (${info.notAfter.slice(0, 10)})`, cert: info, evidence: `notAfter ${info.notAfter}`, method: 'X.509 parsing', cls: 'confirmed', confidence: 'High' }))
    }
  }
  if (!base.authorized) {
    findings.push(finding({ source, location: where, asset: 'Certificate chain', algo: 'Cert-untrusted', detail: base.authError || 'Chain not trusted', evidence: base.authError || '', method: 'Chain validation', cls: 'confirmed', confidence: 'High' }))
  }

  findings.forEach((f, i) => { f.id = `CM-${String(i + 1).padStart(4, '0')}` })
  return {
    target: where,
    host: t.host,
    port: t.port,
    address: ip,
    scannedAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    negotiated: { protocol: base.protocol, cipher: base.cipher?.standardName || base.cipher?.name, alpn: undefined },
    trusted: base.authorized,
    protocols: supported,
    groups: groupList,
    suites,
    certificates: certs,
    findings,
  }
}
