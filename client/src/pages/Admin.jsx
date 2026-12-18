import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

/* /admin: contact-form messages. Not linked anywhere on the site and kept out of search. */

const PW_KEY = 'kottackal-admin'
const fmt = (iso) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export default function Admin() {
  const [pw, setPw] = useState(() => sessionStorage.getItem(PW_KEY) || '')
  const [draft, setDraft] = useState('')
  const [state, setState] = useState(pw ? 'loading' : 'locked') // locked | loading | ready | error
  const [error, setError] = useState('')
  const [messages, setMessages] = useState([])
  const [filter, setFilter] = useState('all') // all | unread
  const [open, setOpen] = useState(null)

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const title = document.title
    document.title = 'Admin · Kottackal'
    return () => { meta.remove(); document.title = title }
  }, [])

  const call = useCallback(async (password, init = {}) => {
    const r = await fetch('/api/admin', {
      ...init,
      headers: { Authorization: `Bearer ${password}`, ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
    })
    const data = await r.json().catch(() => ({}))
    if (!r.ok) {
      const why = {
        401: 'That password is not right.',
        429: 'Too many wrong tries. Wait fifteen minutes and try again.',
        503: 'The admin panel is not set up on the server yet (password or message store missing).',
      }[r.status] || 'Something went wrong talking to the server.'
      throw Object.assign(new Error(why), { status: r.status })
    }
    return data
  }, [])

  const load = useCallback(async (password) => {
    setState('loading')
    try {
      const data = await call(password)
      setMessages(data.messages || [])
      sessionStorage.setItem(PW_KEY, password)
      setPw(password)
      setState('ready')
    } catch (e) {
      if (e.status === 401) { sessionStorage.removeItem(PW_KEY); setPw('') }
      setError(e.message)
      setState(e.status === 401 || e.status === 429 ? 'locked' : 'error')
    }
  }, [call])

  useEffect(() => { if (pw) load(pw) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function act(id, action) {
    const before = messages
    setMessages((ms) => (action === 'delete' ? ms.filter((m) => m.id !== id) : ms.map((m) => (m.id === id ? { ...m, read: action === 'read' } : m))))
    try {
      await call(pw, { method: 'POST', body: JSON.stringify({ id, action }) })
    } catch (e) {
      setMessages(before)
      setError(e.message)
    }
  }

  function toggle(m) {
    setOpen((o) => (o === m.id ? null : m.id))
    if (!m.read) act(m.id, 'read')
  }

  const unread = messages.filter((m) => !m.read).length
  const shown = useMemo(() => (filter === 'unread' ? messages.filter((m) => !m.read) : messages), [messages, filter])

  if (state === 'locked' || (state === 'loading' && !pw)) {
    return (
      <div className="adm adm-lock">
        <form
          className="adm-login"
          onSubmit={(e) => { e.preventDefault(); if (draft) { setError(''); load(draft) } }}
        >
          <p className="eyebrow">KOTTACKAL</p>
          <h1>Admin</h1>
          <label htmlFor="adm-pw">Password</label>
          <input id="adm-pw" type="password" autoComplete="current-password" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} />
          {error && <p className="adm-err" role="alert">{error}</p>}
          <button className="primary" type="submit">Open</button>
          <Link className="adm-back" to="/">Back to the website</Link>
        </form>
      </div>
    )
  }

  return (
    <div className="adm">
      <header className="adm-top">
        <div>
          <p className="eyebrow">KOTTACKAL ADMIN</p>
          <h1>Messages</h1>
          <p className="adm-sub">{messages.length} in total · {unread} unread</p>
        </div>
        <div className="adm-actions">
          <button className="secondary" onClick={() => load(pw)} disabled={state === 'loading'}>{state === 'loading' ? 'Loading…' : 'Refresh'}</button>
          <button className="secondary" onClick={() => { sessionStorage.removeItem(PW_KEY); setPw(''); setDraft(''); setMessages([]); setState('locked') }}>Lock</button>
        </div>
      </header>

      {error && state !== 'locked' && <p className="adm-err" role="alert">{error}</p>}

      <div className="adm-tabs" role="tablist" aria-label="Filter">
        {['all', 'unread'].map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
            {f === 'all' ? `All (${messages.length})` : `Unread (${unread})`}
          </button>
        ))}
      </div>

      {state === 'ready' && shown.length === 0 && (
        <p className="adm-empty">{filter === 'unread' ? 'Nothing unread. You are all caught up.' : 'No messages yet. New contact-form messages show up here.'}</p>
      )}

      <ul className="adm-list">
        {shown.map((m) => (
          <li key={m.id} className={`adm-item${m.read ? '' : ' unread'}${open === m.id ? ' open' : ''}`}>
            <button className="adm-row" onClick={() => toggle(m)} aria-expanded={open === m.id}>
              <span className="adm-dot" aria-label={m.read ? 'Read' : 'Unread'} />
              <span className="adm-who"><b>{m.name}</b><small>{m.company || m.email}</small></span>
              <span className="adm-topic">{m.topic}</span>
              <span className="adm-preview">{m.message}</span>
              <time dateTime={m.at}>{fmt(m.at)}</time>
            </button>
            {open === m.id && (
              <div className="adm-body">
                <dl>
                  <div><dt>Name</dt><dd>{m.name}</dd></div>
                  <div><dt>Email</dt><dd><a href={`mailto:${m.email}`}>{m.email}</a></dd></div>
                  <div><dt>Organisation</dt><dd>{m.company || '—'}</dd></div>
                  <div><dt>Topic</dt><dd>{m.topic}</dd></div>
                  <div><dt>Received</dt><dd>{fmt(m.at)}</dd></div>
                </dl>
                <p className="adm-msg">{m.message}</p>
                <div className="adm-actions">
                  <a className="primary" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: your message to Kottackal (${m.topic})`)}`}>Reply by email</a>
                  <button className="secondary" onClick={() => act(m.id, m.read ? 'unread' : 'read')}>Mark as {m.read ? 'unread' : 'read'}</button>
                  <button
                    className="secondary adm-del"
                    onClick={() => { if (window.confirm(`Delete the message from ${m.name}? This cannot be undone.`)) act(m.id, 'delete') }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
