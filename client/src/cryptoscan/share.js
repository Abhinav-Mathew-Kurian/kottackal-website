/*
  Shareable CryptoScan reports. The report itself travels inside the link's #fragment,
  compressed; browsers never send the fragment to a server, so nothing is stored by us.
  Each link carries an expiry 30 days after the scan.
*/
import { ALGORITHMS, STATUS, summarise } from './rules.js'
import { gradesFor } from './grade.js'

export const SHARE_DAYS = 30
const MAX_CHARS = 60_000
const FIELDS = ['id', 'source', 'location', 'asset', 'algo', 'detail', 'keySize', 'curve', 'evidence', 'method', 'classification', 'confidence', 'status', 'priority']

const b64url = (bytes) => {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const unb64url = (s) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())

function pack(f) {
  const row = FIELDS.map((k) => f[k] ?? null)
  const def = ALGORITHMS[f.algo]
  const extra = {}
  if (!def || f.recommendation !== def.fix) extra.r = f.recommendation
  if (!def || f.algorithm !== def.name) extra.a = f.algorithm
  if (!def || f.role !== def.role) extra.o = f.role
  if (f.certificate) extra.c = f.certificate
  row.push(Object.keys(extra).length ? extra : 0)
  return row
}

function unpack(row) {
  const f = Object.fromEntries(FIELDS.map((k, i) => [k, row[i]]))
  const extra = row[FIELDS.length] || {}
  const def = ALGORITHMS[f.algo] || ALGORITHMS.Library
  f.algorithm = extra.a || def.name
  f.role = extra.o || def.role
  f.recommendation = extra.r || def.fix
  f.certificate = extra.c || null
  if (!STATUS[f.status]) f.status = 'review'
  return f
}

const PRIO = { High: 0, Medium: 1, Low: 2, None: 3 }

export async function encodeReport(result) {
  const all = result.findings
  const full = { summary: summarise(all), grades: gradesFor(result.kind, all), total: all.length }
  const base = { v: 1, k: result.kind, t: result.target, n: result.note, at: result.at, exp: result.at + SHARE_DAYS * 86_400_000, m: result.meta, ...full }
  const ordered = [...all].sort((a, b) => PRIO[a.priority] - PRIO[b.priority] || STATUS[a.status].rank - STATUS[b.status].rank)
  // shrink until it fits a link: first drop quantum-safe items' evidence, then trim to the highest priorities
  let list = ordered
  for (let attempt = 0; attempt < 8; attempt++) {
    const json = JSON.stringify({ ...base, f: list.map(pack), shown: list.length })
    const z = b64url(await pipe(new TextEncoder().encode(json), new CompressionStream('deflate-raw')))
    if (z.length <= MAX_CHARS) return { hash: z, shown: list.length, total: all.length }
    if (attempt === 0) list = list.map((f) => (['resistant', 'pqc'].includes(f.status) || f.classification === 'dependency' ? { ...f, evidence: '' } : f))
    else list = list.slice(0, Math.floor(list.length * 0.6))
  }
  throw new Error('This report is too large to share as a link. Download the JSON instead.')
}

export async function decodeReport(hash) {
  const json = new TextDecoder().decode(await pipe(unb64url(hash), new DecompressionStream('deflate-raw')))
  const p = JSON.parse(json)
  if (p.v !== 1 || !Array.isArray(p.f)) throw new Error('This link is not a CryptoScan report.')
  return {
    kind: p.k, target: p.t, note: p.n, at: p.at, exp: p.exp, meta: p.m || {},
    findings: p.f.map(unpack), summary: p.summary, grades: p.grades || (p.grade ? [{ title: 'Post-quantum readiness', ...p.grade }] : null), total: p.total, shown: p.shown,
    expired: Date.now() > p.exp,
  }
}
