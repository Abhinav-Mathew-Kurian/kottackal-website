/*
  CryptoScan classification rules: what each algorithm means for quantum readiness, and what
  to do about it. Shared by the browser code scanner, the TLS endpoint scanner and the CLI.
  Aligned with NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA).
*/

/* quantum-readiness status, worst first */
export const STATUS = {
  weak: { label: 'Weak today', short: 'Weak', rank: 0, note: 'Already unsafe against classical attacks. Fix first.' },
  vulnerable: { label: 'Quantum-vulnerable', short: 'Vulnerable', rank: 1, note: 'Breakable by a sufficiently capable quantum computer.' },
  margin: { label: 'Reduced margin', short: 'Margin', rank: 2, note: 'Quantum search halves its effective strength.' },
  review: { label: 'Review', short: 'Review', rank: 3, note: 'Needs a closer look to decide.' },
  resistant: { label: 'Quantum-resistant', short: 'Resistant', rank: 4, note: 'Generally considered resistant to known quantum attacks.' },
  pqc: { label: 'Post-quantum', short: 'PQC', rank: 5, note: 'A NIST post-quantum standard.' },
  pass: { label: 'Passed', short: 'Passed', rank: 6, note: 'This check passed.' },
}

export const CLASS = {
  confirmed: 'Confirmed use',
  potential: 'Potential use',
  dependency: 'Dependency',
  unclassified: 'Unclassified',
}

/*
  Algorithm catalogue. role: what the algorithm is used for; status: quantum readiness;
  fix: the recommended migration.
*/
export const ALGORITHMS = {
  RSA: { name: 'RSA', role: 'Signatures and key transport', status: 'vulnerable', fix: 'Plan migration to ML-KEM (FIPS 203) for key establishment and ML-DSA (FIPS 204) for signatures; use hybrids during transition.' },
  'RSA-weak': { name: 'RSA (< 2048-bit)', role: 'Signatures and key transport', status: 'weak', fix: 'Replace now: keys under 2048 bits are below current classical minimums. Re-issue at 3072 bits or more while planning the post-quantum move.' },
  ECDSA: { name: 'ECDSA', role: 'Digital signatures', status: 'vulnerable', fix: 'Plan migration to ML-DSA (FIPS 204) or SLH-DSA (FIPS 205).' },
  ECDH: { name: 'ECDH', role: 'Key establishment', status: 'vulnerable', fix: 'Move key exchange to ML-KEM (FIPS 203), or the hybrid X25519MLKEM768 in TLS. Recorded traffic can be decrypted later, so this is the first priority.' },
  ECC: { name: 'Elliptic-curve cryptography', role: 'Signatures or key establishment', status: 'vulnerable', fix: 'Identify whether the curve is used for signatures (move to ML-DSA) or key exchange (move to ML-KEM).' },
  EdDSA: { name: 'EdDSA (Ed25519 / Ed448)', role: 'Digital signatures', status: 'vulnerable', fix: 'Plan migration to ML-DSA (FIPS 204).' },
  X25519: { name: 'X25519 / X448', role: 'Key establishment', status: 'vulnerable', fix: 'Adopt the hybrid X25519MLKEM768 so sessions stay safe if recorded today.' },
  DH: { name: 'Diffie-Hellman (finite field)', role: 'Key establishment', status: 'vulnerable', fix: 'Move to ML-KEM (FIPS 203) or a hybrid key exchange.' },
  DSA: { name: 'DSA', role: 'Digital signatures', status: 'weak', fix: 'DSA is withdrawn from FIPS 186-5. Replace with ML-DSA, or ECDSA/EdDSA as a stopgap.' },
  'AES-128': { name: 'AES-128', role: 'Symmetric encryption', status: 'margin', fix: 'Prefer AES-256 for data that must stay confidential for many years.' },
  'AES-192': { name: 'AES-192', role: 'Symmetric encryption', status: 'resistant', fix: 'No change needed; AES-256 is the common long-term choice.' },
  'AES-256': { name: 'AES-256', role: 'Symmetric encryption', status: 'resistant', fix: 'No change needed.' },
  AES: { name: 'AES (key size not stated)', role: 'Symmetric encryption', status: 'review', fix: 'Confirm the key size; prefer AES-256.' },
  ChaCha20: { name: 'ChaCha20-Poly1305', role: 'Symmetric encryption', status: 'resistant', fix: 'No change needed.' },
  '3DES': { name: 'Triple DES', role: 'Symmetric encryption', status: 'weak', fix: 'Replace with AES-256-GCM. 3DES is withdrawn by NIST.' },
  DES: { name: 'DES', role: 'Symmetric encryption', status: 'weak', fix: 'Replace with AES-256-GCM.' },
  RC4: { name: 'RC4', role: 'Stream cipher', status: 'weak', fix: 'Replace with AES-GCM or ChaCha20-Poly1305.' },
  ECB: { name: 'ECB block mode', role: 'Block cipher mode', status: 'weak', fix: 'Use an authenticated mode such as GCM.' },
  MD5: { name: 'MD5', role: 'Hashing', status: 'weak', fix: 'Replace with SHA-256 or SHA-3 for anything security-relevant.' },
  'SHA-1': { name: 'SHA-1', role: 'Hashing', status: 'weak', fix: 'Replace with SHA-256 or stronger.' },
  'SHA-256': { name: 'SHA-256', role: 'Hashing', status: 'resistant', fix: 'No change needed.' },
  'SHA-384': { name: 'SHA-384 / SHA-512', role: 'Hashing', status: 'resistant', fix: 'No change needed.' },
  'ML-KEM': { name: 'ML-KEM', role: 'Key establishment · FIPS 203', status: 'pqc', fix: 'Post-quantum standard. Check the parameter set and that it is deployed end to end.' },
  'ML-DSA': { name: 'ML-DSA', role: 'Digital signatures · FIPS 204', status: 'pqc', fix: 'Post-quantum standard. Check the parameter set and key handling.' },
  'SLH-DSA': { name: 'SLH-DSA', role: 'Digital signatures · FIPS 205', status: 'pqc', fix: 'Post-quantum standard (hash-based). Check signature size fits your protocol.' },
  'FN-DSA': { name: 'FN-DSA (Falcon)', role: 'Digital signatures', status: 'pqc', fix: 'Selected by NIST; check the library tracks the final standard.' },
  Hybrid: { name: 'X25519MLKEM768 (hybrid)', role: 'Key establishment', status: 'pqc', fix: 'Hybrid post-quantum key exchange. Keep it enabled.' },
  Kyber: { name: 'Kyber (pre-standard)', role: 'Key establishment', status: 'review', fix: 'Pre-standard name: move to final ML-KEM (FIPS 203), which is not wire-compatible with round-3 Kyber.' },
  Dilithium: { name: 'Dilithium (pre-standard)', role: 'Digital signatures', status: 'review', fix: 'Pre-standard name: move to final ML-DSA (FIPS 204).' },
  SPHINCS: { name: 'SPHINCS+ (pre-standard)', role: 'Digital signatures', status: 'review', fix: 'Pre-standard name: move to final SLH-DSA (FIPS 205).' },
  'TLS-old': { name: 'Outdated TLS / SSL version', role: 'Transport security', status: 'weak', fix: 'Disable SSL, TLS 1.0 and TLS 1.1; allow TLS 1.2 and 1.3 only.' },
  'TLS-1.2': { name: 'TLS 1.2', role: 'Transport security', status: 'review', fix: 'Acceptable with forward-secret AEAD suites. Post-quantum hybrid key exchange needs TLS 1.3.' },
  'TLS-1.3': { name: 'TLS 1.3', role: 'Transport security', status: 'resistant', fix: 'Keep enabled; it carries post-quantum hybrid key exchange.' },
  'TLS-noverify': { name: 'Certificate verification disabled', role: 'Transport security', status: 'weak', fix: 'Turn certificate verification back on; without it any attacker can impersonate the server.' },
  'RSA-kex': { name: 'RSA key transport (no forward secrecy)', role: 'Key establishment', status: 'weak', fix: 'Disable static-RSA cipher suites; use ECDHE (or hybrid ML-KEM) key exchange.' },
  CBC: { name: 'CBC-mode suite', role: 'Symmetric encryption', status: 'review', fix: 'Prefer AEAD suites (GCM, ChaCha20-Poly1305).' },
  'Cert-expired': { name: 'Expired certificate', role: 'Certificate', status: 'weak', fix: 'Renew the certificate.' },
  'Cert-expiring': { name: 'Certificate expiring soon', role: 'Certificate', status: 'review', fix: 'Renew within the next few weeks.' },
  'Cert-untrusted': { name: 'Certificate not publicly trusted', role: 'Certificate', status: 'review', fix: 'Check the chain is complete and issued by a trusted authority.' },
  'Private-key': { name: 'Private key in source', role: 'Key material', status: 'weak', fix: 'Remove from the repository and history, rotate the key, and keep keys in a secrets manager.' },
  Library: { name: 'Cryptographic library', role: 'Dependency', status: 'review', fix: 'A library being present does not prove an algorithm is used. Check which algorithms your code calls.' },
  'Library-pqc': { name: 'Post-quantum capable library', role: 'Dependency', status: 'pqc', fix: 'Offers post-quantum algorithms. Confirm they are the final FIPS versions and actually enabled.' },
  Web: { name: 'Web security check', role: 'Web security', status: 'review', fix: 'Review this setting.' },
  'Library-dead': { name: 'Unmaintained crypto library', role: 'Dependency', status: 'weak', fix: 'Replace with a maintained library.' },
}

/* priority from status and how sure we are */
export function priority(status, cls, algo, asset = '') {
  if (status === 'weak') return cls === 'potential' ? 'Medium' : 'High'
  if (status === 'vulnerable') {
    // key exchange and encryption are urgent (recorded traffic can be decrypted later);
    // a certificate or signature key only signs, so it is not
    const signOnly = /certificate|signature|ssh public key/i.test(asset)
    const keyEx = ['ECDH', 'X25519', 'DH', 'RSA'].includes(algo) && !signOnly
    if (cls === 'confirmed') return keyEx ? 'High' : 'Medium'
    return 'Low'
  }
  if (status === 'margin' || status === 'review') return 'Low'
  if (status === 'pass') return 'None'
  return 'None'
}

const OID = {
  '1.2.840.113549.1.1.1': ['RSA', 'RSA'],
  '1.2.840.113549.1.1.10': ['RSA', 'RSASSA-PSS'],
  '1.2.840.10045.2.1': ['ECC', 'EC'],
  '1.3.101.110': ['X25519', 'X25519'],
  '1.3.101.111': ['X25519', 'X448'],
  '1.3.101.112': ['EdDSA', 'Ed25519'],
  '1.3.101.113': ['EdDSA', 'Ed448'],
  '1.2.840.10040.4.1': ['DSA', 'DSA'],
  '1.2.840.10046.2.1': ['DH', 'DH'],
  '1.2.840.113549.1.3.1': ['DH', 'DH'],
  '2.16.840.1.101.3.4.3.17': ['ML-DSA', 'ML-DSA-44'],
  '2.16.840.1.101.3.4.3.18': ['ML-DSA', 'ML-DSA-65'],
  '2.16.840.1.101.3.4.3.19': ['ML-DSA', 'ML-DSA-87'],
  '2.16.840.1.101.3.4.4.1': ['ML-KEM', 'ML-KEM-512'],
  '2.16.840.1.101.3.4.4.2': ['ML-KEM', 'ML-KEM-768'],
  '2.16.840.1.101.3.4.4.3': ['ML-KEM', 'ML-KEM-1024'],
}
for (let i = 20; i <= 31; i++) OID[`2.16.840.1.101.3.4.3.${i}`] = ['SLH-DSA', 'SLH-DSA']

export const KEY_OID = OID

export const CURVE_OID = {
  '1.2.840.10045.3.1.7': 'P-256',
  '1.3.132.0.34': 'P-384',
  '1.3.132.0.35': 'P-521',
  '1.3.132.0.10': 'secp256k1',
  '1.3.36.3.3.2.8.1.1.7': 'brainpoolP256r1',
  '1.3.36.3.3.2.8.1.1.11': 'brainpoolP384r1',
}

export const SIG_OID = {
  '1.2.840.113549.1.1.4': ['MD5', 'md5WithRSA'],
  '1.2.840.113549.1.1.5': ['SHA-1', 'sha1WithRSA'],
  '1.2.840.113549.1.1.11': ['RSA', 'sha256WithRSA'],
  '1.2.840.113549.1.1.12': ['RSA', 'sha384WithRSA'],
  '1.2.840.113549.1.1.13': ['RSA', 'sha512WithRSA'],
  '1.2.840.113549.1.1.10': ['RSA', 'RSASSA-PSS'],
  '1.2.840.10045.4.1': ['SHA-1', 'ecdsaWithSHA1'],
  '1.2.840.10045.4.3.2': ['ECDSA', 'ecdsaWithSHA256'],
  '1.2.840.10045.4.3.3': ['ECDSA', 'ecdsaWithSHA384'],
  '1.2.840.10045.4.3.4': ['ECDSA', 'ecdsaWithSHA512'],
  '1.3.101.112': ['EdDSA', 'Ed25519'],
  '1.3.101.113': ['EdDSA', 'Ed448'],
  '1.2.840.10040.4.3': ['DSA', 'dsaWithSHA1'],
  ...Object.fromEntries(Object.entries(OID).filter(([, v]) => ['ML-DSA', 'SLH-DSA'].includes(v[0]))),
}

/* build a finding in the inventory format every scanner shares */
let seq = 0
export function finding({ source, location, asset, algo, detail = '', keySize, curve, cert, evidence = '', method, cls = 'confirmed', confidence = 'High', status, fix, name, role }) {
  const a = ALGORITHMS[algo] || ALGORITHMS.Library
  const st = status || a.status
  seq += 1
  return {
    id: `CM-${String(seq).padStart(4, '0')}`,
    source,
    location,
    asset,
    algorithm: name || a.name,
    algo,
    detail,
    role: role || a.role,
    keySize: keySize ?? null,
    curve: curve ?? null,
    certificate: cert ?? null,
    evidence,
    method,
    classification: cls,
    confidence,
    status: st,
    priority: priority(st, cls, algo, asset),
    recommendation: fix || a.fix,
  }
}
export const resetIds = () => { seq = 0 }

/* RSA size → which rule applies */
export const rsaAlgo = (bits) => (bits && bits < 2048 ? 'RSA-weak' : 'RSA')

/* summary counts for a set of findings */
export function summarise(findings) {
  const by = Object.fromEntries(Object.keys(STATUS).map((k) => [k, 0]))
  const cls = Object.fromEntries(Object.keys(CLASS).map((k) => [k, 0]))
  const pr = { High: 0, Medium: 0, Low: 0, None: 0 }
  for (const f of findings) { by[f.status] += 1; cls[f.classification] += 1; pr[f.priority] += 1 }
  return { total: findings.length, byStatus: by, byClass: cls, byPriority: pr }
}

export const DISCLAIMER =
  'CryptoScan findings are indicative. They come from pattern detection, certificate parsing, non-invasive TLS handshakes and passive checks of public pages and DNS, and do not replace a comprehensive security audit.'
