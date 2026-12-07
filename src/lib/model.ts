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
