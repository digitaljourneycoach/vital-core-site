import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { PagesWithTiles, ProgressPanel } from '@/components/progress'
import { Honest, SeverityTag } from '@/components/results'
import { canRead } from '@/lib/api'
import { currentUser } from '@/lib/auth0'
import { getDirectory } from '@/lib/data'
import {
  PAGE_FILTERS, SEVERITIES, SEVERITY_LABELS, TIER_LABELS, changeLabel, filterCounts, filterPages, fmt, isHostname,
  isPageFilter, pageName, tierFor, typeText, whenText, type PageChange, type PageFilter, type ProgressRule,
} from '@/lib/model'
import { getPageIndex, getSummary } from '@/lib/private'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Every page', robots: { index: false } }

const SHOW = 50

type Props = {
  params: Promise<{ hostname: string }>
  searchParams: Promise<{ q?: string; show?: string; rule?: string; all?: string }>
}

export default async function EveryPage({ params, searchParams }: Props) {
  const { hostname } = await params
  if (!isHostname(hostname)) notFound()
  const user = await currentUser()
  if (!user?.email) redirect('/signed-in-only')
  if (!(await canRead(user, hostname))) redirect('/account')

  const query = await searchParams
  const show: PageFilter = isPageFilter(query.show) ? query.show : 'all'
  const q = (query.q ?? '').slice(0, 100)
  const [index, summary, directory] = await Promise.all([getPageIndex(hostname), getSummary(hostname), getDirectory()])
  const name = index?.name || directory?.councils.find((c) => c.hostname === hostname)?.name || hostname
  const rule = index?.rules.find((r) => r.rule === query.rule)
  const pages = index ? filterPages(index.page_list, { q, show, rule: rule?.rule }) : []
  const shown = query.all === '1' ? pages : pages.slice(0, SHOW)
  const counts = index ? filterCounts(index.page_list) : null
  const required = index?.rules.filter((r) => tierFor(r.tags) !== 'advisory') ?? []
  const beyond = index?.rules.filter((r) => tierFor(r.tags) === 'advisory') ?? []
  const base = `/account/${hostname}`
  const link = (over: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { q: q || undefined, show: show === 'all' ? undefined : show, rule: rule?.rule, ...over }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    const s = p.toString()
    return `${base}${s ? `?${s}` : ''}#pages`
  }

  return (
    <>
      <p className="lgv-breadcrumb"><Link className="lgv-link" href="/account">Your council</Link></p>
      <h1>{name}: every page</h1>
      {index && <p className="lgv-muted" style={{ marginTop: 'calc(-1 * var(--space-3))' }}>{typeText(index)}</p>}
      {!index || index.pages === 0 ? (
        <p className="lgv-notice">No pages checked yet. We check a few pages at a time, so this fills in as we go, and we will email you.</p>
      ) : (
        <>
          <ProgressPanel pages={index.pages} sub="pages checked so far" last={index.last_checked} windows={index.windows} daily={index.daily} />

          <h2>Issues found right now</h2>
          <p className="lgv-measure">Pages with at least one issue of each severity, from each page&apos;s newest check.</p>
          <PagesWithTiles counts={index.pages_with} />

          {summary && (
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
              <p className="lgv-honest">Written by a local AI model from the counts. Check before acting on it.</p>
            </section>
          )}

          <h2 id="pages">Pages</h2>
          <form className="lgv-filters" method="get" action={`${base}#pages`} role="search">
            <label htmlFor="q" className="lgv-vh">Find a page</label>
            <input id="q" name="q" className="lgv-input" defaultValue={q} placeholder="Find a page" style={{ minWidth: 260 }} />
            {show !== 'all' && <input type="hidden" name="show" value={show} />}
            {rule && <input type="hidden" name="rule" value={rule.rule} />}
            <button className="lgv-btn lgv-btn--secondary" type="submit">Find</button>
          </form>
          <nav className="lgv-filters" aria-label="Show pages">
            {PAGE_FILTERS.filter(([k]) => k !== 'demand' || (counts?.demand ?? 0) > 0).map(([k, label]) => (
              <Link key={k} className="lgv-chip" href={link({ show: k === 'all' ? undefined : k, all: undefined })} aria-current={k === show ? 'true' : undefined}>
                {label} {fmt(counts?.[k])}
              </Link>
            ))}
          </nav>
          {rule && (
            <p className="lgv-notice">
              Pages with “{rule.help || rule.rule}” ({fmt(rule.pages)}). <Link className="lgv-link" href={link({ rule: undefined })}>Show every issue type</Link>
            </p>
          )}
          {pages.length === 0 ? (
            <p>No pages match.</p>
          ) : (
            <table className="lgv-table">
              <caption className="lgv-vh">Pages and their newest check</caption>
              <thead>
                <tr>
                  <th scope="col">Page</th><th scope="col">Last checked</th>
                  {SEVERITIES.map((s) => <th scope="col" className="num" key={s}>{SEVERITY_LABELS[s]}</th>)}
                  <th scope="col">Since last check</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => {
                  const worst = p.counts.critical ? 'critical' : p.counts.serious ? 'serious' : ''
                  return (
                    <tr key={p.id} className={worst ? `lgv-row--${worst}` : undefined}>
                      <td>
                        <Link className="lgv-link" href={`${base}/pages/${p.id}`}>{pageName(p)}</Link>
                        {p.title && p.path !== '/' && <><br /><span className="lgv-muted" style={{ fontSize: 14 }}>{p.path}</span></>}
                      </td>
                      <td className="lgv-when">{whenText(p.checked)}</td>
                      {SEVERITIES.map((s) => (
                        <td className="num" key={s}>
                          {p.counts[s] ? <span className={`lgv-count lgv-count--${s}`}>{p.counts[s]}</span> : <span className="lgv-count--zero" aria-label="0">–</span>}
                        </td>
                      ))}
                      <td><ChangePill change={p.change} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
          <p className="lgv-muted" style={{ fontSize: 16 }}>
            Showing {fmt(shown.length)} of {fmt(pages.length)}.
            {shown.length < pages.length && <> <Link className="lgv-link" href={link({ all: '1' })}>Show all</Link>.</>}
            {' '}<a className="lgv-link" href={`${base}/pages.csv`} download>Download all pages as CSV</a>.
            {' '}See these findings in Drupal: <Link className="lgv-link" href={`${base}/drupal`}>connect your Drupal site</Link>.
          </p>

          <h2>Issues across the site</h2>
          <p className="lgv-measure">Counted from each page&apos;s newest check, with the pages each one is on a click away.</p>
          <h3>Required: fix these</h3>
          <RuleList rules={required} link={link} />
          <details>
            <summary>Beyond the requirements ({beyond.length})</summary>
            <RuleList rules={beyond} link={link} />
          </details>
          <Honest />
        </>
      )}
    </>
  )
}

function ChangePill({ change }: { change: PageChange }) {
  const kind = change.first ? 'first' : change.new ? 'new' : change.fixed ? 'fixed' : 'same'
  const mark = kind === 'new' ? '▲ ' : kind === 'fixed' ? '✓ ' : ''
  return <span className={`lgv-pill lgv-pill--${kind}`}>{mark && <span aria-hidden="true">{mark}</span>}{kind === 'same' ? 'No change' : changeLabel(change)}</span>
}

function RuleList({ rules, link }: { rules: ProgressRule[]; link: (over: Record<string, string | undefined>) => string }) {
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
                {r.impact && <SeverityTag severity={r.impact} />}
                <span className={`lgv-tier lgv-tier--${tier}`}>{TIER_LABELS[tier]}</span>
              </div>
              <p className="lgv-finding__meta">
                On {fmt(r.pages)} {r.pages === 1 ? 'page' : 'pages'} · <Link className="lgv-link" href={link({ rule: r.rule, show: undefined, q: undefined, all: '1' })}>See the pages</Link>
                {r.help_url && <> · <a className="lgv-link" href={r.help_url}>How to fix</a></>}
                {' '}· rule <code>{r.rule}</code>
              </p>
            </div>
          </div>
        )
      })}
    </>
  )
}
