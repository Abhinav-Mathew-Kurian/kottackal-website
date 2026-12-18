import { useEffect, useRef, useState } from 'react'
import { CONTACT_EMAIL } from '../data.js'
import { ArrowIcon } from '../icons.jsx'
import { TOPICS, validate } from '../contactRules.js'

const EMPTY = { name: '', email: '', company: '', topic: '', message: '' }
const MAX_MESSAGE = 4000

const FAIL = {
  unconfigured: 'Our form is not connected yet.',
  rate: 'That is a lot of messages in a short time. Please try again in a few minutes.',
  delivery: 'Your message did not go through.',
  network: 'We could not reach the server.',
}

export default function ContactForm() {
  const [v, setV] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | failed
  const [fail, setFail] = useState('')
  const started = useRef(Date.now())
  const hp = useRef(null)
  const formRef = useRef(null)
  // null while checking; false when the server cannot deliver messages, so the form is switched off
  const [ready, setReady] = useState(null)
  useEffect(() => {
    let live = true
    fetch('/api/contact', { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : { ready: false }))
      .then((d) => live && setReady(d.ready !== false))
      .catch(() => live && setReady(false))
    return () => { live = false }
  }, [])

  const set = (k) => (e) => {
    const next = { ...v, [k]: e.target.value }
    setV(next)
    if (touched[k]) setErrors(validate(next).errors)
  }
  const blur = (k) => () => {
    setTouched((t) => ({ ...t, [k]: true }))
    setErrors(validate(v).errors)
  }
  const pickTopic = (topic) => {
    const next = { ...v, topic }
    setV(next)
    setTouched((t) => ({ ...t, topic: true }))
    setErrors(validate(next).errors)
  }

  async function submit(e) {
    e.preventDefault()
    if (status === 'sending') return
    const { errors: errs } = validate(v)
    setTouched({ name: true, email: true, company: true, topic: true, message: true })
    setErrors(errs)
    if (Object.keys(errs).length) {
      // focus the first field in reading order that needs attention
      const key = ['name', 'email', 'company', 'topic', 'message'].find((k) => errs[k])
      const el = key === 'topic' ? formRef.current?.querySelector('input[name="topic"]') : formRef.current?.querySelector(`#cf-${key}`)
      el?.focus()
      return
    }
    setStatus('sending')
    setFail('')
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...v, website: hp.current?.value || '', t: started.current }),
      })
      if (r.ok) return setStatus('sent')
      const data = await r.json().catch(() => ({}))
      if (r.status === 422 && data.fields) {
        setErrors(data.fields)
        setStatus('idle')
        return
      }
      setFail(r.status === 503 ? 'unconfigured' : r.status === 429 ? 'rate' : 'delivery')
      setStatus('failed')
    } catch {
      setFail('network')
      setStatus('failed')
    }
  }

  if (ready === false) {
    return (
      <div className="cf-done cf-off" role="status">
        <h3>Write to us directly.</h3>
        <p>The quickest way to reach the team right now is email. We read every message and reply ourselves.</p>
        <a className="primary" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL} <ArrowIcon /></a>
      </div>
    )
  }

  if (status === 'sent') {
    return (
      <div className="cf-done" role="status">
        <span className="cf-check" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
        </span>
        <h3>Thanks, {v.name.split(' ')[0]}.</h3>
        <p>Your message is with the team. We will reply to <b>{v.email}</b>.</p>
        <button
          type="button"
          className="secondary"
          onClick={() => { setV(EMPTY); setTouched({}); setErrors({}); started.current = Date.now(); setStatus('idle') }}
        >
          Send another message
        </button>
      </div>
    )
  }

  const err = (k) => (touched[k] && errors[k]) || ''
  const field = (k, label, props = {}) => (
    <div className={`cf-field${err(k) ? ' has-error' : ''}`}>
      <label htmlFor={`cf-${k}`}>{label}{props.optional && <span className="cf-opt">Optional</span>}</label>
      <input
        id={`cf-${k}`}
        name={k}
        value={v[k]}
        onChange={set(k)}
        onBlur={blur(k)}
        aria-invalid={err(k) ? 'true' : undefined}
        aria-describedby={err(k) ? `cf-${k}-err` : undefined}
        {...props.input}
      />
      {err(k) && <p className="cf-error" id={`cf-${k}-err`}>{err(k)}</p>}
    </div>
  )

  return (
    <form ref={formRef} className="cf" onSubmit={submit} noValidate aria-label="Contact form">
      <div className="cf-row">
        {field('name', 'Your name', { input: { autoComplete: 'name', maxLength: 100 } })}
        {field('email', 'Work email', { input: { type: 'email', autoComplete: 'email', inputMode: 'email', maxLength: 200 } })}
      </div>
      {field('company', 'Organisation', { optional: true, input: { autoComplete: 'organization', maxLength: 120 } })}

      <fieldset className={`cf-field cf-topics${err('topic') ? ' has-error' : ''}`} aria-describedby={err('topic') ? 'cf-topic-err' : undefined}>
        <legend>What is it about?</legend>
        <div className="cf-chips" role="radiogroup" aria-label="Topic">
          {TOPICS.map((t) => (
            <label key={t} className={`cf-chip${v.topic === t ? ' on' : ''}`}>
              <input
                type="radio"
                name="topic"
                value={t}
                checked={v.topic === t}
                onChange={() => pickTopic(t)}
                aria-invalid={err('topic') ? 'true' : undefined}
              />
              {t}
            </label>
          ))}
        </div>
        {err('topic') && <p className="cf-error" id="cf-topic-err">{err('topic')}</p>}
      </fieldset>

      <div className={`cf-field${err('message') ? ' has-error' : ''}`}>
        <label htmlFor="cf-message">Message</label>
        <textarea
          id="cf-message"
          name="message"
          rows={5}
          value={v.message}
          onChange={set('message')}
          onBlur={blur('message')}
          maxLength={MAX_MESSAGE}
          placeholder="What has to go right? A line or two is plenty to start."
          aria-invalid={err('message') ? 'true' : undefined}
          aria-describedby={`cf-count${err('message') ? ' cf-message-err' : ''}`}
        />
        <div className="cf-under">
          {err('message') ? <p className="cf-error" id="cf-message-err">{err('message')}</p> : <span />}
          <span className="cf-count" id="cf-count">{v.message.length} / {MAX_MESSAGE}</span>
        </div>
      </div>

      {/* honeypot: hidden from people, tempting to bots */}
      <div className="cf-hp" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" ref={hp} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {status === 'failed' && (
        <p className="cf-fail" role="alert">
          {FAIL[fail] || FAIL.delivery} Please email us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      )}

      <div className="cf-actions">
        <button className="primary cf-send" type="submit" disabled={status === 'sending' || ready === null} aria-busy={status === 'sending'}>
          {status === 'sending' ? <><span className="cf-spin" aria-hidden="true" /> Sending</> : <>Send message <ArrowIcon /></>}
        </button>
        <p className="cf-note">We only use your details to reply to you.</p>
      </div>
    </form>
  )
}
