import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { STATUS, CLASS, summarise, DISCLAIMER, resetIds } from '../cryptoscan/rules.js'
import { scanFiles } from '../cryptoscan/scanCode.js'
import { filesFromZip, filesFromList, filesFromGitHub, GITHUB_LIMIT } from '../cryptoscan/sources.js'
import { buildReport, downloadJson, printPdf } from '../cryptoscan/report.js'
import { gradesFor, GRADE_COLOR } from '../cryptoscan/grade.js'
import { encodeReport, decodeReport, SHARE_DAYS } from '../cryptoscan/share.js'

const ORDER = Object.keys(STATUS)
const PRIO = { High: 0, Medium: 1, Low: 2, None: 3 }

function Summary({ findings, summary }) {
  const s = summary || summarise(findings)
  const total = s.total || 1
  const action = s.byStatus.weak + s.byStatus.vulnerable
  return (
    <div className="cmx-summary">
      <div className="cmx-head-figs">
        <p><b>{s.total}</b> findings</p>
        <p><b className="cmx-red">{action}</b> need migration or fixing</p>
        <p><b>{s.byPriority.High}</b> high priority</p>
      </div>
      <div className="cmx-bar" role="img" aria-label={ORDER.map((k) => `${s.byStatus[k]} ${STATUS[k].label}`).join(', ')}>
        {ORDER.map((k) => s.byStatus[k] ? <i key={k} className={`st-${k}`} style={{ flexGrow: s.byStatus[k] / total }} /> : null)}
      </div>
      <ul className="cmx-legend">
        {ORDER.map((k) => (
          <li key={k} className={`st-${k}`}><span />{STATUS[k].label} <b>{s.byStatus[k]}</b></li>
        ))}
      </ul>
    </div>
  )
}

function GradePanel({ grade }) {
  return (
    <div className="cmx-grade" style={{ '--g': GRADE_COLOR[grade.grade] }}>
      <div className="cmx-grade-letter" aria-label={`Grade ${grade.grade}`}>{grade.grade}</div>
      <div>
        <p className="cmx-grade-title">{grade.title}</p>
        <ul>
          {grade.reasons.map((r) => (
            <li key={r.text} className={r.points < 0 ? 'minus' : r.points > 0 ? 'plus' : ''}>{r.text}{r.points ? <b>{r.points > 0 ? `+${r.points}` : r.points}</b> : null}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function BadgePanel({ host }) {
  const [copied, setCopied] = useState(false)
  const origin = window.location.origin
  const src = `${origin}/api/cryptoscan-badge?host=${encodeURIComponent(host)}`
  const html = `<a href="${origin}/cryptoscan?scan=${encodeURIComponent(host)}"><img src="${src}" alt="CryptoScan post-quantum readiness grade for ${host}" height="22"></a>`
  const copy = async () => { try { await navigator.clipboard.writeText(html); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ } }
  return (
    <div className="cmx-badge-panel">
      <div>
        <p className="cmx-grade-title">Show your grade</p>
        <p className="cmx-small">A live badge for your own site. It re-checks the endpoint daily, so it always shows the current grade.</p>
      </div>
      <img src={src} alt={`CryptoScan grade badge for ${host}`} height="22" />
      <div className="cmx-code-row">
        <code>{html}</code>
        <button type="button" className="secondary" onClick={copy}>{copied ? 'Copied' : 'Copy HTML'}</button>
      </div>
    </div>
  )
}

function TlsOverview({ meta }) {
  const pq = meta.groups?.filter((g) => g.supported && /MLKEM/.test(g.group)) || []
  const leaf = meta.certificates?.[0]
  const edge = meta.estate?.edge
  return (
    <dl className="cmx-overview">
      <div><dt>Post-quantum key exchange</dt><dd className={pq.length ? 'ok' : 'bad'}>{pq.length ? `Yes · ${pq.map((g) => g.group).join(', ')}` : 'No'}{edge && <small>{pq.length ? `Provided by ${edge.provider} at the edge` : `Check ${edge.provider}'s post-quantum setting`}</small>}</dd></div>
      {meta.estate && <div><dt>Served through</dt><dd>{edge ? edge.provider : 'Direct'}<small>{edge ? `Detected from ${edge.evidence}` : 'No CDN or hosting platform detected'}</small></dd></div>}
      <div><dt>Protocols accepted</dt><dd className={meta.protocols?.some((p) => /1\.[01]/.test(p)) ? 'bad' : ''}>{meta.protocols?.join(', ') || '—'}</dd></div>
      <div><dt>Server certificate</dt><dd>{leaf ? `${leaf.key || '—'} · ${leaf.signature || ''}` : '—'}{meta.estate && leaf ? <small>Expires {new Date(leaf.notAfter).toISOString().slice(0, 10)}</small> : null}</dd></div>
      {!meta.estate && <div><dt>Expires</dt><dd>{leaf ? new Date(leaf.notAfter).toISOString().slice(0, 10) : '—'}</dd></div>}
      <div><dt>Publicly trusted</dt><dd className={meta.trusted ? '' : 'bad'}>{meta.trusted ? 'Yes' : 'No'}</dd></div>
      <div><dt>Cipher suites accepted</dt><dd>{meta.suites?.length ?? '—'}</dd></div>
      {meta.web?.subdomains?.length ? <div className="cmx-subs"><dt>Hostnames in public certificate logs ({meta.web.subdomains.length})</dt><dd>{meta.web.subdomains.slice(0, 60).join(' · ')}{meta.web.subdomains.length > 60 ? ' · …' : ''}</dd></div> : null}
    </dl>
  )
}

const tlsLabel = (p) => (p ? p.replace(/^TLSv/, 'TLS ') : '')
const HOST_STATE = {
  pq: ['ok', 'Post-quantum'],
  classical: ['bad', 'Classical only'],
  'no-tls': ['', 'No TLS on 443'],
  'no-answer': ['', 'No answer on 443'],
  unreachable: ['', 'Not reachable from the scanner'],
  unresolved: ['', 'Does not resolve'],
  'not-checked': ['', 'Not checked (time limit)'],
  unknown: ['', 'Not checked'],
}

function HostLine({ h, mail }) {
  const [cls, label] = mail && h.result === 'no-tls' ? ['bad', 'No STARTTLS'] : HOST_STATE[h.result] || ['', h.result]
  const how = h.result === 'pq' || h.result === 'classical' ? [tlsLabel(h.protocol), h.result === 'classical' ? h.group : null, mail && h.port && h.port !== 25 ? `port ${h.port}` : null].filter(Boolean).join(' · ') : ''
  return (
    <li>
      <code>{h.host}</code>
      <span className={`cmx-hs ${cls}`}>{label}</span>
      {(how || h.provider) && <small>{[how, h.provider].filter(Boolean).join(' · ')}</small>}
    </li>
  )
}

/* what sits behind the CDN: the domain's own servers and its mail servers */
function EstateOverview({ meta }) {
  const e = meta.estate
  if (!e || (!e.edge && !e.own && !e.mail)) return null
  const own = e.own?.checked || []
  const ownPq = own.filter((h) => h.result === 'pq').length
  const ownTested = own.filter((h) => h.result === 'pq' || h.result === 'classical').length
  const edgeHosts = e.own?.onEdge || []
  const byProvider = Object.entries(edgeHosts.reduce((m, h) => ({ ...m, [h.provider]: (m[h.provider] || 0) + 1 }), {}))
  const mail = e.mail?.servers || []
  return (
    <section className="cmx-estate" aria-labelledby="cmx-estate-h">
      <h3 id="cmx-estate-h">{e.edge ? 'Beyond the edge' : 'Other servers on this domain'}</h3>
      <p className="cmx-small">
        {e.edge
          ? `This site is served through ${e.edge.provider}, so the results above are ${e.edge.provider}'s settings. The link from ${e.edge.provider} to the company's own server cannot be seen from outside. These are the company's own servers we could check.`
          : 'No CDN was detected in front of this site, so the results above are the company\'s own server. These are its other servers.'}
      </p>
      <div className="cmx-estate-grid">
        <div>
          <h4>Own servers{ownTested ? <span> · {ownPq} of {ownTested} post-quantum</span> : null}</h4>
          {own.length ? <ul>{own.map((h) => <HostLine key={h.host} h={h} />)}</ul>
            : <p className="cmx-small">{e.own ? 'Every hostname in the certificate logs is behind a CDN or hosting platform.' : 'No hostnames found in public certificate logs.'}</p>}
          {byProvider.length ? <p className="cmx-small">Also found behind a CDN or platform, not checked: {byProvider.map(([p, n]) => `${n} on ${p}`).join(', ')}.</p> : null}
        </div>
        <div>
          <h4>Mail servers{e.mail?.total ? <span> · {e.mail.total} in DNS</span> : null}</h4>
          {mail.length ? <ul>{mail.map((h) => <HostLine key={h.host} h={h} mail />)}</ul>
            : <p className="cmx-small">{e.mail ? 'This domain publishes no mail servers.' : 'Not checked.'}</p>}
          {mail.some((h) => h.result === 'unreachable') ? <p className="cmx-small">Mail ports are often blocked between cloud networks; a server marked unreachable was not tested, not failed.</p> : null}
        </div>
      </div>
    </section>
  )
}

function Row({ f, open, onToggle }) {
  return (
    <>
      <tr className={`cmx-row${open ? ' open' : ''}`} onClick={onToggle} tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onToggle())} aria-expanded={open}>
        <td><span className={`cmx-prio p-${f.priority}`}>{f.priority}</span></td>
        <td><span className={`cmx-st st-${f.status}`}><span />{STATUS[f.status].short}</span></td>
        <td><b>{f.algorithm}</b><small>{f.detail}</small></td>
        <td>{f.asset}</td>
        <td className="cmx-loc">{f.location}</td>
        <td>{CLASS[f.classification]}<small>{f.confidence} confidence</small></td>
      </tr>
      {open && (
        <tr className="cmx-detail">
          <td colSpan={6}>
            <div>
              <p className="cmx-rec"><b>Recommendation.</b> {f.recommendation}</p>
              <dl>
                <div><dt>Asset ID</dt><dd>{f.id}</dd></div>
                <div><dt>Role</dt><dd>{f.role}</dd></div>
                {f.keySize ? <div><dt>Key size</dt><dd>{f.keySize} bits</dd></div> : null}
                {f.curve ? <div><dt>Curve</dt><dd>{f.curve}</dd></div> : null}
                {f.certificate ? <div><dt>Certificate</dt><dd>{f.certificate.subject} · issued by {f.certificate.issuer} · valid to {String(f.certificate.notAfter).slice(0, 10)}{f.certificate.signature ? ` · ${f.certificate.signature}` : ''}</dd></div> : null}
                <div><dt>Detection</dt><dd>{f.method}</dd></div>
                <div><dt>Evidence</dt><dd><code>{f.evidence}</code></dd></div>
                <div><dt>Quantum status</dt><dd>{STATUS[f.status].note}</dd></div>
              </dl>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function Results({ result, onReset, shared }) {
  const [status, setStatus] = useState('action')
  const [cls, setCls] = useState('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const { findings } = result

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return findings
      .filter((f) => status === 'all' || (status === 'action' ? ['weak', 'vulnerable', 'margin', 'review'].includes(f.status) : f.status === status))
      .filter((f) => cls === 'all' || f.classification === cls)
      .filter((f) => !needle || `${f.algorithm} ${f.detail} ${f.location} ${f.asset}`.toLowerCase().includes(needle))
      .sort((a, b) => PRIO[a.priority] - PRIO[b.priority] || STATUS[a.status].rank - STATUS[b.status].rank || a.location.localeCompare(b.location))
  }, [findings, status, cls, q])

  const grades = useMemo(() => result.grades || gradesFor(result.kind, findings), [result, findings])
  const [share, setShare] = useState('')
  const makeLink = async () => {
    setShare('Preparing link…')
    try {
      const { hash, shown, total } = await encodeReport(result)
      const url = `${window.location.origin}/cryptoscan/r#${hash}`
      await navigator.clipboard.writeText(url).catch(() => {})
      setShare(shown < total ? `Link copied. It holds the ${shown} highest-priority of ${total} findings and expires in ${SHARE_DAYS} days.` : `Link copied. It expires in ${SHARE_DAYS} days.`)
      setShareUrl(url)
    } catch (e) { setShare(e.message) }
  }
  const [shareUrl, setShareUrl] = useState('')
  const report = () => buildReport({ kind: result.kind, target: result.target, findings, meta: result.meta })
  const sorted = [...findings].sort((a, b) => PRIO[a.priority] - PRIO[b.priority] || STATUS[a.status].rank - STATUS[b.status].rank)

  return (
    <section className="cmx-results" aria-live="polite">
      <div className="cmx-results-head">
        <div>
          <p className="eyebrow">{result.kind === 'tls' ? 'ENDPOINT REPORT' : 'REPOSITORY REPORT'}</p>
          <h2>{result.target}</h2>
          <p className="cmx-meta">{result.note}</p>
        </div>
        <div className="cmx-actions">
          {!shared && <button type="button" className="secondary" onClick={makeLink}>Share link</button>}
          <button type="button" className="secondary" onClick={() => downloadJson(report())}>Download JSON</button>
          <button type="button" className="secondary" onClick={printPdf}>Save as PDF</button>
          {shared ? <Link className="primary" to="/cryptoscan">Run your own scan</Link> : <button type="button" className="primary" onClick={onReset}>New scan</button>}
        </div>
      </div>

      {share && (
        <p className="cmx-share" role="status">{share}{shareUrl && <> <input readOnly value={shareUrl} onFocus={(e) => e.target.select()} aria-label="Share link" /></>}<span className="cmx-small"> The report lives inside the link itself; nothing is stored on our servers.</span></p>
      )}
      {shared && (
        <p className="cmx-share">Shared report · scanned {new Date(result.at).toUTCString()} · link expires {new Date(result.exp).toISOString().slice(0, 10)}{result.shown < result.total ? ` · showing the ${result.shown} highest-priority of ${result.total} findings` : ''}</p>
      )}
      <div className="cmx-grades">{grades.map((g) => <GradePanel key={g.title} grade={g} />)}</div>
      <Summary findings={findings} summary={result.summary} />
      {result.kind === 'tls' && <TlsOverview meta={result.meta} />}
      {result.kind === 'tls' && <EstateOverview meta={result.meta} />}
      {result.kind === 'tls' && result.meta?.host !== undefined && <BadgePanel host={result.meta.host} />}

      {findings.length === 0 ? (
        <p className="cmx-empty">No cryptographic assets were detected. That can mean the code delegates all cryptography to its platform, or that the files scanned did not include it.</p>
      ) : (
        <>
          <div className="cmx-filters">
            <div className="cmx-seg" role="group" aria-label="Filter by status">
              {[['action', 'Needs attention'], ['all', 'All'], ...ORDER.map((k) => [k, STATUS[k].label])].map(([k, label]) => (
                <button key={k} type="button" aria-pressed={status === k} onClick={() => { setStatus(k); setOpen(null) }}>{label}</button>
              ))}
            </div>
            <div className="cmx-filter-row">
              <select value={cls} onChange={(e) => setCls(e.target.value)} aria-label="Filter by classification">
                <option value="all">Every classification</option>
                {Object.entries(CLASS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input type="search" placeholder="Search algorithm, file, host…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search findings" />
            </div>
          </div>

          <div className="cmx-table-wrap">
            <table className="cmx-table">
              <thead>
                <tr><th>Priority</th><th>Status</th><th>Algorithm</th><th>Asset</th><th>Location</th><th>Classification</th></tr>
              </thead>
              <tbody>
                {shown.map((f) => <Row key={f.id} f={f} open={open === f.id} onToggle={() => setOpen(open === f.id ? null : f.id)} />)}
              </tbody>
            </table>
            {shown.length === 0 && <p className="cmx-empty">Nothing matches these filters.</p>}
          </div>
        </>
      )}

      {/* print view: the whole inventory with recommendations */}
      {grades.map((g) => <p key={g.title} className="cmx-print-grade">{g.title}: <b>{g.grade}</b> ({g.reasons.map((r) => r.text).join('; ')})</p>)}
      <table className="cmx-print">
        <thead><tr><th>ID</th><th>Priority</th><th>Status</th><th>Algorithm</th><th>Location</th><th>Recommendation</th></tr></thead>
        <tbody>
          {sorted.map((f) => (
            <tr key={f.id}><td>{f.id}</td><td>{f.priority}</td><td>{STATUS[f.status].label}</td><td>{f.algorithm}<br /><small>{f.detail}</small></td><td>{f.location}<br /><small>{CLASS[f.classification]} · {f.confidence}</small></td><td>{f.recommendation}</td></tr>
          ))}
        </tbody>
      </table>

      <p className="cmx-disclaimer">{DISCLAIMER} Generated {new Date(result.at).toUTCString()}.</p>
    </section>
  )
}

function TlsForm({ onResult, busy, setBusy, initial = '' }) {
  const [target, setTarget] = useState(initial)
  const [consent, setConsent] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (!consent) { setErr('Confirm you are authorised to scan this endpoint.'); return }
    setBusy('Testing TLS, key exchange and cipher suites, headers, cookies, DNS and certificate logs, then the domain\'s own servers and mail servers…')
    try {
      const res = await fetch('/api/cryptoscan-tls', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ target, consent }) })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(j.message || 'The scan could not be completed.')
      onResult({
        kind: 'tls', target: j.target, findings: j.findings, at: Date.now(),
        note: `${j.address} · ${j.protocols.join(', ')} · ${(j.durationMs / 1000).toFixed(1)} s${j.cached ? ' · recent result' : ''}`,
        meta: { web: j.web, host: j.port === 443 ? j.host : `${j.host}:${j.port}`, address: j.address, protocols: j.protocols, groups: j.groups, suites: j.suites, certificates: j.certificates, trusted: j.trusted, scannedAt: j.scannedAt, estate: j.estate },
      })
    } catch (e2) {
      setErr(e2.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <form className="cmx-form" onSubmit={submit} noValidate>
      <label htmlFor="cmx-target">Domain or HTTPS endpoint</label>
      <div className="cmx-inline">
        <input id="cmx-target" type="text" inputMode="url" autoComplete="off" spellCheck="false" placeholder="example.com or api.example.com:8443" value={target} onChange={(e) => setTarget(e.target.value)} disabled={!!busy} required />
        <button type="submit" className="primary" disabled={!!busy || !target.trim()}>Scan endpoint</button>
      </div>
      <label className="cmx-check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} disabled={!!busy} />
        <span>I own this endpoint or am authorised to scan it. The scan is read-only: standard TLS handshakes, no requests to the application.</span>
      </label>
      {err && <p className="cmx-err" role="alert">{err}</p>}
    </form>
  )
}

function CodeForm({ onResult, busy, setBusy }) {
  const [repo, setRepo] = useState('')
  const [err, setErr] = useState('')
  const [drag, setDrag] = useState(false)
  const ctrl = useRef(null)
  const zipRef = useRef(null)
  const dirRef = useRef(null)

  const run = async (label, getFiles) => {
    setErr('')
    ctrl.current = new AbortController()
    setBusy('Reading files…')
    try {
      const src = await getFiles(ctrl.current.signal)
      const files = src.files || src
      resetIds()
      const { findings, stats } = await scanFiles(files, {
        signal: ctrl.current.signal,
        onProgress: (p) => setBusy(`Scanned ${p.scanned} of ${p.total} files · ${p.found} findings`),
      })
      if (ctrl.current.signal.aborted) return
      const extra = src.truncated ? ` · first ${GITHUB_LIMIT} candidate files` : ''
      onResult({
        kind: 'repository', target: src.repo ? `${src.repo}@${src.ref}` : label, findings, at: Date.now(),
        note: `${stats.scanned} files scanned of ${stats.files}${extra} · read in your browser, nothing uploaded`,
        meta: { ...stats, ...(src.repo ? { repository: src.repo, ref: src.ref, commit: src.commit } : {}) },
      })
    } catch (e) {
      if (e.name !== 'AbortError') setErr(e.message || 'The files could not be read.')
    } finally {
      setBusy('')
    }
  }

  const fromZip = (file) => file && run(file.name, () => filesFromZip(file))
  const fromDir = (list) => list?.length && run(list[0].webkitRelativePath?.split('/')[0] || 'folder', async () => filesFromList(list))
  const onDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    const list = e.dataTransfer.files
    if (list.length === 1 && /\.zip$/i.test(list[0].name)) fromZip(list[0])
    else if (list.length) run(`${list.length} files`, async () => filesFromList(list))
  }

  return (
    <div className="cmx-form">
      <form onSubmit={(e) => { e.preventDefault(); run(repo, (signal) => filesFromGitHub(repo, { signal })) }} noValidate>
        <label htmlFor="cmx-repo">Public GitHub repository</label>
        <div className="cmx-inline">
          <input id="cmx-repo" type="text" autoComplete="off" spellCheck="false" placeholder="github.com/owner/repository" value={repo} onChange={(e) => setRepo(e.target.value)} disabled={!!busy} />
          <button type="submit" className="primary" disabled={!!busy || !repo.trim()}>Scan repository</button>
        </div>
      </form>

      <div
        className={`cmx-drop${drag ? ' over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
      >
        <p><b>Private code?</b> Drop a ZIP archive or files here, or choose them. Everything is read inside this browser tab and nothing leaves your machine.</p>
        <div className="cmx-inline">
          <button type="button" className="secondary" disabled={!!busy} onClick={() => zipRef.current?.click()}>Choose ZIP</button>
          <button type="button" className="secondary" disabled={!!busy} onClick={() => dirRef.current?.click()}>Choose folder</button>
          {busy && <button type="button" className="secondary" onClick={() => ctrl.current?.abort()}>Stop</button>}
        </div>
        <input ref={zipRef} type="file" accept=".zip,application/zip" hidden onChange={(e) => { fromZip(e.target.files[0]); e.target.value = '' }} />
        <input ref={dirRef} type="file" webkitdirectory="" directory="" multiple hidden onChange={(e) => { fromDir(e.target.files); e.target.value = '' }} />
      </div>
      {err && <p className="cmx-err" role="alert">{err}</p>}
    </div>
  )
}

export default function CryptoScan() {
  const [tab, setTab] = useState('tls')
  const [busy, setBusy] = useState('')
  const [result, setResult] = useState(null)
  const [shared, setShared] = useState(null)
  const top = useRef(null)
  const location = useLocation()
  const prefill = new URLSearchParams(location.search).get('scan') || ''
  const sharedView = location.pathname.replace(/\/$/, '') === '/cryptoscan/r'

  useEffect(() => {
    if (!sharedView) { setShared(null); return }
    const hash = window.location.hash.slice(1)
    if (!hash) { setShared({ error: 'This link has no report in it.' }); return }
    decodeReport(hash)
      .then((r) => setShared(r.expired ? { error: 'This shared report has expired. Shared links last 30 days; run a fresh scan to see the current state.' } : r))
      .catch(() => setShared({ error: 'This link is damaged or incomplete. Ask for it again, or run your own scan.' }))
  }, [sharedView, location.hash])

  const onResult = (r) => {
    setResult(r)
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <div className="cmx">
      <section className="cmx-hero">
        <p className="eyebrow">KOTTACKAL CRYPTOSCAN · FREE</p>
        <h1>Find the cryptography <em>a quantum computer could break.</em></h1>
        <p className="cmx-lede">
          Scan a website or a code repository. CryptoScan lists every certificate, key, algorithm and
          TLS setting it finds, rates each one for quantum readiness against the NIST post-quantum
          standards, and tells you what to migrate first.
        </p>
        <ul className="cmx-promises">
          <li><b>Code stays with you</b>Repositories are read in your browser, never uploaded</li>
          <li><b>Keys stay secret</b>Private key material is detected, never read out or sent</li>
          <li><b>Read-only</b>Endpoint scans are standard TLS handshakes, nothing more</li>
        </ul>
      </section>

      <div ref={top} className="cmx-anchor" />
      {sharedView ? (
        shared?.error ? (
          <section className="cmx-scan"><p className="cmx-err">{shared.error}</p><p><Link className="primary" to="/cryptoscan">Run a scan</Link></p></section>
        ) : shared ? <Results result={shared} shared /> : <p className="cmx-busy"><span className="cmx-spin" />Opening report…</p>
      ) : result ? (
        <Results result={result} onReset={() => setResult(null)} />
      ) : (
        <section className="cmx-scan">
          <div className="cmx-tabs" role="tablist" aria-label="What to scan">
            <button type="button" role="tab" aria-selected={tab === 'tls'} onClick={() => setTab('tls')} disabled={!!busy}>Website or API</button>
            <button type="button" role="tab" aria-selected={tab === 'code'} onClick={() => setTab('code')} disabled={!!busy}>Code repository</button>
          </div>
          <div role="tabpanel">
            {tab === 'tls' ? <TlsForm onResult={onResult} busy={busy} setBusy={setBusy} initial={prefill} /> : <CodeForm onResult={onResult} busy={busy} setBusy={setBusy} />}
          </div>
          {busy && <p className="cmx-busy" role="status"><span className="cmx-spin" />{busy}</p>}
        </section>
      )}

      <section className="cmx-how">
        <div>
          <p className="eyebrow">WHAT IT LOOKS FOR</p>
          <ul>
            <li><b>Certificates and keys</b>RSA, ECC, EdDSA and post-quantum keys in PEM, SSH and certificate files, with sizes and curves</li>
            <li><b>Algorithms in code</b>RSA, ECDSA, ECDH, DH, AES, 3DES, RC4, MD5, SHA-1, ML-KEM, ML-DSA and SLH-DSA calls across common languages</li>
            <li><b>TLS settings</b>Protocol versions, cipher suites, disabled certificate checks and post-quantum groups in code and server config</li>
            <li><b>Libraries</b>Cryptographic dependencies in npm, PyPI, Go, Cargo, Maven, RubyGems, Composer and NuGet manifests</li>
            <li><b>Website security</b>Security headers, cookie flags, HTTPS redirects, mixed content, outdated JavaScript libraries, SPF, DMARC, DNSSEC, CAA, security.txt and hostnames in public certificate logs. Passive: only what the site shows every visitor</li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">HOW FINDINGS ARE RATED</p>
          <ul className="cmx-rating">
            {ORDER.map((k) => <li key={k} className={`st-${k}`}><span /><b>{STATUS[k].label}</b>{STATUS[k].note}</li>)}
          </ul>
          <p className="cmx-small">Each finding is marked as confirmed use, potential use, a dependency or unclassified. A library being present is never taken as proof that an algorithm is used.</p>
        </div>
      </section>
    </div>
  )
}
