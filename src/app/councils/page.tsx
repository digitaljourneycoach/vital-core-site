import type { Metadata } from 'next'
import Link from 'next/link'
import { getDirectory } from '@/lib/data'
import { ACCESS_TEXT, COUNCIL_TYPES, COUNCIL_TYPE_LABELS, cycleLabel, findCouncils, isCouncilType, severe } from '@/lib/model'

export const metadata: Metadata = { title: 'Find a council' }

export default async function Councils({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const { q = '', type = '' } = await searchParams
  const directory = await getDirectory()
  const councilType = isCouncilType(type) ? type : undefined
  const rows = directory ? findCouncils(directory.councils, q.slice(0, 100), councilType) : []

  return (
    <>
      <h1>Find a council</h1>
      <form className="lgv-search" action="/councils" method="get" role="search" style={{ flexWrap: 'wrap', gap: 'var(--space-3)', maxWidth: '48em' }}>
        <label htmlFor="q">Council name</label>
        <input className="lgv-input" id="q" name="q" type="search" defaultValue={q} autoComplete="off" />
        <label htmlFor="type">Council type</label>
        <select className="lgv-input" id="type" name="type" defaultValue={councilType ?? ''}>
          <option value="">All types</option>
          {COUNCIL_TYPES.map((t) => <option key={t} value={t}>{COUNCIL_TYPE_LABELS[t]}</option>)}
        </select>
        <button className="lgv-btn" type="submit">Search</button>
      </form>

      {!directory ? (
        <p className="lgv-notice">The council list is not available yet. The first monthly check starts in February 2027.</p>
      ) : (
        <table className="lgv-table" style={{ marginTop: 'var(--space-6)' }}>
          <caption>{rows.length} {rows.length === 1 ? 'council' : 'councils'}, in name order</caption>
          <thead>
            <tr>
              <th scope="col">Council</th>
              <th scope="col">Type</th>
              <th scope="col">Last checked</th>
              <th scope="col" className="num">Critical and Serious issue types</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.hostname}>
                <td><Link className="lgv-link" href={`/councils/${r.hostname}`}>{r.name}</Link></td>
                <td><Link className="lgv-link" href={`/council-types/${r.council_type}`}>{r.council_type}</Link></td>
                <td>{r.access === 'ok' || r.access === 'partial' ? cycleLabel(r.cycle) : ACCESS_TEXT[r.access]}</td>
                <td className="num">{r.checked && r.access !== 'blocked' ? severe(r.issue_types) : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
