import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Honest, IssueTiles, SeverityTag } from '@/components/results'
import { dataUrl, getCouncil, getDirectory } from '@/lib/data'
import { COUNCIL_TYPE_LABELS, changeText, cycleLabel, isHostname, pdfProblems } from '@/lib/model'

type Props = { params: Promise<{ hostname: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hostname } = await params
  const row = isHostname(hostname) ? (await getDirectory())?.councils.find((c) => c.hostname === hostname) : null
  return { title: row?.name ?? hostname }
}

export default async function Council({ params }: Props) {
  const { hostname } = await params
  if (!isHostname(hostname)) notFound()
  const [directory, summary] = await Promise.all([getDirectory(), getCouncil(hostname)])
  const row = directory?.councils.find((c) => c.hostname === hostname)
  if (!row && !summary) notFound()
  const name = row?.name ?? hostname

  return (
    <>
      <p className="lgv-breadcrumb">
        <Link className="lgv-link" href="/councils">Find a council</Link>
        {row && <> · <Link className="lgv-link" href={`/council-types/${row.council_type}`}>{COUNCIL_TYPE_LABELS[row.council_type]}</Link></>}
      </p>
      <h1>{name}</h1>

      {!summary ? (
        <p className="lgv-notice">Not checked yet. Each council is checked once a month.</p>
      ) : summary.access === 'blocked' ? (
        <details className="lgv-notice lgv-notice--warning" open>
          <summary>Our checker was blocked in {cycleLabel(summary.cycle)}</summary>
          <p>
            The website refused our checker, so nothing was checked. This is not a result. If you run this website,{' '}
            <Link className="lgv-link" href="/checker">see how to let our checker in</Link>.
          </p>
        </details>
      ) : (
        <>
          <p className="lgv-measure">
            Automated checks of {summary.pages_audited} pages in {cycleLabel(summary.cycle)} found these accessibility
            issue types. {row?.change ? changeText(row.change) + '.' : ''}
          </p>
          {summary.access === 'partial' && (
            <p className="lgv-notice lgv-notice--warning">Some pages blocked our checker, so this check is incomplete.</p>
          )}
          <IssueTiles types={summary.issue_types} />

          <h2>Found most often</h2>
          {summary.top_rules.length === 0 ? (
            <p>No issues found by automated checks this month.</p>
          ) : (
            summary.top_rules.map((r, i) => (
              <div className="lgv-finding" key={r.rule}>
                <span className="lgv-finding__n">{i + 1}</span>
                <div>
                  <h3>{r.help || r.rule}</h3>
                  <div className="lgv-finding__tags"><SeverityTag severity={r.impact} /></div>
                  <p className="lgv-finding__meta">
                    On {r.pages} {r.pages === 1 ? 'page' : 'pages'} checked · axe-core rule <code>{r.rule}</code>
                  </p>
                </div>
              </div>
            ))
          )}
          {summary.pdfs && summary.pdfs.found > 0 && (
            <>
              <h2>PDFs</h2>
              <p className="lgv-measure">
                We found {summary.pdfs.found} PDFs on the council&apos;s own website and have checked {summary.pdfs.checked} so far.
                {summary.pdfs.checked > 0 && ` ${summary.pdfs.passed} passed every automated PDF check; ${summary.pdfs.issues} had at least one problem.`}
              </p>
              {pdfProblems(summary.pdfs).length > 0 && (
                <table className="lgv-table">
                  <caption className="lgv-vh">Most common PDF problems</caption>
                  <thead><tr><th scope="col">Problem</th><th scope="col" className="num">PDFs</th></tr></thead>
                  <tbody>
                    {pdfProblems(summary.pdfs).map((p) => (
                      <tr key={p.label}><td>{p.label}</td><td className="num">{p.count}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
          <p style={{ marginTop: 'var(--space-5)' }}>
            Full findings, page by page, are for registered councils. <Link className="lgv-link" href="/register">Register your council</Link>.
          </p>
          <Honest />
          <p className="lgv-muted" style={{ fontSize: 16 }}>
            Machine-readable: <a className="lgv-link" href={dataUrl(`councils/${hostname}/latest.json`)}>latest.json</a>
          </p>
        </>
      )}
    </>
  )
}
