/*
  Where code comes from, in the browser: a ZIP archive, a chosen folder, or a public GitHub
  repository. Everything is read locally; nothing is uploaded anywhere.
*/
import { wantFile } from './scanCode.js'

const decoder = () => new TextDecoder('utf-8', { fatal: false })

/* ZIP: read the central directory, inflate only the files worth scanning */
export async function filesFromZip(file) {
  const buf = new Uint8Array(await file.arrayBuffer())
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break }
  }
  if (eocd < 0) throw new Error('Not a ZIP archive.')
  let count = dv.getUint16(eocd + 10, true)
  let cdOff = dv.getUint32(eocd + 16, true)
  if (cdOff === 0xffffffff || count === 0xffff) {
    // ZIP64 end-of-central-directory locator sits just before the EOCD
    const loc = eocd - 20
    if (loc >= 0 && dv.getUint32(loc, true) === 0x07064b50) {
      const z = Number(dv.getBigUint64(loc + 8, true))
      count = Number(dv.getBigUint64(z + 32, true))
      cdOff = Number(dv.getBigUint64(z + 48, true))
    }
  }
  const out = []
  let p = cdOff
  for (let n = 0; n < count && p + 46 <= buf.length; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break
    const method = dv.getUint16(p + 10, true)
    const csize = dv.getUint32(p + 20, true)
    const usize = dv.getUint32(p + 24, true)
    const nlen = dv.getUint16(p + 28, true)
    const elen = dv.getUint16(p + 30, true)
    const clen = dv.getUint16(p + 32, true)
    const lho = dv.getUint32(p + 42, true)
    const name = decoder().decode(buf.subarray(p + 46, p + 46 + nlen))
    p += 46 + nlen + elen + clen
    if (name.endsWith('/')) continue
    // archives usually wrap everything in one top folder; keep paths readable without it
    out.push({
      path: name,
      size: usize,
      read: async () => {
        const l = lho
        if (dv.getUint32(l, true) !== 0x04034b50) return null
        const start = l + 30 + dv.getUint16(l + 26, true) + dv.getUint16(l + 28, true)
        const data = buf.subarray(start, start + csize)
        if (method === 0) return decoder().decode(data)
        if (method !== 8 || typeof DecompressionStream === 'undefined') return null
        const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
        return decoder().decode(new Uint8Array(await new Response(stream).arrayBuffer()))
      },
    })
  }
  return stripRoot(out)
}

function stripRoot(files) {
  const first = files[0]?.path.split('/')[0]
  if (first && files.length > 1 && files.every((f) => f.path.startsWith(first + '/'))) {
    for (const f of files) f.path = f.path.slice(first.length + 1)
  }
  return files
}

/* folder picker (<input webkitdirectory>) or dropped files */
export function filesFromList(list) {
  return stripRoot(Array.from(list).map((f) => ({
    path: f.webkitRelativePath || f.relativePath || f.name,
    size: f.size,
    read: () => f.text(),
  })))
}

/* public GitHub repository: one tree listing, then raw file reads */
export function parseRepo(input) {
  const s = String(input || '').trim().replace(/\.git$/, '').replace(/\/+$/, '')
  let m = s.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})(?:\/tree\/([^?#]+))?/)
  if (!m) m = s.match(/^([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})$/)
  if (!m) return null
  return { owner: m[1], repo: m[2], ref: m[3] ? decodeURIComponent(m[3]) : null }
}

export const GITHUB_LIMIT = 1500

export async function filesFromGitHub(input, { signal } = {}) {
  const r = parseRepo(input)
  if (!r) throw new Error('Enter a GitHub repository as owner/name or its URL.')
  const api = `https://api.github.com/repos/${r.owner}/${r.repo}`
  const get = async (url) => {
    const res = await fetch(url, { signal, headers: { Accept: 'application/vnd.github+json' } })
    if (res.status === 404) throw new Error('Repository not found, or it is private. Only public repositories can be fetched; for private code use a ZIP or folder.')
    if (res.status === 403 || res.status === 429) throw new Error('GitHub’s rate limit for anonymous requests was reached. Try again later, or download the repository as a ZIP and scan that.')
    if (!res.ok) throw new Error(`GitHub answered ${res.status}.`)
    return res.json()
  }
  const meta = await get(api)
  const ref = r.ref || meta.default_branch
  const tree = await get(`${api}/git/trees/${encodeURIComponent(ref)}?recursive=1`)
  const sha = tree.sha
  const blobs = (tree.tree || []).filter((n) => n.type === 'blob' && wantFile(n.path, n.size))
  const capped = blobs.slice(0, GITHUB_LIMIT)
  const files = capped.map((n) => ({
    path: n.path,
    size: n.size,
    read: async () => {
      const res = await fetch(`https://raw.githubusercontent.com/${r.owner}/${r.repo}/${sha}/${n.path.split('/').map(encodeURIComponent).join('/')}`, { signal })
      return res.ok ? res.text() : null
    },
  }))
  // fetch ahead in parallel while the scanner reads in order
  const ahead = 12
  const cache = new Map()
  const raw = files.map((f) => f.read)
  const prime = (i) => { if (i < files.length && !cache.has(i)) cache.set(i, raw[i]().catch(() => null)) }
  files.forEach((f, i) => { f.read = () => { for (let k = i; k < i + ahead; k++) prime(k); const v = cache.get(i); cache.delete(i); return v } })
  return { files, repo: `${r.owner}/${r.repo}`, ref, commit: sha, truncated: tree.truncated || blobs.length > capped.length, skipped: blobs.length - capped.length }
}
