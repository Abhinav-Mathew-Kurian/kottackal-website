/*
  CryptoScan post-quantum readiness grade, A+ to F, with the reasons behind it.
  Endpoint grades reward post-quantum key exchange and penalise legacy protocols and suites;
  without post-quantum key exchange an endpoint cannot score above B.
  Repository grades weigh confirmed weak and quantum-vulnerable use, and credit post-quantum use.
*/

const band = (score) => (score >= 100 ? 'A+' : score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 45 ? 'D' : 'F')
const CAP_ORDER = ['A+', 'A', 'B', 'C', 'D', 'F']
const capAt = (g, cap) => (CAP_ORDER.indexOf(g) < CAP_ORDER.indexOf(cap) ? cap : g)

export const GRADE_COLOR = { 'A+': '#1f6b45', A: '#2e7d4f', B: '#7a9a2e', C: '#d48a00', D: '#d4500b', F: '#b80000' }

export function gradeTls(findings) {
  // only the scanned endpoint itself: own servers and mail servers are reported, not graded here
  findings = findings.filter((f) => f.source !== 'estate')
  const has = (pred) => findings.some(pred)
  const reasons = []
  let score = 100
  let cap = null
  const take = (pts, text) => { score -= pts; reasons.push({ text, points: -pts }) }

  const pq = has((f) => f.asset === 'Key exchange' && f.status === 'pqc')
  const tls13 = has((f) => f.algo === 'TLS-1.3')
  if (pq) reasons.push({ text: 'Post-quantum hybrid key exchange (ML-KEM) supported', points: 0 })
  else { take(30, 'No post-quantum key exchange'); cap = 'B' }
  if (!tls13) take(15, 'TLS 1.3 not offered')
  if (has((f) => f.asset === 'Protocol version' && f.algo === 'TLS-old')) take(20, 'TLS 1.0 or 1.1 still accepted')
  if (has((f) => f.asset === 'Cipher suite' && ['3DES', 'RC4'].includes(f.algo))) take(25, '3DES or RC4 cipher suites accepted')
  if (has((f) => f.asset === 'Cipher suite' && f.algo === 'RSA-kex')) take(8, 'Static-RSA suites without forward secrecy accepted')
  if (has((f) => f.asset === 'Cipher suite' && f.algo === 'CBC')) take(2, 'CBC-mode suites accepted')
  if (has((f) => /certificate$/i.test(f.asset) && f.algo === 'RSA-weak')) take(30, 'Certificate key under 2048 bits')
  if (has((f) => /signature$/i.test(f.asset) && ['MD5', 'SHA-1'].includes(f.algo))) take(30, 'Certificate signed with SHA-1 or MD5')
  if (has((f) => f.algo === 'Cert-expiring')) take(5, 'Certificate expires within 30 days')
  if (has((f) => f.algo === 'Cert-expired' || f.algo === 'Cert-untrusted')) { reasons.push({ text: 'Certificate expired or not publicly trusted', points: 0 }); cap = 'F' }

  let grade = band(Math.max(0, score))
  if (cap) grade = capAt(grade, cap)
  return { grade, score: Math.max(0, score), reasons }
}

export function gradeRepo(findings) {
  const reasons = []
  let score = 100
  let cap = null
  const conf = findings.filter((f) => f.classification === 'confirmed')
  const count = (pred) => conf.filter(pred).length
  const take = (pts, text) => { if (pts > 0) { score -= pts; reasons.push({ text, points: -pts }) } }

  const keys = count((f) => f.algo === 'Private-key')
  if (keys) { reasons.push({ text: `${keys} private key${keys > 1 ? 's' : ''} committed to source`, points: 0 }); cap = 'D' }
  const weak = count((f) => f.status === 'weak' && f.algo !== 'Private-key')
  take(Math.min(40, weak * 10), `${weak} confirmed use${weak === 1 ? '' : 's'} of weak cryptography`)
  const kex = count((f) => f.status === 'vulnerable' && ['ECDH', 'X25519', 'DH', 'RSA'].includes(f.algo))
  take(Math.min(30, kex * 5), `${kex} quantum-vulnerable key exchange or encryption use${kex === 1 ? '' : 's'}`)
  const sig = count((f) => f.status === 'vulnerable' && !['ECDH', 'X25519', 'DH', 'RSA'].includes(f.algo))
  take(Math.min(15, sig * 3), `${sig} quantum-vulnerable signature or key use${sig === 1 ? '' : 's'}`)
  const pqc = count((f) => f.status === 'pqc')
  const vulnerable = findings.some((f) => f.status === 'vulnerable')
  if (pqc) { score = Math.min(100, score + 10); reasons.push({ text: 'Post-quantum algorithms in use', points: 10 }) }
  else if (vulnerable) { reasons.push({ text: 'No post-quantum algorithms found', points: 0 }); cap = cap || 'B' }
  if (!findings.length) reasons.push({ text: 'No cryptography detected', points: 0 })

  let grade = band(Math.max(0, score))
  if (cap) grade = capAt(grade, cap)
  return { grade, score: Math.max(0, score), reasons }
}

/* web security grade from the passive checks: headers, cookies, redirects, DNS, libraries */
export function gradeWeb(findings) {
  const web = findings.filter((f) => f.source === 'web')
  const reasons = []
  let score = 100
  const weak = web.filter((f) => f.status === 'weak')
  const review = web.filter((f) => f.status === 'review' && f.asset !== 'Home page' && f.algorithm !== 'Shared platform domain')
  for (const f of weak.slice(0, 4)) { score -= 15; reasons.push({ text: f.algorithm, points: -15 }) }
  if (weak.length > 4) { reasons.push({ text: `${weak.length - 4} more serious issues`, points: 0 }) }
  const rv = Math.min(24, review.length * 3)
  if (rv) { score -= rv; reasons.push({ text: `${review.length} item${review.length > 1 ? 's' : ''} to review (${review.slice(0, 3).map((f) => f.algorithm.replace(/ missing$/, '')).join(', ')}${review.length > 3 ? ', …' : ''})`, points: -rv }) }
  const passed = web.filter((f) => f.status === 'pass').length
  if (passed) reasons.unshift({ text: `${passed} check${passed > 1 ? 's' : ''} passed`, points: 0 })
  if (web.some((f) => f.asset === 'Home page')) reasons.push({ text: 'Page checks skipped: the site blocked automated reads', points: 0 })
  return { grade: band(Math.max(0, score)), score: Math.max(0, score), reasons }
}

export const gradeFor = (kind, findings) => (kind === 'tls' ? gradeTls(findings) : gradeRepo(findings))

/* every grade that applies to a result, for display */
export function gradesFor(kind, findings) {
  if (kind !== 'tls') return [{ title: 'Post-quantum readiness of this code', ...gradeRepo(findings) }]
  const out = [{ title: 'Post-quantum readiness of this endpoint', ...gradeTls(findings) }]
  if (findings.some((f) => f.source === 'web')) out.push({ title: 'Web security', ...gradeWeb(findings) })
  return out
}

/* the embeddable badge, as SVG text */
export function badgeSvg(grade, label = 'PQ readiness') {
  const color = GRADE_COLOR[grade] || '#7a7a7a'
  const left = 'CryptoScan'
  const right = `${label} ${grade}`
  const lw = 74
  const rw = Math.round(right.length * 6.6) + 16
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${lw + rw}" height="22" role="img" aria-label="${esc(left)}: ${esc(right)}"><title>${esc(left)}: ${esc(right)}</title><rect width="${lw}" height="22" fill="#1c1c1c"/><rect x="${lw}" width="${rw}" height="22" fill="${color}"/><g fill="#fff" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><text x="${lw / 2}" y="15" text-anchor="middle">${esc(left)}</text><text x="${lw + rw / 2}" y="15" text-anchor="middle" font-weight="bold">${esc(right)}</text></g></svg>`
}
