#!/usr/bin/env node
/*
  Kottackal CryptoScan, local scanner. Source code never leaves this machine.

    node tools/cryptoscan/cryptoscan.mjs <folder>            scan a repository or folder
    node tools/cryptoscan/cryptoscan.mjs --tls example.com   inspect a public TLS endpoint
    options: --json report.json   write the full inventory
             --all                list every finding, not only those needing action
*/
import { readdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { scanFiles } from '../../client/src/cryptoscan/scanCode.js'
import { STATUS, summarise, DISCLAIMER } from '../../client/src/cryptoscan/rules.js'
import { buildReport } from '../../client/src/cryptoscan/report.js'

const args = process.argv.slice(2)
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? '' }
const has = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true }
const jsonOut = flag('--json')
const tlsTarget = flag('--tls')
const showAll = has('--all')
const dir = args[0]

if (!tlsTarget && !dir) {
  console.log('usage: cryptoscan <folder> | --tls <host[:port]>  [--json out.json] [--all]')
  process.exit(1)
}

async function walk(root) {
  const out = []
  async function go(d) {
    let entries
    try { entries = await readdir(d, { withFileTypes: true }) } catch { return }
    for (const e of entries) {
      const full = path.join(d, e.name)
      const rel = path.relative(root, full).split(path.sep).join('/')
      if (e.isSymbolicLink()) continue
      if (e.isDirectory()) { if (!/^(node_modules|\.git|dist|build|target|vendor|\.venv|venv|__pycache__)$/.test(e.name)) await go(full); continue }
      if (!e.isFile()) continue
      const s = await stat(full)
      out.push({ path: rel, size: s.size, read: () => readFile(full, 'utf8') })
    }
  }
  await go(root)
  return out
}

const C = { weak: '\x1b[31m', vulnerable: '\x1b[91m', margin: '\x1b[33m', review: '\x1b[36m', resistant: '\x1b[32m', pqc: '\x1b[92m' }
const tty = process.stdout.isTTY
const paint = (st, s) => (tty ? `${C[st]}${s}\x1b[0m` : s)

let report
if (tlsTarget) {
  const { scanEndpoint } = await import('../../client/src/cryptoscan/tlsScan.node.js')
  const { scanWeb } = await import('../../client/src/cryptoscan/webScan.node.js')
  const { scanEstate } = await import('../../client/src/cryptoscan/estateScan.node.js')
  const webP = scanWeb(tlsTarget).catch(() => ({ error: 'web' }))
  const [r, w, e] = await Promise.all([scanEndpoint(tlsTarget), webP, scanEstate(tlsTarget, { web: webP, deadline: Date.now() + 40_000 }).catch(() => ({}))])
  if (!r.error && w.findings) r.findings.push(...w.findings)
  if (!r.error && e.findings) r.findings.push(...e.findings)
  if (r.error) { console.error(`cryptoscan: ${r.error}${r.detail ? ` (${r.detail})` : ''}`); process.exit(2) }
  console.log(`\n${r.target}  ${r.address}  ${r.protocols.join(', ')}  trusted: ${r.trusted ? 'yes' : 'no'}`)
  console.log(`groups: ${r.groups.filter((g) => g.supported).map((g) => g.group).join(', ') || 'none'}`)
  if (e.edge) console.log(`edge: ${e.edge.provider} (${e.edge.evidence}): the results are the CDN's, not the origin's`)
  for (const h of e.own?.checked || []) console.log(`own server: ${h.host}  ${h.result}${h.protocol ? `  ${h.protocol}` : ''}${h.group ? `  ${h.group}` : ''}`)
  for (const h of e.mail?.servers || []) console.log(`mail server: ${h.host}  ${h.result}${h.port ? `  port ${h.port}` : ''}${h.provider ? `  (${h.provider})` : ''}`)
  report = buildReport({ kind: 'tls', target: r.target, findings: r.findings, meta: { address: r.address, protocols: r.protocols, groups: r.groups, suites: r.suites, certificates: r.certificates, estate: { edge: e.edge, own: e.own, mail: e.mail } } })
} else {
  const root = path.resolve(dir)
  const files = await walk(root)
  const { findings, stats } = await scanFiles(files)
  console.log(`\n${root}  ${stats.scanned} of ${stats.files} files scanned`)
  report = buildReport({ kind: 'repository', target: root, findings, meta: stats })
}

const order = (f) => STATUS[f.status].rank
const list = [...report.inventory].sort((a, b) => order(a) - order(b))
for (const f of list) {
  if (!showAll && ['resistant', 'pqc', 'pass'].includes(f.status)) continue
  console.log(`${paint(f.status, STATUS[f.status].short.padEnd(10))} ${f.priority.padEnd(6)} ${f.algorithm.padEnd(28)} ${f.location}  ${f.detail}`)
}
const s = summarise(report.inventory)
console.log(`\n${s.total} findings · ${Object.entries(s.byStatus).filter(([, n]) => n).map(([k, n]) => `${n} ${STATUS[k].label.toLowerCase()}`).join(' · ')}`)
for (const g of report.grades) console.log(`${g.title}: ${g.grade}  (${g.reasons.map((r) => r.text).join('; ')})`)
console.log(DISCLAIMER)
if (jsonOut) { await writeFile(jsonOut, JSON.stringify(report, null, 2)); console.log(`report written to ${jsonOut}`) }
