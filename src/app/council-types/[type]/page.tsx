import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Honest } from '@/components/results'
import { getCouncilType, getDirectory } from '@/lib/data'
import { COUNCIL_TYPE_LABELS, changeText, isCouncilType } from '@/lib/model'

type Props = { params: Promise<{ type: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params
  return { title: isCouncilType(type) ? COUNCIL_TYPE_LABELS[type] : 'Council type' }
}

export default async function CouncilType({ params }: Props) {
  const { type } = await params
  if (!isCouncilType(type)) notFound()
  const [summary, directory] = await Promise.all([getCouncilType(type), getDirectory()])
  const councils = (directory?.councils ?? []).filter((c) => c.council_type === type)

  return (
    <>
      <p className="lgv-breadcrumb"><Link className="lgv-link" href="/councils">Find a council</Link></p>
      <h1>{COUNCIL_TYPE_LABELS[type]}</h1>
      {!summary ? (
        <p className="lgv-notice">No results for this council type yet.</p>
      ) : (
        <>
          <div className="lgv-tiles">
            <div className="lgv-tile"><p className="lgv-tile__label">Councils</p><p className="lgv-tile__value">{summary.councils}</p></div>
            <div className="lgv-tile"><p className="lgv-tile__label">Checked this month</p><p className="lgv-tile__value">{summary.checked}</p></div>
            <div className="lgv-tile"><p className="lgv-tile__label">Blocked our checker</p><p className="lgv-tile__value">{summary.blocked}</p></div>
            <div className="lgv-tile">
              <p className="lgv-tile__label">Typical Critical and Serious issue types (median)</p>
              <p className="lgv-tile__value">{summary.median_critical_serious ?? '–'}</p>
            </div>
          </div>

          <h2>Improved since last month</h2>
          <p className="lgv-measure lgv-muted">
            Councils with fewer Critical or Serious issue types than in their previous check, in name order. This is
            information about progress, not a ranking.
          </p>
          {summary.improved.length === 0 ? (
            <p>None this month.</p>
          ) : (
            <ul>
              {summary.improved.map((c) => (
                <li key={c.hostname}>
                  <Link className="lgv-link" href={`/councils/${c.hostname}`}>{c.name}</Link>: {changeText(c.change)}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <h2>All {COUNCIL_TYPE_LABELS[type].toLowerCase()}</h2>
      <ul>
        {councils.map((c) => (
          <li key={c.hostname}><Link className="lgv-link" href={`/councils/${c.hostname}`}>{c.name}</Link></li>
        ))}
      </ul>
      <Honest />
    </>
  )
}
