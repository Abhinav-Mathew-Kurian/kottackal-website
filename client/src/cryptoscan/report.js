/* CryptoScan report: the inventory as JSON, and the page's print view as PDF */
import { STATUS, CLASS, summarise, DISCLAIMER } from './rules.js'
import { gradesFor } from './grade.js'

export function buildReport({ kind, target, findings, meta = {} }) {
  return {
    tool: 'Kottackal CryptoScan',
    version: '1.0',
    generatedAt: new Date().toISOString(),
    scan: { kind, target, ...meta },
    grades: gradesFor(kind, findings),
    summary: summarise(findings),
    statusLegend: Object.fromEntries(Object.entries(STATUS).map(([k, v]) => [k, v.label])),
    classificationLegend: CLASS,
    standards: ['NIST FIPS 203 (ML-KEM)', 'NIST FIPS 204 (ML-DSA)', 'NIST FIPS 205 (SLH-DSA)'],
    inventory: findings,
    disclaimer: DISCLAIMER,
  }
}

export function downloadJson(report) {
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  const safe = String(report.scan.target || 'scan').replace(/[^a-z0-9.-]+/gi, '-').slice(0, 60)
  a.href = URL.createObjectURL(blob)
  a.download = `cryptoscan-${safe}-${report.generatedAt.slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/* the browser's print dialog saves the report view as a PDF */
export function printPdf() {
  document.documentElement.classList.add('cm-print')
  const done = () => { document.documentElement.classList.remove('cm-print'); window.removeEventListener('afterprint', done) }
  window.addEventListener('afterprint', done)
  window.print()
}
