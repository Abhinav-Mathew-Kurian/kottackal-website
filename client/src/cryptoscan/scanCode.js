/*
  CryptoScan repository scanner. Pure functions: give it a file path and its text, get findings
  back. Runs in the browser (code never leaves the visitor's machine) and in the CLI.
*/
import { finding, rsaAlgo } from './rules.js'
import { b64ToBytes, parseCertificate, parseCsr, parsePublicKey, parseRsaPublic, parsePrivateKey, parseOpenSshPrivate, sshKeyType } from './x509.js'

/* files worth reading, and folders never worth reading */
const TEXT_EXT = /\.(c|cc|cpp|cxx|h|hh|hpp|cs|java|kt|kts|scala|groovy|go|rs|py|pyi|rb|php|js|mjs|cjs|jsx|ts|tsx|swift|m|mm|dart|lua|pl|pm|sh|bash|zsh|ps1|ex|exs|erl|clj|r|sol|vue|svelte|astro|json|ya?ml|toml|ini|cfg|conf|config|cnf|properties|env|xml|gradle|tf|hcl|pem|crt|cer|key|pub|csr|der|txt|md|rst|dockerfile|mod|sum|lock|csproj|gemspec|nginx|htaccess|service)$/i
const NAMED = /(^|\/)(Dockerfile|Makefile|Gemfile|Pipfile|requirements[^/]*\.txt|go\.mod|Cargo\.toml|pom\.xml|build\.gradle(\.kts)?|package\.json|composer\.json|nginx\.conf|httpd\.conf|ssl\.conf|haproxy\.cfg|id_rsa|id_ecdsa|id_ed25519|id_dsa|authorized_keys|known_hosts)$/i
const SKIP_DIR = /(^|\/)(node_modules|\.git|\.hg|\.svn|dist|build|out|target|vendor|\.venv|venv|__pycache__|\.next|\.nuxt|coverage|\.idea|\.vscode|bower_components|Pods|\.gradle|\.terraform)(\/|$)/
const LOCKFILE = /(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|Cargo\.lock|poetry\.lock|go\.sum|composer\.lock|Gemfile\.lock)$/i
export const MAX_FILE = 1024 * 1024

export function wantFile(path, size = 0) {
  if (SKIP_DIR.test(path)) return false
  if (size > MAX_FILE) return false
  if (LOCKFILE.test(path)) return false
  if (/\.min\.(js|css)$/.test(path)) return false
  return TEXT_EXT.test(path) || NAMED.test(path)
}

const DOC = /\.(md|rst|txt)$/i
const CONFIG = /\.(conf|cnf|cfg|ini|ya?ml|toml|properties|env|json|xml|tf|hcl|nginx|htaccess)$|(^|\/)(nginx|httpd|ssl|haproxy)[^/]*$/i
const TEST = /(^|\/)(tests?|spec|__tests__|fixtures?|examples?|testdata|vectors|test-vectors|samples|mocks?)(\/|$)|[._-](test|spec)\.[a-z]+$/i

/* hide long base64 runs (possible secrets) and cap length */
export function redact(line) {
  return line.trim().replace(/[A-Za-z0-9+/=_-]{40,}/g, '[…]').slice(0, 180)
}

/*
  Code patterns. kind 'call' = the code invokes the algorithm (confirmed); 'name' = the
  algorithm is named, e.g. in a config value or a string (potential).
*/
const P = (re, algo, kind, detail) => ({ re, algo, kind, detail })
const PATTERNS = [
  // RSA
  P(/KeyPairGenerator\.getInstance\(\s*"RSA"/, 'RSA', 'call', 'RSA key generation (Java)'),
  P(/Cipher\.getInstance\(\s*"RSA/, 'RSA', 'call', 'RSA encryption (Java)'),
  P(/\brsa\.generate_private_key\s*\(/, 'RSA', 'call', 'RSA key generation (Python cryptography)'),
  P(/\bRSA\.generate\s*\(/, 'RSA', 'call', 'RSA key generation (PyCryptodome)'),
  P(/\bPKCS1_(OAEP|v1_5)\b/, 'RSA', 'call', 'RSA padding (PyCryptodome)'),
  P(/generateKeyPair(Sync)?\(\s*['"`]rsa(-pss)?['"`]/, 'RSA', 'call', 'RSA key generation (Node.js)'),
  P(/\b(publicEncrypt|privateDecrypt)\s*\(/, 'RSA', 'call', 'RSA encryption (Node.js)'),
  P(/\brsa\.(GenerateKey|EncryptOAEP|EncryptPKCS1v15|SignPKCS1v15|SignPSS)\s*\(/, 'RSA', 'call', 'RSA (Go crypto/rsa)'),
  P(/\b(RSA_generate_key(_ex)?|EVP_PKEY_RSA|RSA_public_encrypt)\b/, 'RSA', 'call', 'RSA (OpenSSL C API)'),
  P(/\b(RSACryptoServiceProvider|RSA\.Create\s*\(|RSACng)\b/, 'RSA', 'call', 'RSA (.NET)'),
  P(/\bRsaPrivateKey::new\b|\bRsaPrivateKey::from/, 'RSA', 'call', 'RSA (Rust rsa crate)'),
  P(/\bOpenSSL::PKey::RSA\b/, 'RSA', 'call', 'RSA (Ruby OpenSSL)'),
  P(/\bopenssl_pkey_new\b.*OPENSSL_KEYTYPE_RSA|\bOPENSSL_KEYTYPE_RSA\b/, 'RSA', 'call', 'RSA (PHP OpenSSL)'),
  P(/name\s*:\s*['"`](RSA-OAEP|RSASSA-PKCS1-v1_5|RSA-PSS)['"`]/, 'RSA', 'call', 'RSA (Web Crypto)'),
  P(/['"`](RS256|RS384|RS512|PS256|PS384|PS512)['"`]/, 'RSA', 'name', 'RSA-signed JWT algorithm'),
  // ECDSA / ECC
  P(/Signature\.getInstance\(\s*"SHA\d+withECDSA"/, 'ECDSA', 'call', 'ECDSA signatures (Java)'),
  P(/KeyPairGenerator\.getInstance\(\s*"EC"/, 'ECC', 'call', 'EC key generation (Java)'),
  P(/\bec\.generate_private_key\s*\(/, 'ECC', 'call', 'EC key generation (Python cryptography)'),
  P(/\bec\.ECDSA\s*\(/, 'ECDSA', 'call', 'ECDSA signatures (Python cryptography)'),
  P(/\becdsa\.(GenerateKey|Sign|SignASN1|Verify)\s*\(/, 'ECDSA', 'call', 'ECDSA (Go crypto/ecdsa)'),
  P(/\b(SigningKey|VerifyingKey)\.(generate|from_)/, 'ECDSA', 'call', 'ECDSA (Python ecdsa)'),
  P(/generateKeyPair(Sync)?\(\s*['"`]ec['"`]/, 'ECC', 'call', 'EC key generation (Node.js)'),
  P(/\b(ECDsa\.Create|ECDsaCng)\b/, 'ECDSA', 'call', 'ECDSA (.NET)'),
  P(/name\s*:\s*['"`]ECDSA['"`]/, 'ECDSA', 'call', 'ECDSA (Web Crypto)'),
  P(/\bnew\s+(EC|ec)\(\s*['"`](p256|p384|secp256k1|ed25519|curve25519)['"`]/, 'ECC', 'call', 'Elliptic curve (elliptic.js)'),
  P(/['"`](ES256K?|ES384|ES512)['"`]/, 'ECDSA', 'name', 'ECDSA-signed JWT algorithm'),
  P(/\b(secp256r1|prime256v1|secp384r1|secp521r1|SECP256R1|SECP384R1|SECP521R1|secp256k1|SECP256K1|NIST P-?256|NIST P-?384)\b/, 'ECC', 'name', 'Named elliptic curve'),
  P(/\belliptic\.P(256|384|521)\(\)/, 'ECC', 'call', 'Elliptic curve (Go)'),
  // ECDH / X25519 / DH
  P(/\bcreateECDH\s*\(/, 'ECDH', 'call', 'ECDH key exchange (Node.js)'),
  P(/KeyAgreement\.getInstance\(\s*"(ECDH|XDH|X25519)"/, 'ECDH', 'call', 'ECDH key agreement (Java)'),
  P(/\bec\.ECDH\s*\(/, 'ECDH', 'call', 'ECDH (Python cryptography)'),
  P(/\becdh\.(P256|P384|P521|X25519)\s*\(\)/, 'ECDH', 'call', 'ECDH (Go crypto/ecdh)'),
  P(/name\s*:\s*['"`]ECDH['"`]/, 'ECDH', 'call', 'ECDH (Web Crypto)'),
  P(/\b(X25519PrivateKey|x25519\.(generate|PrivateKey)|curve25519\.X25519|crypto_box_keypair|crypto_kx_keypair|nacl\.box)\b/, 'X25519', 'call', 'X25519 key exchange'),
  P(/\b(Ed25519PrivateKey|ed25519\.(GenerateKey|Sign|NewKeyFromSeed)|nacl\.sign|crypto_sign_keypair|SigningKey::generate)\b/, 'EdDSA', 'call', 'Ed25519 signatures'),
  P(/generateKeyPair(Sync)?\(\s*['"`](ed25519|ed448)['"`]/, 'EdDSA', 'call', 'Ed25519 key generation (Node.js)'),
  P(/generateKeyPair(Sync)?\(\s*['"`](x25519|x448)['"`]/, 'X25519', 'call', 'X25519 key generation (Node.js)'),
  P(/\b(createDiffieHellman|getDiffieHellman)\s*\(/, 'DH', 'call', 'Diffie-Hellman (Node.js)'),
  P(/\bdh\.generate_parameters\s*\(|KeyAgreement\.getInstance\(\s*"DH"/, 'DH', 'call', 'Diffie-Hellman'),
  P(/KeyPairGenerator\.getInstance\(\s*"DSA"|\bdsa\.generate_private_key\s*\(|\bDSA\.generate\s*\(/, 'DSA', 'call', 'DSA'),
  // symmetric
  P(/['"`]aes-?128-(gcm|cbc|ctr|ecb|cfb|ofb)['"`]|\bAES_128_(GCM|CBC)\b|\bAES128\b/i, 'AES-128', 'call', 'AES-128'),
  P(/['"`]aes-?192-(gcm|cbc|ctr|ecb)['"`]/i, 'AES-192', 'call', 'AES-192'),
  P(/['"`]aes-?256-(gcm|cbc|ctr|ecb|cfb|ofb)['"`]|\bAES_256_(GCM|CBC)\b|\bAES256\b/i, 'AES-256', 'call', 'AES-256'),
  P(/['"`]chacha20(-poly1305)?['"`]|\bChaCha20Poly1305\b|\bchacha20poly1305\b|crypto_aead_(x?chacha20poly1305)/i, 'ChaCha20', 'call', 'ChaCha20-Poly1305'),
  P(/\b(DESede|TripleDES|3DES|des-ede3(-cbc)?|DES3\.new)\b/, '3DES', 'call', 'Triple DES'),
  P(/Cipher\.getInstance\(\s*"DES[/"]|['"`]des-cbc['"`]|\bDES\.new\s*\(/, 'DES', 'call', 'DES'),
  P(/\b(RC4|ARC4\.new|arcfour)\b|['"`]rc4['"`]/, 'RC4', 'call', 'RC4'),
  P(/\bMODE_ECB\b|\/ECB\/|['"`]aes-\d+-ecb['"`]|\bmodes\.ECB\s*\(/i, 'ECB', 'call', 'ECB mode'),
  // hashes
  P(/createHash\(\s*['"`]md5['"`]|\bhashlib\.md5\s*\(|MessageDigest\.getInstance\(\s*"MD5"|\bmd5\.(New|Sum)\s*\(|\bMD5\.Create\s*\(|\bDigest::MD5\b|\bmd5\s*\(\s*\$/, 'MD5', 'call', 'MD5 hashing'),
  P(/createHash\(\s*['"`]sha1['"`]|\bhashlib\.sha1\s*\(|MessageDigest\.getInstance\(\s*"SHA-?1"|\bsha1\.(New|Sum)\s*\(|\bSHA1\.Create\s*\(|\bDigest::SHA1\b|\bsha1\s*\(\s*\$|name\s*:\s*['"`]SHA-1['"`]/, 'SHA-1', 'call', 'SHA-1 hashing'),
  // post-quantum
  P(/X25519MLKEM768|SecP256r1MLKEM768|SecP384r1MLKEM1024|X25519Kyber768/, 'Hybrid', 'call', 'Hybrid post-quantum key exchange'),
  P(/\bML[-_]?KEM([-_]?(512|768|1024))?\b|\bml_kem(512|768|1024)?\b|\bMlKem(512|768|1024)\b/i, 'ML-KEM', 'call', 'ML-KEM'),
  P(/\bML[-_]?DSA([-_]?(44|65|87))?\b|\bml_dsa(44|65|87)?\b|\bMlDsa(44|65|87)\b/i, 'ML-DSA', 'call', 'ML-DSA'),
  P(/\bSLH[-_]?DSA\b|\bslh_dsa\b/i, 'SLH-DSA', 'call', 'SLH-DSA'),
  P(/\bFN[-_]?DSA\b|\bFalcon[-_]?(512|1024)\b/i, 'FN-DSA', 'call', 'FN-DSA (Falcon)'),
  P(/\bKyber(512|768|1024)?\b|\bkyber(512|768|1024)\b/, 'Kyber', 'call', 'Kyber (pre-standard)'),
  P(/\bDilithium[235]?\b|\bdilithium[235]\b/, 'Dilithium', 'call', 'Dilithium (pre-standard)'),
  P(/\bSPHINCS\+?|\bsphincs(plus)?\b/i, 'SPHINCS', 'call', 'SPHINCS+ (pre-standard)'),
  // TLS configuration
  P(/\bssl_protocols\b[^;\n]*\b(SSLv2|SSLv3|TLSv1(\.1)?)(?![.\d])/, 'TLS-old', 'call', 'nginx allows an outdated protocol'),
  P(/\bSSLProtocol\b[^\n]*(\+?SSLv3|\+?TLSv1(\.1)?(?![.\d])|\ball\b(?![^\n]*-TLSv1\b))/i, 'TLS-old', 'call', 'Apache allows an outdated protocol'),
  P(/(minVersion|secureProtocol|min_version|MinVersion)\s*[:=]\s*['"`]?(TLSv1(_1)?_?method|TLSv1(\.1)?|TLS1(_1)?|SSLv3)['"`]?(?![.\d])/, 'TLS-old', 'call', 'Outdated minimum TLS version'),
  P(/\bssl\.PROTOCOL_(TLSv1(_1)?|SSLv2|SSLv3|SSLv23)\b|TLSVersion\.(TLSv1|TLSv1_1)\b/, 'TLS-old', 'call', 'Outdated TLS version (Python)'),
  P(/SSLContext\.getInstance\(\s*"(SSL|SSLv3|TLSv1|TLSv1\.1)"\s*\)/, 'TLS-old', 'call', 'Outdated TLS version (Java)'),
  P(/\btls\.Version(SSL30|TLS10|TLS11)\b/, 'TLS-old', 'call', 'Outdated TLS version (Go)'),
  P(/\bInsecureSkipVerify\s*:\s*true\b|\brejectUnauthorized\s*:\s*false\b|\bverify\s*=\s*False\b|CURLOPT_SSL_VERIFYPEER\s*,\s*(0|false)\b|\bssl\._create_unverified_context\b|\bCERT_NONE\b|NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*['"]?0/, 'TLS-noverify', 'call', 'TLS certificate verification turned off'),
  P(/\b(ssl_ciphers|SSLCipherSuite|cipherSuites|ciphers)\b\s*[:=]?\s*['"]?[^\n]*\b(RC4|3DES|DES-CBC3|NULL|EXPORT|aNULL|MD5)\b/, 'TLS-old', 'call', 'Weak cipher suite configured'),
  P(/\b(ssl_ecdh_curve|ecdhCurve|ssl_conf_command\s+Groups|Curves|groups)\b[^\n]*X25519MLKEM768/, 'Hybrid', 'call', 'Hybrid post-quantum TLS group configured'),
]

/* dependency manifests → known cryptographic libraries */
const LIBS = {
  npm: {
    'node-forge': 'Library', jsonwebtoken: 'Library', jose: 'Library', elliptic: 'Library', 'crypto-js': 'Library', 'node-rsa': 'Library',
    tweetnacl: 'Library', 'libsodium-wrappers': 'Library', openpgp: 'Library', sshpk: 'Library', pkijs: 'Library', '@noble/curves': 'Library',
    '@noble/ed25519': 'Library', '@noble/secp256k1': 'Library', 'secp256k1': 'Library', 'ethers': 'Library', 'web3': 'Library',
    '@noble/post-quantum': 'Library-pqc', 'crystals-kyber': 'Library-pqc', 'liboqs-node': 'Library-pqc', 'mlkem': 'Library-pqc', '@dashlane/pqc-kem-kyber512-node': 'Library-pqc',
  },
  py: {
    cryptography: 'Library', pycryptodome: 'Library', pycryptodomex: 'Library', pyopenssl: 'Library', rsa: 'Library', ecdsa: 'Library',
    paramiko: 'Library', pyjwt: 'Library', 'python-jose': 'Library', pynacl: 'Library', m2crypto: 'Library', 'eth-keys': 'Library', coincurve: 'Library',
    pycrypto: 'Library-dead', 'liboqs-python': 'Library-pqc', oqs: 'Library-pqc', pqcrypto: 'Library-pqc', kyber_py: 'Library-pqc', 'kyber-py': 'Library-pqc', 'dilithium-py': 'Library-pqc',
  },
  go: {
    'golang.org/x/crypto': 'Library', 'github.com/golang-jwt/jwt': 'Library', 'github.com/btcsuite/btcd': 'Library',
    'github.com/cloudflare/circl': 'Library-pqc', 'filippo.io/mlkem768': 'Library-pqc', 'github.com/open-quantum-safe/liboqs-go': 'Library-pqc',
  },
  cargo: {
    ring: 'Library', rustls: 'Library', rsa: 'Library', p256: 'Library', p384: 'Library', 'ed25519-dalek': 'Library', 'x25519-dalek': 'Library',
    openssl: 'Library', k256: 'Library', 'aws-lc-rs': 'Library-pqc', pqcrypto: 'Library-pqc', oqs: 'Library-pqc', 'ml-kem': 'Library-pqc', 'ml-dsa': 'Library-pqc', 'slh-dsa': 'Library-pqc',
  },
  java: { bcprov: 'Library-pqc', bcpkix: 'Library', 'bcprov-jdk18on': 'Library-pqc', 'bcprov-jdk15on': 'Library', jjwt: 'Library', 'nimbus-jose-jwt': 'Library', 'tink': 'Library' },
  ruby: { rbnacl: 'Library', jwt: 'Library', 'ed25519': 'Library', openssl: 'Library' },
  php: { 'phpseclib/phpseclib': 'Library', 'firebase/php-jwt': 'Library', 'paragonie/sodium_compat': 'Library', 'lcobucci/jwt': 'Library' },
  dotnet: { BouncyCastle: 'Library-pqc', 'BouncyCastle.Cryptography': 'Library-pqc', 'Portable.BouncyCastle': 'Library', 'System.IdentityModel.Tokens.Jwt': 'Library', 'NSec.Cryptography': 'Library' },
}

function depsFrom(path, text) {
  const base = path.split('/').pop()
  const out = []
  const add = (eco, name, line) => {
    const key = eco === 'py' ? name.toLowerCase().replace(/_/g, '-') : name
    const hit = LIBS[eco][key] ?? LIBS[eco][name]
    if (hit) out.push({ name, algo: hit, line })
  }
  const lines = text.split('\n')
  const lineOf = (needle) => Math.max(1, lines.findIndex((l) => l.includes(needle)) + 1)
  try {
    if (base === 'package.json') {
      const j = JSON.parse(text)
      for (const k of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'])
        for (const n of Object.keys(j[k] || {})) add('npm', n, lineOf(`"${n}"`))
    } else if (/^requirements.*\.txt$|^Pipfile$|^pyproject\.toml$|^setup\.(py|cfg)$/.test(base)) {
      lines.forEach((l, i) => {
        const m = l.match(/^\s*["']?([A-Za-z0-9_.-]+)\s*(\[.*\])?\s*(==|>=|<=|~=|=|<|>|\s|["',]|$)/)
        if (m) add('py', m[1], i + 1)
      })
    } else if (base === 'go.mod') {
      lines.forEach((l, i) => { for (const k of Object.keys(LIBS.go)) if (l.includes(k)) add('go', k, i + 1) })
    } else if (base === 'Cargo.toml') {
      lines.forEach((l, i) => { const m = l.match(/^\s*([A-Za-z0-9_-]+)\s*=/); if (m) add('cargo', m[1], i + 1) })
    } else if (base === 'pom.xml' || /^build\.gradle/.test(base)) {
      lines.forEach((l, i) => { for (const k of Object.keys(LIBS.java)) if (new RegExp(`\\b${k}\\b`).test(l)) add('java', k, i + 1) })
    } else if (base === 'Gemfile' || /\.gemspec$/.test(base)) {
      lines.forEach((l, i) => { const m = l.match(/gem\s+['"]([^'"]+)['"]/); if (m) add('ruby', m[1], i + 1) })
    } else if (base === 'composer.json') {
      const j = JSON.parse(text)
      for (const n of Object.keys({ ...j.require, ...j['require-dev'] })) add('php', n, lineOf(`"${n}"`))
    } else if (/\.csproj$/.test(base)) {
      lines.forEach((l, i) => { const m = l.match(/PackageReference\s+Include="([^"]+)"/); if (m) add('dotnet', m[1], i + 1) })
    }
  } catch { /* malformed manifest: skip */ }
  return out
}

const PEM = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g
const SSH_PUB = /\b(ssh-rsa|ssh-ed25519|ssh-dss|ecdsa-sha2-nistp(?:256|384|521)|sk-ssh-ed25519@openssh\.com|sk-ecdsa-sha2-nistp256@openssh\.com)\s+([A-Za-z0-9+/]{40,}={0,2})/g

function lineAt(text, index) {
  let n = 1
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) n++
  return n
}

const certInfo = (c) => ({
  subject: c.subject.CN || c.subject.O || '',
  issuer: c.issuer.CN || c.issuer.O || '',
  notBefore: c.notBefore,
  notAfter: c.notAfter,
  signature: c.signature.name,
  selfSigned: c.subject.CN === c.issuer.CN && c.subject.O === c.issuer.O,
})

function keyAlgo(k) {
  if (!k) return 'Library'
  if (k.algo === 'RSA') return rsaAlgo(k.keySize)
  return k.algo
}

/* scan one file */
export function scanText(path, text, source = 'repository') {
  const out = []
  const isDoc = DOC.test(path)
  const isConfig = CONFIG.test(path)
  const isTest = TEST.test(path)
  const loc = (line) => `${path}:${line}`
  const cls = (kind) => (isDoc ? 'potential' : kind === 'call' ? 'confirmed' : 'potential')
  const conf = (kind) => (isDoc ? 'Low' : kind === 'call' ? (isTest ? 'Medium' : 'High') : 'Medium')

  // PEM blocks
  let m
  PEM.lastIndex = 0
  while ((m = PEM.exec(text))) {
    const label = m[1]
    const line = lineAt(text, m.index)
    const body = m[2].replace(/^[A-Za-z-]+:.*$/gm, '')
    let der
    try { der = b64ToBytes(body) } catch { continue }
    if (/PRIVATE KEY/.test(label)) {
      const k = label === 'OPENSSH PRIVATE KEY' ? parseOpenSshPrivate(der) : label === 'ENCRYPTED PRIVATE KEY' ? null : parsePrivateKey(label, der)
      out.push(finding({
        source, location: loc(line), asset: 'Private key', algo: 'Private-key',
        detail: `${label}${k ? ` · ${k.keyType}${k.keySize ? ` ${k.keySize}-bit` : ''}${k.curve ? ` ${k.curve}` : ''}` : ''}${label === 'ENCRYPTED PRIVATE KEY' ? ' (passphrase-protected)' : ''}`,
        keySize: k?.keySize, curve: k?.curve,
        evidence: `-----BEGIN ${label}----- (contents not read out)`, method: 'PEM block detection',
        cls: isTest ? 'potential' : 'confirmed', confidence: 'High',
      }))
      if (k && k.algo !== 'Library') {
        out.push(finding({
          source, location: loc(line), asset: 'Key pair', algo: keyAlgo(k),
          detail: `${k.keyType}${k.keySize ? ` ${k.keySize}-bit` : ''}${k.curve ? ` ${k.curve}` : ''} key pair`,
          keySize: k.keySize, curve: k.curve, evidence: `-----BEGIN ${label}-----`, method: 'Key header parsing', cls: 'confirmed', confidence: 'High',
        }))
      }
      continue
    }
    try {
      if (label === 'CERTIFICATE' || label === 'TRUSTED CERTIFICATE' || label === 'X509 CERTIFICATE') {
        const c = parseCertificate(der)
        const k = c.key
        const info = certInfo(c)
        out.push(finding({
          source, location: loc(line), asset: 'Certificate', algo: keyAlgo(k),
          detail: `${info.subject || 'certificate'} · ${k.keyType}${k.keySize ? ` ${k.keySize}-bit` : ''}${k.curve ? ` ${k.curve}` : ''}`,
          keySize: k.keySize, curve: k.curve, cert: info, evidence: `-----BEGIN ${label}----- subject "${info.subject}"`, method: 'X.509 parsing', cls: 'confirmed', confidence: 'High',
        }))
        if (['MD5', 'SHA-1'].includes(c.signature.family)) {
          out.push(finding({ source, location: loc(line), asset: 'Certificate signature', algo: c.signature.family, detail: `${info.subject} signed with ${c.signature.name}`, cert: info, evidence: c.signature.name, method: 'X.509 parsing', cls: 'confirmed', confidence: 'High' }))
        }
        if (new Date(c.notAfter) < new Date()) {
          out.push(finding({ source, location: loc(line), asset: 'Certificate validity', algo: 'Cert-expired', detail: `${info.subject} expired ${c.notAfter.slice(0, 10)}`, cert: info, evidence: `notAfter ${c.notAfter}`, method: 'X.509 parsing', cls: 'confirmed', confidence: 'High', status: isTest ? 'review' : undefined }))
        }
      } else if (label === 'CERTIFICATE REQUEST' || label === 'NEW CERTIFICATE REQUEST') {
        const c = parseCsr(der)
        out.push(finding({ source, location: loc(line), asset: 'Certificate request', algo: keyAlgo(c.key), detail: `${c.subject.CN || 'CSR'} · ${c.key.keyType}${c.key.keySize ? ` ${c.key.keySize}-bit` : ''}${c.key.curve ? ` ${c.key.curve}` : ''}`, keySize: c.key.keySize, curve: c.key.curve, evidence: `-----BEGIN ${label}-----`, method: 'CSR parsing', cls: 'confirmed', confidence: 'High' }))
      } else if (label === 'PUBLIC KEY' || label === 'RSA PUBLIC KEY') {
        const k = label === 'PUBLIC KEY' ? parsePublicKey(der) : parseRsaPublic(der)
        out.push(finding({ source, location: loc(line), asset: 'Public key', algo: keyAlgo(k), detail: `${k.keyType}${k.keySize ? ` ${k.keySize}-bit` : ''}${k.curve ? ` ${k.curve}` : ''}`, keySize: k.keySize, curve: k.curve, evidence: `-----BEGIN ${label}-----`, method: 'Public key parsing', cls: 'confirmed', confidence: 'High' }))
      } else if (label === 'DH PARAMETERS') {
        out.push(finding({ source, location: loc(line), asset: 'DH parameters', algo: 'DH', detail: 'Finite-field Diffie-Hellman parameters', evidence: `-----BEGIN ${label}-----`, method: 'PEM block detection', cls: 'confirmed', confidence: 'High' }))
      }
    } catch {
      out.push(finding({ source, location: loc(line), asset: 'PEM block', algo: 'Library', detail: `${label} (could not be parsed)`, evidence: `-----BEGIN ${label}-----`, method: 'PEM block detection', cls: 'unclassified', confidence: 'Low', status: 'review', fix: 'Check this block by hand; its structure was not recognised.' }))
    }
  }

  // OpenSSH public keys
  SSH_PUB.lastIndex = 0
  while ((m = SSH_PUB.exec(text))) {
    let k = null
    try { k = sshKeyType(m[1], b64ToBytes(m[2])) } catch { /* ignore */ }
    if (!k) continue
    out.push(finding({ source, location: loc(lineAt(text, m.index)), asset: 'SSH public key', algo: keyAlgo(k), detail: `${m[1]}${k.keySize ? ` ${k.keySize}-bit` : ''}`, keySize: k.keySize, curve: k.curve, evidence: `${m[1]} […]`, method: 'SSH key parsing', cls: 'confirmed', confidence: 'High' }))
  }

  // code and configuration patterns
  if (!/\.(pem|crt|cer|der|key|pub|csr)$/i.test(path)) {
    const lines = text.split('\n')
    const seen = new Map()
    let count = 0
    for (let i = 0; i < lines.length && count < 200; i++) {
      const l = lines[i]
      if (l.length > 2000) continue
      for (const p of PATTERNS) {
        if (!p.re.test(l)) continue
        // one finding per algorithm per line, and the first three hits of a pattern per file
        const lk = `line|${p.algo}|${i}`
        if (seen.has(lk)) continue
        seen.set(lk, 1)
        const key = `${p.algo}|${p.detail}`
        const n = (seen.get(key) || 0) + 1
        seen.set(key, n)
        if (n > 3) continue
        count++
        const kind = isConfig && p.kind === 'name' ? 'call' : p.kind
        out.push(finding({ source, location: loc(i + 1), asset: p.algo.startsWith('TLS') || (p.algo === 'Hybrid' && /TLS/.test(p.detail)) ? 'TLS configuration' : 'Algorithm reference', algo: p.algo, detail: p.detail, evidence: redact(l), method: 'Pattern detection', cls: cls(kind), confidence: conf(kind) }))
      }
    }
  }

  // dependencies
  for (const d of depsFrom(path, text)) {
    out.push(finding({ source, location: loc(d.line), asset: 'Library', algo: d.algo, detail: d.name, evidence: d.name, method: 'Dependency analysis', cls: 'dependency', confidence: 'Medium' }))
  }
  return out
}

/* drive a whole file list: files = [{ path, size, read: async () => text }] */
export async function scanFiles(files, { onProgress, source = 'repository', signal } = {}) {
  const findings = []
  let scanned = 0
  let bytes = 0
  const wanted = files.filter((f) => wantFile(f.path, f.size))
  for (const f of wanted) {
    if (signal?.aborted) break
    let text
    try { text = await f.read() } catch { continue }
    if (text == null) continue
    if (text.indexOf('\0') !== -1 && !/-----BEGIN /.test(text)) continue // binary
    bytes += text.length
    findings.push(...scanText(f.path, text, source))
    scanned++
    if (onProgress && scanned % 25 === 0) { onProgress({ scanned, total: wanted.length, found: findings.length }); await new Promise((r) => setTimeout(r, 0)) }
  }
  findings.forEach((f, i) => { f.id = `CM-${String(i + 1).padStart(4, '0')}` })
  onProgress?.({ scanned, total: wanted.length, found: findings.length, done: true })
  return { findings, stats: { files: files.length, scanned, bytes } }
}
