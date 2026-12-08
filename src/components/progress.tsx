import { SeverityTag } from '@/components/results'
import { SEVERITIES, WINDOW_LABELS, agoText, barHeights, fmt, type DailyCount, type IssueTypes, type Windows } from '@/lib/model'

/** Pages checked in the last 1, 7, 14 and 30 days. */
export function RecentCounts({ windows }: { windows: Windows }) {
  return (
    <div className="lgv-recentcounts">
      {WINDOW_LABELS.map(([k, label]) => (
        <div key={k}><b>{fmt(windows[k])}</b><span>{label}</span></div>
      ))}
    </div>
  )
}

/** Checks each day for 30 days. Decorative: the counts above say it in numbers. */
export function DailyBars({ daily }: { daily: DailyCount[] }) {
  if (!daily.length) return null
  const heights = barHeights(daily)
  const first = new Date(`${daily[0].date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
  return (
    <>
      <div className="lgv-bars" aria-hidden="true">
        {heights.map((h, i) => <i key={daily[i].date} style={{ height: `${h}%` }} title={`${daily[i].date}: ${daily[i].pages}`} />)}
      </div>
      <div className="lgv-bars-label" aria-hidden="true"><span>{first}</span><span>Pages checked each day</span><span>Today</span></div>
    </>
  )
}

/** The big number, the windows and the bars. */
export function ProgressPanel({ pages, sub, last, windows, daily }: { pages: number; sub: string; last: string | null; windows: Windows; daily: DailyCount[] }) {
  return (
    <div className="lgv-progress">
      <div className="lgv-total">
        <p className="big">{fmt(pages)}</p>
        <p className="sub">{sub}</p>
        <p className="sub" style={{ marginTop: 8 }}><span className="lgv-dot" aria-hidden="true" />Last page checked {agoText(last)}</p>
      </div>
      <div>
        <RecentCounts windows={windows} />
        <DailyBars daily={daily} />
      </div>
    </div>
  )
}

/** Pages with at least one issue of each severity, from their newest check. */
export function PagesWithTiles({ counts }: { counts: IssueTypes }) {
  return (
    <div className="lgv-tiles">
      {SEVERITIES.map((s) => (
        <div className="lgv-tile" key={s}>
          <p className="lgv-tile__label"><SeverityTag severity={s} /> pages with</p>
          <p className="lgv-tile__value">{fmt(counts[s])}</p>
        </div>
      ))}
    </div>
  )
}
