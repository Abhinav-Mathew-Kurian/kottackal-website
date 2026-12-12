/*
  Minimal DER reader for X.509 certificates, CSRs, public keys and the algorithm header of
  private keys. Reads only structure and public values: private key bytes are never decoded
  into anything that leaves this module.
*/
import { KEY_OID, CURVE_OID, SIG_OID } from './rules.js'

export function b64ToBytes(b64) {
  const clean = b64.replace(/[^A-Za-z0-9+/=]/g, '')
  if (typeof atob === 'function') {
    const bin = atob(clean)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  }
  return new Uint8Array(Buffer.from(clean, 'base64'))
}

function read(buf, pos) {
  if (pos + 2 > buf.length) throw new Error('der')
  const tag = buf[pos]
  let len = buf[pos + 1]
  let hdr = 2
  if (len & 0x80) {
    const n = len & 0x7f
    if (n === 0 || n > 4) throw new Error('der')
    len = 0
    for (let i = 0; i < n; i++) len = len * 256 + buf[pos + 2 + i]
    hdr += n
  }
  const start = pos + hdr
  const end = start + len
  if (end > buf.length) throw new Error('der')
  return { tag, start, end, next: end }
}

function children(buf, node) {
  const out = []
  let p = node.start
  while (p < node.end) { const c = read(buf, p); out.push(c); p = c.next }
  return out
}

function oid(buf, node) {
  const b = buf.subarray(node.start, node.end)
  const parts = [Math.floor(b[0] / 40), b[0] % 40]
  let v = 0
  for (let i = 1; i < b.length; i++) {
    v = v * 128 + (b[i] & 0x7f)
    if (!(b[i] & 0x80)) { parts.push(v); v = 0 }
  }
  return parts.join('.')
}

function intBits(buf, node) {
  let i = node.start
  while (i < node.end && buf[i] === 0) i++
  if (i >= node.end) return 0
  let bits = (node.end - i - 1) * 8
  let top = buf[i]
  while (top) { bits++; top >>= 1 }
  return bits
}

function text(buf, node) {
  const b = buf.subarray(node.start, node.end)
  try { return new TextDecoder().decode(b) } catch { return '' }
}

function time(buf, node) {
  const s = text(buf, node)
  let y, rest
  if (node.tag === 0x17) { y = Number(s.slice(0, 2)); y += y < 50 ? 2000 : 1900; rest = s.slice(2) } else { y = Number(s.slice(0, 4)); rest = s.slice(4) }
  const [mo, d, h, mi, se] = [0, 2, 4, 6, 8].map((k) => Number(rest.slice(k, k + 2)) || 0)
  return new Date(Date.UTC(y, mo - 1, d, h, mi, se)).toISOString()
}

function name(buf, node) {
  const out = {}
  for (const set of children(buf, node)) {
    for (const atv of children(buf, set)) {
      const [o, v] = children(buf, atv)
      const id = oid(buf, o)
      const key = { '2.5.4.3': 'CN', '2.5.4.10': 'O', '2.5.4.6': 'C' }[id]
      if (key) out[key] = text(buf, v)
    }
  }
  return out
}

/* SubjectPublicKeyInfo → { algo, keyType, keySize, curve } */
export function spki(buf, node) {
  const [alg, bits] = children(buf, node)
  const [algOid, params] = children(buf, alg)
  const id = oid(buf, algOid)
  const [algo, keyType] = KEY_OID[id] || ['Library', `OID ${id}`]
  let keySize = null
  let curve = null
  if (algo === 'RSA' && bits) {
    try {
      const inner = read(buf, bits.start + 1) // skip the BIT STRING's unused-bits byte
      const [mod] = children(buf, inner)
      keySize = intBits(buf, mod)
    } catch { /* leave size unknown */ }
  }
  if (algo === 'ECC' && params && params.tag === 0x06) {
    curve = CURVE_OID[oid(buf, params)] || oid(buf, params)
    keySize = { 'P-256': 256, 'P-384': 384, 'P-521': 521, secp256k1: 256 }[curve] ?? null
  }
  if (keyType === 'Ed25519' || keyType === 'X25519') keySize = 256
  if (keyType === 'Ed448' || keyType === 'X448') keySize = 448
  return { algo, keyType, keySize, curve }
}

export function parseCertificate(der) {
  const root = read(der, 0)
  const [tbs, sigAlg] = children(der, root)
  const t = children(der, tbs)
  let i = 0
  if (t[0].tag === 0xa0) i++ // version
  const serial = t[i]
  const issuer = t[i + 2]
  const validity = t[i + 3]
  const subject = t[i + 4]
  const pk = t[i + 5]
  const [nb, na] = children(der, validity)
  const sOid = oid(der, children(der, sigAlg)[0])
  const [sigFamily, sigName] = SIG_OID[sOid] || ['Library', `OID ${sOid}`]
  const serialHex = Array.from(der.subarray(serial.start, serial.end)).map((b) => b.toString(16).padStart(2, '0')).join('')
  return {
    subject: name(der, subject),
    issuer: name(der, issuer),
    notBefore: time(der, nb),
    notAfter: time(der, na),
    serial: serialHex.slice(0, 40),
    signature: { family: sigFamily, name: sigName },
    key: spki(der, pk),
  }
}

export function parseCsr(der) {
  const root = read(der, 0)
  const [info] = children(der, root)
  const [, subject, pk] = children(der, info)
  return { subject: name(der, subject), key: spki(der, pk) }
}

export function parsePublicKey(der) {
  return spki(der, read(der, 0))
}

/* PKCS#1 RSA public key: SEQUENCE { modulus, exponent } */
export function parseRsaPublic(der) {
  const [mod] = children(der, read(der, 0))
  return { algo: 'RSA', keyType: 'RSA', keySize: intBits(der, mod), curve: null }
}

/* private keys: algorithm and size only */
export function parsePrivateKey(label, der) {
  try {
    const root = read(der, 0)
    const c = children(der, root)
    if (label === 'RSA PRIVATE KEY') return { algo: 'RSA', keyType: 'RSA', keySize: intBits(der, c[1]), curve: null }
    if (label === 'EC PRIVATE KEY') {
      const p = c.find((n) => n.tag === 0xa0)
      const curve = p ? CURVE_OID[oid(der, read(der, p.start))] || null : null
      return { algo: 'ECC', keyType: 'EC', keySize: null, curve }
    }
    if (label === 'DSA PRIVATE KEY') return { algo: 'DSA', keyType: 'DSA', keySize: null, curve: null }
    if (label === 'PRIVATE KEY') {
      const alg = children(der, c[1])
      const id = oid(der, alg[0])
      const [algo, keyType] = KEY_OID[id] || ['Library', `OID ${id}`]
      let curve = null
      if (algo === 'ECC' && alg[1] && alg[1].tag === 0x06) curve = CURVE_OID[oid(der, alg[1])] || null
      let keySize = null
      if (algo === 'RSA') {
        try { keySize = intBits(der, children(der, read(der, c[2].start))[1]) } catch { /* unknown */ }
      }
      return { algo, keyType, keySize, curve }
    }
  } catch { /* fall through */ }
  return null
}

/* OpenSSH keys: the key type sits in a public section of the blob */
function sshString(b, p) {
  const n = (b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]
  return { s: b.subarray(p + 4, p + 4 + n), next: p + 4 + n }
}
const dec = (u) => new TextDecoder().decode(u)

export function sshKeyType(type, blob) {
  if (type === 'ssh-rsa') {
    try {
      let r = sshString(blob, 0)
      r = sshString(blob, r.next) // e
      const n = sshString(blob, r.next).s
      let i = 0
      while (i < n.length && n[i] === 0) i++
      let bits = (n.length - i - 1) * 8
      let top = n[i]
      while (top) { bits++; top >>= 1 }
      return { algo: 'RSA', keyType: 'RSA', keySize: bits, curve: null }
    } catch { return { algo: 'RSA', keyType: 'RSA', keySize: null, curve: null } }
  }
  if (type === 'ssh-ed25519') return { algo: 'EdDSA', keyType: 'Ed25519', keySize: 256, curve: null }
  if (type === 'ssh-dss') return { algo: 'DSA', keyType: 'DSA', keySize: null, curve: null }
  const m = type.match(/^ecdsa-sha2-nistp(256|384|521)/)
  if (m) return { algo: 'ECDSA', keyType: 'ECDSA', keySize: Number(m[1]), curve: `P-${m[1]}` }
  if (/^sk-ssh-ed25519/.test(type)) return { algo: 'EdDSA', keyType: 'Ed25519 (security key)', keySize: 256, curve: null }
  if (/^sk-ecdsa/.test(type)) return { algo: 'ECDSA', keyType: 'ECDSA (security key)', keySize: 256, curve: 'P-256' }
  if (/mlkem|sntrup/i.test(type)) return { algo: 'Hybrid', keyType: type, keySize: null, curve: null }
  return null
}

export function parseOpenSshPrivate(der) {
  try {
    const magic = 'openssh-key-v1\0'
    if (dec(der.subarray(0, magic.length)) !== magic) return null
    let r = sshString(der, magic.length) // cipher
    r = sshString(der, r.next) // kdf
    r = sshString(der, r.next) // kdf options
    const pub = sshString(der, r.next + 4).s // skip key count
    const type = dec(sshString(pub, 0).s)
    return sshKeyType(type, pub)
  } catch { return null }
}
