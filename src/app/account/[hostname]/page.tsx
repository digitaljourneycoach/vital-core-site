import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Honest, IssueTiles, SeverityTag } from '@/components/results'
import { mayRead } from '@/lib/api'
import { currentUser } from '@/lib/auth0'
import { getDirectory } from '@/lib/data'
import { TIER_LABELS, cycleLabel, isHostname, tierFor } from '@/lib/model'
import { getFindings, getSummary } from '@/lib/private'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Full findings', robots: { index: false } }

export default async function Findings({ params }: { params: Promise<{ hostname: string }> }) {
  const { hostname } = await params
  if (!isHostname(hostname)) notFound()
  const user = await currentUser()
  if (!user?.email) redirect('/signed-in-only')
  if (!(await mayRead(user.email, hostname))) redirect('/account')

  const [findings, summary, directory] = await Promise.all([getFindings(hostname), getSummary(hostname), getDirectory()])
  const name = directory?.councils.find((c) => c.hostname === hostname)?.name ?? hostname
  const required = findings?.rules.filter((r) => tierFor(r.tags) !== 'advisory') ?? []
  const beyond = findings?.rules.filter((r) => tierFor(r.tags) === 'advisory') ?? []

  return (
    <>
      <p className="lgv-breadcrumb"><Link className="lgv-link" href="/account">Your council</Link></p>
      <h1>{name}: full findings</h1>
      {!findings ? (
        <p className="lgv-notice">No check has finished yet. We will email you when the first one does.</p>
      ) : (
        <>
          <p className="lgv-measure">
            {findings.pages_audited} pages checked in {cycleLabel(findings.cycle)}
            {findings.pages_blocked ? `, ${findings.pages_blocked} blocked our checker` : ''}.
          </p>
          <IssueTiles types={findings.issue_types} />

          {summary && summary.cycle === findings.cycle && (
            <section>
              <h2>What to fix first</h2>
              <p><strong>{summary.headline}</strong></p>
              <p>{summary.summary}</p>
              <ol>
                {summary.fix_first.map((f) => (
                  <li key={f.rule}>
                    <strong>{f.title}</strong> ({f.who}{f.likely_template ? ', likely a template fix' : ''}). {f.why} {f.how}
                  </li>
                ))}
              </ol>
              {summary.progress && <p>{summary.progress}</p>}
              <p className="lgv-honest">Written by a local AI model from the counts above. Check before acting on it.</p>
            </section>
          )}

          <h2>Required: fix these</h2>
          <RuleList rules={required} />
          <details>
            <summary>Beyond the requirements ({beyond.length})</summary>
            <RuleList rules={beyond} />
          </details>
          <Honest />
        </>
      )}
    </>
  )
}

function RuleList({ rules }: { rules: NonNullable<Awaited<ReturnType<typeof getFindings>>>['rules'] }) {
  if (!rules.length) return <p>None found by automated checks.</p>
  return (
    <>
      {rules.map((r, i) => {
        const tier = tierFor(r.tags)
        return (
          <div className="lgv-finding" key={r.rule}>
            <span className="lgv-finding__n">{i + 1}</span>
            <div>
              <h3>{r.help || r.rule}</h3>
              <div className="lgv-finding__tags">
                <SeverityTag severity={r.impact} />
                <span className={`lgv-tier lgv-tier--${tier}`}>{TIER_LABELS[tier]}</span>
              </div>
              <p className="lgv-finding__meta">
                {r.pages} {r.pages === 1 ? 'page' : 'pages'}, {r.instances} {r.instances === 1 ? 'instance' : 'instances'} · rule <code>{r.rule}</code>
                {r.help_url && <> · <a className="lgv-link" href={r.help_url}>How to fix</a></>}
              </p>
              {r.sample_pages.length > 0 && (
                <details>
                  <summary>Pages ({r.sample_pages.length}{r.pages > r.sample_pages.length ? ` of ${r.pages}` : ''})</summary>
                  <ul>
                    {r.sample_pages.map((u) => <li key={u}><a className="lgv-link" href={u}>{u.replace(/^https?:\/\//, '')}</a></li>)}
                  </ul>
                </details>
              )}
            </div>
          </div>
        )
      })}
    </>
  )
}
