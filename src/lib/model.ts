/** Shapes of the published results (data.localgovvital.org) and pure helpers. */

export type Severity = 'critical' | 'serious' | 'moderate' | 'minor'
export const SEVERITIES: Severity[] = ['critical', 'serious', 'moderate', 'minor']
/** axe-core's labels, verbatim. Never High / Medium / Low. */
export const SEVERITY_LABELS: Record<Severity, string> = {
  critical: 'Critical',
  serious: 'Serious',
  moderate: 'Moderate',
  minor: 'Minor',
}

export type CouncilType = 'county' | 'district' | 'unitary'
export const COUNCIL_TYPES: CouncilType[] = ['county', 'district', 'unitary']
export const COUNCIL_TYPE_LABELS: Record<CouncilType, string> = {
  county: 'County councils',
  district: 'District councils',
  unitary: 'Unitary, metropolitan and London borough councils',
}

export type Access = 'ok' | 'partial' | 'blocked' | 'not-scanned'
export type IssueTypes = Record<Severity, number>

export interface Change {
  since: string | null
  critical_serious_before: number
  critical_serious_now: number
  difference: number
}

export interface DirectoryRow {
  hostname: string
  name: string
  council_type: CouncilType
  checked: boolean
  cycle: string | null
  access: Access
  pages_audited: number
  issue_types: IssueTypes | null
  change: Change | null
}

export interface Directory {
  schema_version: string
  built: string
  councils: DirectoryRow[]
}

export interface CouncilTypeSummary {
  schema_version: string
  council_type: CouncilType
  built: string
  councils: number
  checked: number
  blocked: number
  median_critical_serious: number | null
  improved: { hostname: string; name: string; change: Change }[]
  council_list: string[]
}

export interface TopRule {
  rule: string
  impact: Severity
  help: string
  pages: number
}

export interface CouncilSummary {
  schema_version: string
  hostname: string
  cycle: string
  built: string
  pages_checked: number
  pages_audited: number
  access: Access
  issue_types: IssueTypes
  top_rules: TopRule[]
  pdfs?: PdfCounts
}

/** The council's own PDFs, checked with pdf-crawler. Never their addresses. */
export interface PdfCounts {
  found: number
  checked: number
  passed: number
  issues: number
  failing_checks: Record<string, number>
}

/** pdf-crawler's checks, in words. */
export const PDF_CHECK_LABELS: Record<string, string> = {
  tagged: 'Not tagged for screen readers',
  title: 'No document title',
  language: 'No document language',
  bookmarks: 'No bookmarks in a long document',
  taggedContent: 'Content not tagged',
  figuresAlt: 'Images without alternative text',
  headings: 'No headings',
  lists: 'Lists not tagged as lists',
  tables: 'Tables without headers',
  forms: 'Form fields without labels',
  taggedForms: 'Form fields not tagged',
  taggedAnnotations: 'Links and notes not tagged',
  emptyText: 'No text: a scanned image',
  protected: 'Protected against assistive technology',
}

/** The most common PDF problems, at most `limit`, in words. */
export function pdfProblems(pdfs: PdfCounts | undefined, limit = 5): { label: string; count: number }[] {
  if (!pdfs) return []
  return Object.entries(pdfs.failing_checks ?? {})
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key, count]) => ({ label: PDF_CHECK_LABELS[key] ?? key, count }))
}

export function isCouncilType(value: string): value is CouncilType {
  return (COUNCIL_TYPES as string[]).includes(value)
}

/** A hostname as it may appear in a URL segment: letters, digits, dots and hyphens only. */
export function isHostname(value: string): boolean {
  return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(value) && value.length <= 253
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** "2027-02" to "February 2027"; a weekly cycle "2027-W05" to "week 5, 2027". */
export function cycleLabel(cycle: string | null | undefined): string {
  if (!cycle) return 'Not yet checked'
  const month = /^(\d{4})-(\d{2})$/.exec(cycle)
  if (month) return `${MONTHS[Number(month[2]) - 1] ?? month[2]} ${month[1]}`
  const week = /^(\d{4})-W(\d{2})$/.exec(cycle)
  if (week) return `week ${Number(week[2])}, ${week[1]}`
  return cycle
}

/** Critical plus Serious issue types. */
export function severe(types: IssueTypes | null | undefined): number {
  return (types?.critical ?? 0) + (types?.serious ?? 0)
}

/** Councils matching a name search and an optional type, in name order. Never ranked. */
export function findCouncils(rows: DirectoryRow[], query: string, type?: CouncilType): DirectoryRow[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return rows
    .filter((r) => !type || r.council_type === type)
    .filter((r) => words.every((w) => r.name.toLowerCase().includes(w) || r.hostname.includes(w)))
    .sort((a, b) => a.name.localeCompare(b.name, 'en-GB'))
}

export const ACCESS_TEXT: Record<Access, string> = {
  ok: 'Checked',
  partial: 'Partly blocked',
  blocked: 'Blocked our checker',
  'not-scanned': 'Not yet checked',
}

/** How a change reads, as text (never colour alone). */
export function changeText(change: Change | null): string {
  if (!change) return 'No earlier month to compare'
  const n = Math.abs(change.difference)
  const types = n === 1 ? 'issue type' : 'issue types'
  if (change.difference < 0) return `${n} fewer Critical or Serious ${types} than ${cycleLabel(change.since)}`
  if (change.difference > 0) return `${n} more Critical or Serious ${types} than ${cycleLabel(change.since)}`
  return `No change since ${cycleLabel(change.since)}`
}

export type Tier = 'legal' | 'target' | 'advisory'
export const TIER_LABELS: Record<Tier, string> = {
  legal: 'Legally required (WCAG 2.1 AA)',
  target: 'Target (WCAG 2.2 AA)',
  advisory: 'Best practice',
}

/** What an axe rule is required to meet, from its tags: PSBAR 2018 baseline WCAG 2.1 AA, target 2.2 AA. */
export function tierFor(tags: string[]): Tier {
  if (tags.some((t) => /^wcag(2|21)(a|aa)$/.test(t))) return 'legal'
  if (tags.some((t) => /^wcag22(a|aa)$/.test(t))) return 'target'
  return 'advisory'
}

/* ------------------------------------------------------------------ */
/* Progress: the crawl never finishes, so pages show where it has got to.
 * Every number comes from each page's newest check. */

export type Windows = Record<'1' | '7' | '14' | '30', number>
export const WINDOW_LABELS: [keyof Windows, string][] = [
  ['1', 'last 24 hours'],
  ['7', 'last 7 days'],
  ['14', 'last 14 days'],
  ['30', 'last 30 days'],
]

export interface DailyCount {
  date: string
  pages: number
}

export interface CouncilFacts {
  hostname: string
  name: string
  council_type: CouncilType
  type_label: string
}

export interface RecentCheck extends CouncilFacts {
  checked: string
  path: string
}

export interface Progress {
  schema_version: string
  built: string
  pages: number
  councils: number
  last_checked: string | null
  windows: Windows
  daily: DailyCount[]
  pages_with: IssueTypes
  recent: RecentCheck[]
  council_list: (CouncilFacts & { pages: number; last_checked: string | null })[]
}

export interface ProgressRule {
  rule: string
  impact: Severity | ''
  help: string
  help_url: string
  tags: string[]
  pages: number
}

export interface CouncilProgress extends CouncilFacts {
  schema_version: string
  built: string
  pages: number
  last_checked: string | null
  windows: Windows
  daily: DailyCount[]
  pages_with: IssueTypes
  rules: ProgressRule[]
  recent: { checked: string; path: string; counts: IssueTypes }[]
  home: { url: string; checked: string | null; image: string | null; image_checked: string | null } | null
}

export interface PageChange {
  first: boolean
  new: number
  fixed: number
}

export interface PageEntry {
  id: string
  url: string
  path: string
  title: string
  kind: string
  checked: string
  counts: IssueTypes
  rules: string[]
  change: PageChange
  report_key: string
  shot_key: string
  history: { checked: string; counts: IssueTypes; report_key: string }[]
}

/** The council's own page index (private): every page and its newest check. */
export interface PageIndex extends Omit<CouncilProgress, 'home'> {
  level: 'public' | 'registered' | 'partner'
  home: { url: string; checked: string | null; shot_key: string; shot_checked: string | null } | null
  page_list: PageEntry[]
}

/** The register's type in words, or our three groups' words if it has none. */
export const COUNCIL_TYPE_SHORT: Record<CouncilType, string> = {
  county: 'County council',
  district: 'District council',
  unitary: 'Unitary authority',
}
export function typeText(c: Pick<CouncilFacts, 'type_label' | 'council_type'>): string {
  return c.type_label || COUNCIL_TYPE_SHORT[c.council_type] || ''
}

const TZ = 'Europe/London'
const dayKey = (d: Date) => d.toLocaleDateString('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
const clock = (d: Date) => d.toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false })
const shortDate = (d: Date) => d.toLocaleDateString('en-GB', { timeZone: TZ, day: 'numeric', month: 'short' }).replace('Sept', 'Sep')

/** "Today 07:51", "Yesterday 21:05", "6 Dec" (UK time). */
export function whenText(iso: string | null | undefined, now: Date = new Date()): string {
  if (!iso) return 'Not yet'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'Not yet'
  if (dayKey(d) === dayKey(now)) return `Today ${clock(d)}`
  if (dayKey(d) === dayKey(new Date(now.getTime() - 86400000))) return `Yesterday ${clock(d)}`
  return shortDate(d)
}

/** "8 Dec at 07:12" (UK time). */
export function dateAtText(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : `${shortDate(d)} at ${clock(d)}`
}

/** "2 minutes ago", "3 hours ago", then "Yesterday 21:05" and so on. */
export function agoText(iso: string | null | undefined, now: Date = new Date()): string {
  if (!iso) return 'not yet'
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 12) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  return whenText(iso, now).replace(/^Today/, 'today at').replace(/^Yesterday/, 'yesterday at')
}

/** Bar heights as percentages of the busiest day; a quiet day still shows. */
export function barHeights(daily: DailyCount[]): number[] {
  const max = Math.max(0, ...daily.map((d) => d.pages))
  return daily.map((d) => (max ? Math.max(d.pages ? 3 : 0, Math.round((100 * d.pages) / max)) : 0))
}

export const fmt = (n: number | null | undefined) => (n ?? 0).toLocaleString('en-GB')

/** A page's name for people: its title, else "Home page" or its path. */
export function pageName(p: Pick<PageEntry, 'title' | 'path'>): string {
  if (p.title.trim()) return p.title.trim()
  return p.path === '/' ? 'Home page' : p.path
}

/** What changed since the page's check before, in words. */
export function changeLabel(c: PageChange): string {
  if (c.first) return 'First check'
  const parts = [c.new ? `${c.new} new` : '', c.fixed ? `${c.fixed} fixed` : ''].filter(Boolean)
  return parts.length ? parts.join(', ') : 'Same'
}

export type PageFilter = 'all' | 'critical' | 'serious' | 'week' | 'demand'
export const PAGE_FILTERS: [PageFilter, string][] = [
  ['all', 'All'],
  ['critical', 'With Critical'],
  ['serious', 'With Serious'],
  ['week', 'Checked in the last 7 days'],
  ['demand', 'Top pages by search demand'],
]

export function isPageFilter(v: string | undefined): v is PageFilter {
  return PAGE_FILTERS.some(([k]) => k === v)
}

function pageMatches(p: PageEntry, show: PageFilter, now: Date): boolean {
  if (show === 'critical') return p.counts.critical > 0
  if (show === 'serious') return p.counts.serious > 0
  if (show === 'week') return now.getTime() - new Date(p.checked).getTime() <= 7 * 86400000
  if (show === 'demand') return p.kind === 'demand'
  return true
}

/** Pages for the "every page" table: newest checks first, most severe first on a tie. */
export function filterPages(pages: PageEntry[], opts: { q?: string; show?: PageFilter; rule?: string }, now: Date = new Date()): PageEntry[] {
  const words = (opts.q ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  return pages
    .filter((p) => pageMatches(p, opts.show ?? 'all', now))
    .filter((p) => !opts.rule || p.rules.includes(opts.rule))
    .filter((p) => words.every((w) => p.title.toLowerCase().includes(w) || p.path.toLowerCase().includes(w)))
    .sort((a, b) => b.checked.localeCompare(a.checked) || severe(b.counts) - severe(a.counts) || a.path.localeCompare(b.path))
}

export function filterCounts(pages: PageEntry[], now: Date = new Date()): Record<PageFilter, number> {
  const out = {} as Record<PageFilter, number>
  for (const [k] of PAGE_FILTERS) out[k] = pages.filter((p) => pageMatches(p, k, now)).length
  return out
}

const csvCell = (v: string | number) => {
  const s = String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function pagesCsv(pages: PageEntry[]): string {
  const head = ['Page', 'Address', 'Last checked', 'Critical', 'Serious', 'Moderate', 'Minor', 'Since last check']
  const rows = pages.map((p) => [pageName(p), p.url, p.checked, p.counts.critical, p.counts.serious, p.counts.moderate, p.counts.minor, changeLabel(p.change)])
  return [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n') + '\n'
}

/** "WCAG 1.4.3 (AA)" from axe tags; "Best practice" when it maps to none. */
export function wcagText(tags: string[]): string {
  const refs = tags.map((t) => /^wcag(\d)(\d)(\d+)$/.exec(t)).filter(Boolean).map((m) => `${m![1]}.${m![2]}.${m![3]}`)
  const level = tags.some((t) => /^wcag2\d?aa$/.test(t)) ? 'AA' : tags.some((t) => /^wcag2\d?a$/.test(t)) ? 'A' : tags.some((t) => /^wcag2\d?aaa$/.test(t)) ? 'AAA' : ''
  if (!refs.length) return 'Best practice'
  return `WCAG ${[...new Set(refs)].join(', ')}${level ? ` (${level})` : ''}`
}

/* One page's issues, from its vital-core record. */

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface PageIssue {
  rule: string
  impact: Severity
  help: string
  help_url: string
  tags: string[]
  tier: Tier
  elements: number
  examples: { target: string; html: string; rect: Rect | null }[]
}

export interface ShotInfo {
  width: number
  height: number
  full_page: boolean
}

/** The page record's axe results as a list: required first, then by severity. */
export function issuesFromRecord(record: unknown): PageIssue[] {
  const violations = (record as { axe?: { violations?: Record<string, Record<string, unknown>> } })?.axe?.violations ?? {}
  const order: Record<string, number> = { critical: 0, serious: 1, moderate: 2, minor: 3 }
  const tierOrder: Record<Tier, number> = { legal: 0, target: 1, advisory: 2 }
  const out: PageIssue[] = []
  for (const [rule, v] of Object.entries(violations)) {
    const impact = String(v.impact ?? '').toLowerCase()
    if (!(impact in order)) continue
    const tags = Array.isArray(v.tags) ? (v.tags as unknown[]).filter((t): t is string => typeof t === 'string') : []
    const examples = Array.isArray(v.examples) ? (v.examples as Record<string, unknown>[]) : []
    out.push({
      rule,
      impact: impact as Severity,
      help: String(v.help ?? rule),
      help_url: /^https:\/\//.test(String(v.helpUrl ?? '')) ? String(v.helpUrl) : '',
      tags,
      tier: tierFor(tags),
      elements: Number(v.count ?? examples.length) || 0,
      examples: examples.slice(0, 3).map((e) => {
        const el = (e.element ?? {}) as { available?: boolean; visible?: boolean; rect_page?: Rect | null }
        const r = el.available !== false && el.visible !== false ? el.rect_page : null
        return {
          target: String(e.target ?? ''),
          html: String(e.html ?? ''),
          rect: r && [r.x, r.y, r.width, r.height].every(Number.isFinite) && r.width > 0 && r.height > 0 ? r : null,
        }
      }),
    })
  }
  return out.sort((a, b) => tierOrder[a.tier] - tierOrder[b.tier] || order[a.impact] - order[b.impact] || b.elements - a.elements || a.rule.localeCompare(b.rule))
}

export function shotFromRecord(record: unknown): ShotInfo | null {
  const s = (record as { screenshot?: Record<string, unknown> })?.screenshot
  if (!s || s.available !== true) return null
  const width = Number(s.width)
  const height = Number(s.height)
  return width > 0 && height > 0 ? { width, height, full_page: s.full_page === true } : null
}

/** A box over the screenshot, as percentages; null when it is outside the picture. */
export function markerBox(rect: Rect | null, shot: ShotInfo | null): { left: string; top: string; width: string; height: string } | null {
  if (!rect || !shot) return null
  // A box round the whole page (html, body) marks nothing.
  if (rect.width * rect.height > 0.5 * shot.width * shot.height) return null
  if (rect.x >= shot.width || rect.y >= shot.height || rect.x + rect.width <= 0 || rect.y + rect.height <= 0) return null
  const x = Math.max(0, rect.x)
  const y = Math.max(0, rect.y)
  const w = Math.min(shot.width, rect.x + rect.width) - x
  const h = Math.min(shot.height, rect.y + rect.height) - y
  const pc = (n: number, of: number) => `${Math.round((10000 * n) / of) / 100}%`
  return { left: pc(x, shot.width), top: pc(y, shot.height), width: pc(w, shot.width), height: pc(h, shot.height) }
}

/** "1st", "2nd", "3rd", "4th" ... */
export function ordinal(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'
  return `${n}${s}`
}

/** The issue types on the most pages, most first (never a ranking of councils). */
export function mostOften(rules: ProgressRule[], limit = 5): ProgressRule[] {
  return [...rules].sort((a, b) => b.pages - a.pages || a.rule.localeCompare(b.rule)).slice(0, limit)
}
