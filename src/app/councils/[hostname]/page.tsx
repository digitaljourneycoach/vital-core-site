import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PagesWithTiles, RecentCounts } from '@/components/progress'
import { Honest, SeverityTag } from '@/components/results'
import { dataUrl, getCouncil, getCouncilProgress, getDirectory } from '@/lib/data'
import { COUNCIL_TYPE_LABELS, SEVERITIES, SEVERITY_LABELS, agoText, dateAtText, fmt, isHostname, mostOften, pdfProblems, typeText, wcagText, whenText } from '@/lib/model'

type Props = { params: Promise<{ hostname: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hostname } = await params
  const row = isHostname(hostname) ? (await getDirectory())?.councils.find((c) => c.hostname === hostname) : null
  return { title: row?.name ?? hostname }
}

export default async function Council({ params }: Props) {
  const { hostname } = await params
  if (!isHostname(hostname)) notFound()
  const [directory, progress, summary] = await Promise.all([getDirectory(), getCouncilProgress(hostname), getCouncil(hostname)])
  const row = directory?.councils.find((c) => c.hostname === hostname)
  if (!row && !progress) notFound()
  const name = progress?.name || row?.name || hostname
  const type = progress?.council_type ?? row?.council_type
  const blocked = summary?.access === 'blocked'

  return (
    <>
      <p className="lgv-breadcrumb">
        <Link className="lgv-link" href="/councils">Find a council</Link>
        {type && <> · <Link className="lgv-link" href={`/council-types/${type}`}>{COUNCIL_TYPE_LABELS[type]}</Link></>}
      </p>
      <h1>{name}</h1>
      {progress && <p className="lgv-muted" style={{ marginTop: 'calc(-1 * var(--space-3))' }}>{typeText(progress)}</p>}

      {blocked && (
        <details className="lgv-notice lgv-notice--warning" open>
          <summary>The website blocked our checker</summary>
          <p>
            The website refused our checker, so some or all pages could not be checked. This is not a result. If you run
            this website, <Link className="lgv-link" href="/checker">see how to let our checker in</Link>.
          </p>
        </details>
      )}

      {!progress || progress.pages === 0 ? (
        <p className="lgv-notice">No pages checked yet. We check every council a few pages at a time, so this will fill in soon.</p>
      ) : (
        <>
          <div className="lgv-twocol">
            <div>
              <div className="lgv-total" style={{ marginBottom: 16 }}>
                <p className="big">{fmt(progress.pages)} <span style={{ fontSize: 22, fontWeight: 400 }}>pages checked so far</span></p>
                <p className="sub"><span className="lgv-dot" aria-hidden="true" />Checking continues: last page checked {agoText(progress.last_checked)}</p>
              </div>
              <RecentCounts windows={progress.windows} />
            </div>
            {progress.home?.image && (
              <figure className="lgv-shot">
                <img src={dataUrl(progress.home.image)} alt={`The ${name} home page`} loading="lazy" />
                <figcaption>Home page, as our checker saw it on {dateAtText(progress.home.image_checked)}</figcaption>
              </figure>
            )}
          </div>

          <h2>Issues found right now</h2>
          <p className="lgv-measure">
            From the newest check of each of the {fmt(progress.pages)} pages. Numbers are pages with at least one issue of
            that severity.
          </p>
          <PagesWithTiles counts={progress.pages_with} />

          <h2>Found most often</h2>
          {progress.rules.length === 0 ? (
            <p>No issues found by automated checks so far.</p>
          ) : (
            <div className="lgv-share">
              {mostOften(progress.rules).map((r) => {
                const share = progress.pages ? Math.round((100 * r.pages) / progress.pages) : 0
                return (
                  <div className="lgv-share__row" key={r.rule}>
                    <div>
                      <h3>{r.help || r.rule}</h3>
                      <div className="lgv-finding__tags">
                        {r.impact && <SeverityTag severity={r.impact} />}
                        <span className="lgv-share__wcag">{wcagText(r.tags)}</span>
                      </div>
                    </div>
                    <div className="lgv-share__bar" aria-hidden="true">
                      <i className={r.impact ? `lgv-sev--${r.impact}` : ''} style={{ width: `${Math.max(1, share)}%` }} />
                    </div>
                    <p className="lgv-share__n"><b>{share}%</b> {fmt(r.pages)} of {fmt(progress.pages)} pages</p>
                  </div>
                )
              })}
            </div>
          )}

          <h2>Most recent checks</h2>
          <table className="lgv-table">
            <caption className="lgv-vh">The pages checked most recently, with the issue types each check found</caption>
            <thead>
              <tr>
                <th scope="col">When</th><th scope="col">Page</th>
                {SEVERITIES.map((s) => <th scope="col" className="num" key={s}>{SEVERITY_LABELS[s]}</th>)}
              </tr>
            </thead>
            <tbody>
              {progress.recent.map((r, i) => (
                <tr key={`${r.path}${i}`}>
                  <td className="lgv-when">{whenText(r.checked)}</td>
                  <td>{r.path === '/' ? '/ (home page)' : r.path}</td>
                  {SEVERITIES.map((s) => <td className="num" key={s}>{r.counts[s]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {summary?.pdfs && summary.pdfs.found > 0 && (
        <>
          <h2>PDFs</h2>
          <p className="lgv-measure">
            We found {fmt(summary.pdfs.found)} PDFs on the council&apos;s own website and have checked {fmt(summary.pdfs.checked)} so far.
            {summary.pdfs.checked > 0 && ` ${fmt(summary.pdfs.passed)} passed every automated PDF check; ${fmt(summary.pdfs.issues)} had at least one problem.`}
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
        Page by page detail, with each issue, where it is on the page and how to fix it, is for registered councils.{' '}
        <Link className="lgv-link" href="/register">Register your council</Link>.
      </p>
      <Honest />
      {progress && (
        <p className="lgv-muted" style={{ fontSize: 16 }}>
          Machine-readable: <a className="lgv-link" href={dataUrl(`councils/${hostname}/progress.json`)}>progress.json</a>
        </p>
      )}
    </>
  )
}
