/* Contact form rules, shared by the form (browser) and api/contact.js (server). */

export const TOPICS = ['TRUST-Q', 'VeriCura AI', 'GreenPoint', 'TradeTrip', 'Partnership', 'Careers', 'Press', 'Something else']

const LIMITS = { name: 100, email: 200, company: 120, message: 4000 }
const EMAIL_RE = /^[^\s@<>()",;:\\[\]]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/
export const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max + 1) : '')
export const oneLine = (v) => v.replace(/[\r\n\t]+/g, ' ')

export function validate(body) {
  const b = body && typeof body === 'object' ? body : {}
  const f = {
    name: oneLine(clean(b.name, LIMITS.name)),
    email: clean(b.email, LIMITS.email),
    company: oneLine(clean(b.company, LIMITS.company)),
    topic: typeof b.topic === 'string' && TOPICS.includes(b.topic) ? b.topic : '',
    message: clean(b.message, LIMITS.message),
  }
  const errors = {}
  if (f.name.length < 2) errors.name = 'Please tell us your name.'
  else if (f.name.length > LIMITS.name) errors.name = 'That name is too long.'
  if (!EMAIL_RE.test(f.email) || f.email.length > LIMITS.email) errors.email = 'Please enter a valid email address.'
  if (f.company.length > LIMITS.company) errors.company = 'That is too long.'
  if (!f.topic) errors.topic = 'Please pick a topic.'
  if (f.message.length < 10) errors.message = 'A few more words, please (10 characters or more).'
  else if (f.message.length > LIMITS.message) errors.message = `Please keep it under ${LIMITS.message} characters.`
  return { fields: f, errors }
}
