/*
  Where contact-form messages are kept, for the admin panel (/admin).
  The leading underscore keeps Vercel from serving this file as a function.

  Production: a Redis database over its HTTPS REST API (Upstash, from the Vercel Marketplace).
  Vercel adds these when the database is connected to the project:
    KV_REST_API_URL / KV_REST_API_TOKEN   (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)
  Local development without those: a JSON file at server/data/messages.json (git-ignored).

  Messages live in one hash, KEY, field = message id, value = the message as JSON.
*/

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const KEY = 'contact:messages'
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const LOCAL = !URL_ && process.env.NODE_ENV !== 'production' && !process.env.VERCEL

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../server/data/messages.json')

export const storeReady = () => Boolean((URL_ && TOKEN) || LOCAL)

async function redis(cmd) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 8000)
  try {
    const r = await fetch(URL_, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(cmd),
      signal: ctrl.signal,
    })
    if (!r.ok) throw new Error(`store ${r.status}`)
    const data = await r.json()
    if (data.error) throw new Error('store error')
    return data.result
  } finally {
    clearTimeout(timer)
  }
}

async function readLocal() {
  try { return JSON.parse(await readFile(FILE, 'utf8')) } catch { return {} }
}
async function writeLocal(all) {
  await mkdir(path.dirname(FILE), { recursive: true })
  await writeFile(FILE, JSON.stringify(all, null, 2))
}

export async function putMessage(m) {
  if (LOCAL) {
    const all = await readLocal()
    all[m.id] = m
    return writeLocal(all)
  }
  await redis(['HSET', KEY, m.id, JSON.stringify(m)])
}

export async function getMessage(id) {
  if (LOCAL) return (await readLocal())[id] || null
  const raw = await redis(['HGET', KEY, id])
  return raw ? JSON.parse(raw) : null
}

export async function listMessages() {
  let list
  if (LOCAL) list = Object.values(await readLocal())
  else {
    const flat = (await redis(['HGETALL', KEY])) || []
    list = []
    for (let i = 1; i < flat.length; i += 2) {
      try { list.push(JSON.parse(flat[i])) } catch { /* skip a damaged entry */ }
    }
  }
  return list.sort((a, b) => b.at.localeCompare(a.at))
}

export async function deleteMessage(id) {
  if (LOCAL) {
    const all = await readLocal()
    delete all[id]
    return writeLocal(all)
  }
  await redis(['HDEL', KEY, id])
}
