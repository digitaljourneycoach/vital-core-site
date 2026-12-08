import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { SeverityTag } from '@/components/results'
import { mayRead } from '@/lib/api'
import { currentUser } from '@/lib/auth0'
import {
  SEVERITIES, SEVERITY_LABELS, TIER_LABELS, dateAtText, issuesFromRecord, isHostname, markerBox, ordinal, pageName,
  severe, shotFromRecord, wcagText, whenText,
} from '@/lib/model'
import { getPageIndex, getPageRecord } from '@/lib/private'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Page', robots: { index: false } }

type Props = { params: Promise<{ hostname: string; id: string }> }

export default async function OnePage({ params }: Props) {
  const { hostname, id } = await params
  if (!isHostname(hostname) || !/^[a-f0-9]{40}$/.test(id)) notFound()
  const user = await currentUser()
  if (!user?.email) redirect('/signed-in-only')
  if (!(await mayRead(user.email, hostname))) redirect('/account')

  const index = await getPageIndex(hostname)
  const page = index?.page_list.find((p) => p.id === id)
  if (!index || !page) notFound()
  const record = page.report_key ? await getPageRecord(hostname, page.report_key) : null
  const issues = issuesFromRecord(record)
  const shot = page.shot_key ? shotFromRecord(record) : null
  const required = issues.filter((i) => i.tier !== 'advisory')
  const beyond = issues.filter((i) => i.tier === 'advisory')
  const marks = required
    .map((issue, i) => ({ n: i + 1, box: markerBox(issue.examples.find((e) => e.rect)?.rect ?? null, shot) }))
    .filter((m) => m.box)
  const oldest = page.history[page.history.length - 1]
  const base = `/account/${hostname}`

  return (
    <>
      <p className="lgv-breadcrumb">
        <Link className="lgv-link" href="/account">Your council</Link> · <Link className="lgv-link" href={base}>{index.name}: every page</Link>
      </p>
      <h1>{pageName(page)}</h1>
      <p className="lgv-measure" style={{ fontSize: 16 }}>
        <a className="lgv-link" href={page.url}>{page.url}</a> · checked {whenText(page.checked).replace(/^Today/, 'today at').replace(/^Yesterday/, 'yesterday at')}
        {page.history.length > 1 && page.history.length < 12 && oldest && <> · {ordinal(page.history.length)} check since {dateAtText(oldest.checked).replace(/ at .*/, '')}</>}
        {shot && <> · desktop, {shot.width} pixels wide</>}
      </p>

      <div className="lgv-twocol" style={{ gridTemplateColumns: shot ? 'minmax(0,1.4fr) minmax(0,1fr)' : '1fr' }}>
        {shot && (
          <figure className="lgv-shot">
            <div className="lgv-shot-wrap">
              <img src={`${base}/pages/${id}/shot`} alt={`Screenshot of ${pageName(page)}${marks.length ? ' with numbered boxes around the issues listed below' : ''}`} />
              {marks.map((m) => (
                <span className="lgv-mark" key={m.n} style={m.box!} aria-hidden="true"><b>{m.n}</b></span>
              ))}
            </div>
            <figcaption>
              As our checker saw it on {dateAtText(page.checked)}.
              {marks.length > 0 ? ' Numbers match the issues listed.' : ''}
              {!shot.full_page && ' Only the top of the page fitted in the picture.'}
            </figcaption>
          </figure>
        )}
        <div>
          <div className="lgv-tiles" style={{ gridTemplateColumns: '1fr 1fr' }}>
            {SEVERITIES.map((s) => (
              <div className="lgv-tile" key={s}>
                <p className="lgv-tile__label"><SeverityTag severity={s} /></p>
                <p className="lgv-tile__value">{page.counts[s]}</p>
              </div>
            ))}
          </div>
          <p className="lgv-muted" style={{ fontSize: 14, marginTop: 8 }}>Issue types found by the newest check.</p>
          <h2 style={{ marginTop: 24, fontSize: 22 }}>Checks of this page</h2>
          <table className="lgv-table">
            <caption className="lgv-vh">Each check of this page, newest first</caption>
            <thead>
              <tr>
                <th scope="col">Checked</th>
                <th scope="col" className="num">{SEVERITY_LABELS.critical}</th>
                <th scope="col" className="num">{SEVERITY_LABELS.serious}</th>
                <th scope="col" className="num">All issue types</th>
              </tr>
            </thead>
            <tbody>
              {page.history.map((h) => (
                <tr key={h.checked}>
                  <td className="lgv-when">{whenText(h.checked)}</td>
                  <td className="num">{h.counts.critical}</td>
                  <td className="num">{h.counts.serious}</td>
                  <td className="num">{severe(h.counts) + h.counts.moderate + h.counts.minor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <h2>Issues on this page</h2>
      {!record ? (
        <p className="lgv-notice">The detail of this check is not available. It will be after the page is checked again.</p>
      ) : issues.length === 0 ? (
        <p>No issues found by automated checks on this page.</p>
      ) : (
        <>
          {required.map((issue, i) => <Issue key={issue.rule} issue={issue} n={String(i + 1)} />)}
          {beyond.length > 0 && (
            <details>
              <summary>Beyond the requirements ({beyond.length})</summary>
              {beyond.map((issue) => <Issue key={issue.rule} issue={issue} n="·" />)}
            </details>
          )}
        </>
      )}
      <p className="lgv-honest">Automated checks find roughly a third of accessibility barriers. Check the page by hand too.</p>
    </>
  )
}

function Issue({ issue, n }: { issue: ReturnType<typeof issuesFromRecord>[number]; n: string }) {
  return (
    <div className="lgv-finding">
      <span className="lgv-finding__n">{n}</span>
      <div>
        <h3>{issue.help}</h3>
        <div className="lgv-finding__tags">
          <SeverityTag severity={issue.impact} />
          <span className={`lgv-tier lgv-tier--${issue.tier}`}>{TIER_LABELS[issue.tier]}</span>
        </div>
        <p className="lgv-finding__meta">
          {wcagText(issue.tags)} · {issue.elements} {issue.elements === 1 ? 'element' : 'elements'} · rule <code>{issue.rule}</code>
          {issue.help_url && <> · <a className="lgv-link" href={issue.help_url}>How to fix</a></>}
        </p>
        {issue.examples.map((e, i) => (
          <div key={i}>
            {e.target && <p className="lgv-finding__meta" style={{ marginTop: 8 }}>Element <code>{e.target}</code></p>}
            {e.html && <code className="lgv-code">{e.html}</code>}
          </div>
        ))}
        {issue.elements > issue.examples.length && (
          <p className="lgv-finding__meta">And {issue.elements - issue.examples.length} more on this page.</p>
        )}
      </div>
    </div>
  )
}
