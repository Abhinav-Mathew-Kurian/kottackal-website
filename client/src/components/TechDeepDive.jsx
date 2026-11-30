import { useEffect, useState } from 'react'
import { TECH } from '../techDeep.js'

/* The technical deep dive on a product page: a sticky chapter index, chapters that each pair
   plain prose with a real artefact (a formula, a message, a table, a measured timeline),
   then the measured results and an honest proven / still-ahead split. */

function Artefact({ art }) {
  if (art.kind === 'math' || art.kind === 'code') {
    return <pre className={`deep-pre ${art.kind}`} tabIndex={0}><code>{art.text}</code></pre>
  }
  if (art.kind === 'table') {
    return (
      <div className="deep-table-wrap" tabIndex={0}>
        <table className="deep-table">
          <thead><tr>{art.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{art.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    )
  }
  if (art.kind === 'timeline' || art.kind === 'flow') {
    return (
      <ol className={`deep-steps ${art.kind}`}>
        {art.rows.map(([k, v]) => (
          <li key={k + v}><b>{k}</b><span>{v}</span></li>
        ))}
      </ol>
    )
  }
  return null
}

export default function TechDeepDive({ product }) {
  const tech = TECH[product.slug]
  const [active, setActive] = useState(tech?.chapters[0]?.id)

  useEffect(() => {
    if (!tech) return undefined
    const els = tech.chapters.map((c) => document.getElementById(`deep-${c.id}`)).filter(Boolean)
    const io = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (seen[0]) setActive(seen[0].target.id.slice(5))
    }, { rootMargin: '-30% 0px -60% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [tech])

  if (!tech) return null

  return (
    <section className="deep" id="deep-dive" aria-labelledby="deep-h">
      <div className="sec-head">
        <p className="eyebrow">TECHNICAL DEEP DIVE</p>
        <h2 id="deep-h">Inside {product.name}.</h2>
        <p>{tech.lede}</p>
      </div>

      <div className="deep-grid">
        <nav className="deep-index" aria-label={`${product.name} chapters`}>
          <ol>
            {tech.chapters.map((c) => (
              <li key={c.id}>
                <a href={`#deep-${c.id}`} aria-current={active === c.id ? 'true' : undefined}>{c.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="deep-chapters">
          {tech.chapters.map((c) => (
            <article key={c.id} id={`deep-${c.id}`} className="deep-ch">
              <p className="stack-spec">{c.spec}</p>
              <h3>{c.title}</h3>
              {c.body.map((para, i) => <p key={i}>{para}</p>)}
              <figure className="deep-art">
                <figcaption>{c.art.label}</figcaption>
                <Artefact art={c.art} />
              </figure>
            </article>
          ))}
        </div>
      </div>

      {tech.bench && (
        <div className="deep-bench">
          <h3>{tech.bench.title}</h3>
          <p className="deep-note">{tech.bench.note}</p>
          {tech.bench.tables.map((t) => (
            <figure key={t.caption} className="deep-art">
              <figcaption>{t.caption}</figcaption>
              <Artefact art={{ kind: 'table', head: t.head, rows: t.rows }} />
            </figure>
          ))}
          {tech.bench.checks && (
            <dl className="deep-checks">
              {tech.bench.checks.map(([v, l]) => (
                <div key={l}><dt>{v}</dt><dd>{l}</dd></div>
              ))}
            </dl>
          )}
        </div>
      )}

      {tech.limits && (
        <div className="deep-limits">
          <div>
            <h3>What is proven</h3>
            <ul>{tech.limits.proven.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h3>What is still ahead</h3>
            <ul>{tech.limits.next.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      )}
    </section>
  )
}
