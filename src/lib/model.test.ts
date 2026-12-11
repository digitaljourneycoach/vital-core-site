import { test } from 'node:test'
import assert from 'node:assert/strict'
import { changeText, cycleLabel, findCouncils, isHostname, pdfProblems, severe, type DirectoryRow } from './model.ts'
import { isOpenPath, siteAccess, siteCheckAllowed, siteIsPublic } from './access.ts'

const row = (name: string, hostname: string, council_type: DirectoryRow['council_type']): DirectoryRow => ({
  name, hostname, council_type, checked: false, cycle: null, access: 'not-scanned', pages_audited: 0, issue_types: null, change: null,
})

test('cycle labels', () => {
  assert.equal(cycleLabel('2027-02'), 'February 2027')
  assert.equal(cycleLabel('2027-W05'), 'week 5, 2027')
  assert.equal(cycleLabel(null), 'Not yet checked')
})

test('finding councils is by name, never by score', () => {
  const rows = [row('Luton Borough Council', 'luton.gov.uk', 'unitary'), row('Hart District Council', 'hart.gov.uk', 'district'), row('Adur District Council', 'adur-worthing.gov.uk', 'district')]
  assert.deepEqual(findCouncils(rows, '').map((r) => r.hostname), ['adur-worthing.gov.uk', 'hart.gov.uk', 'luton.gov.uk'])
  assert.deepEqual(findCouncils(rows, 'district hart').map((r) => r.hostname), ['hart.gov.uk'])
  assert.deepEqual(findCouncils(rows, '', 'unitary').map((r) => r.hostname), ['luton.gov.uk'])
})

test('hostnames in URLs', () => {
  assert.ok(isHostname('luton.gov.uk'))
  assert.ok(!isHostname('../etc'))
  assert.ok(!isHostname('localhost'))
})

test('change reads as text', () => {
  assert.equal(changeText({ since: '2027-01', critical_serious_before: 7, critical_serious_now: 3, difference: -4 }), '4 fewer Critical or Serious issue types than January 2027')
  assert.equal(changeText(null), 'No earlier month to compare')
  assert.equal(severe({ critical: 1, serious: 2, moderate: 9, minor: 9 }), 3)
})

test('restricted launch keeps the open pages open', () => {
  assert.ok(isOpenPath('/'))
  assert.ok(isOpenPath('/checker'))
  assert.ok(isOpenPath('/auth/login'))
  assert.ok(!isOpenPath('/councils'))
  assert.ok(!isOpenPath('/account'))
  assert.equal(siteIsPublic({}), false)
  assert.equal(siteIsPublic({ SITE_ACCESS: 'public' }), true)
})

import { tierFor } from './model.ts'
test('tiers from axe tags', () => {
  assert.equal(tierFor(['cat.text-alternatives', 'wcag2a', 'wcag111']), 'legal')
  assert.equal(tierFor(['wcag21aa', 'wcag1410']), 'legal')
  assert.equal(tierFor(['wcag22aa', 'wcag258']), 'target')
  assert.equal(tierFor(['best-practice']), 'advisory')
  assert.equal(tierFor(['wcag2aaa']), 'advisory')
})

test('pdfProblems names the most common PDF problems in words', () => {
  const problems = pdfProblems({ found: 5, checked: 4, passed: 1, issues: 3, failing_checks: { title: 1, tagged: 3, mystery: 2, lists: 0 } })
  assert.deepEqual(problems, [
    { label: 'Not tagged for screen readers', count: 3 },
    { label: 'mystery', count: 2 },
    { label: 'No document title', count: 1 },
  ])
  assert.deepEqual(pdfProblems(undefined), [])
})

test('private, the default, opens only the sign-in routes and icons', () => {
  assert.equal(siteAccess({}), 'private')
  assert.equal(siteAccess({ SITE_ACCESS: 'nonsense' }), 'private')
  assert.equal(siteAccess({ SITE_ACCESS: 'signed-in' }), 'signed-in')
  assert.ok(!isOpenPath('/', 'private'))
  assert.ok(!isOpenPath('/about', 'private'))
  assert.ok(isOpenPath('/auth/login', 'private'))
  assert.ok(isOpenPath('/favicon.svg', 'private'))
  assert.ok(isOpenPath('/brand/lgv-wordmark.svg', 'private'))
})

import { agoText, barHeights, changeLabel, filterCounts, filterPages, issuesFromRecord, markerBox, ordinal, pageName, pagesCsv, typeText, wcagText, whenText, type PageEntry } from './model.ts'

const page = (over: Partial<PageEntry>): PageEntry => ({
  id: 'x', url: 'https://a.gov.uk/x', path: '/x', title: '', kind: 'sample', checked: '2026-12-08T07:00:00Z',
  counts: { critical: 0, serious: 0, moderate: 0, minor: 0 }, rules: [], change: { first: true, new: 0, fixed: 0 },
  report_key: '', shot_key: '', history: [], ...over,
})

test('times read in UK time, today and yesterday in words', () => {
  const now = new Date('2026-12-08T10:00:00Z')
  assert.equal(whenText('2026-12-08T07:51:00Z', now), 'Today 07:51')
  assert.equal(whenText('2026-12-07T21:05:00Z', now), 'Yesterday 21:05')
  assert.equal(whenText('2026-12-06T12:00:00Z', now), '6 Dec')
  assert.equal(whenText('2026-07-01T23:30:00Z', new Date('2026-07-02T08:00:00Z')), 'Today 00:30')
  assert.equal(agoText('2026-12-08T09:58:00Z', now), '2 minutes ago')
  assert.equal(agoText('2026-12-07T21:05:00Z', now), 'yesterday at 21:05')
})

test('bars are relative to the busiest day', () => {
  assert.deepEqual(barHeights([{ date: 'a', pages: 0 }, { date: 'b', pages: 50 }, { date: 'c', pages: 1 }]), [0, 100, 3])
  assert.deepEqual(barHeights([{ date: 'a', pages: 0 }]), [0])
})

test('council type in words, falling back to our groups', () => {
  assert.equal(typeText({ type_label: 'Metropolitan borough', council_type: 'unitary' }), 'Metropolitan borough')
  assert.equal(typeText({ type_label: '', council_type: 'district' }), 'District council')
})

test('page names and changes in words', () => {
  assert.equal(pageName(page({ path: '/', title: '' })), 'Home page')
  assert.equal(pageName(page({ title: ' Pay your Council Tax ' })), 'Pay your Council Tax')
  assert.equal(changeLabel({ first: true, new: 0, fixed: 0 }), 'First check')
  assert.equal(changeLabel({ first: false, new: 0, fixed: 0 }), 'Same')
  assert.equal(changeLabel({ first: false, new: 1, fixed: 2 }), '1 new, 2 fixed')
})

test('page filters, search and issue type', () => {
  const now = new Date('2026-12-08T10:00:00Z')
  const pages = [
    page({ id: 'a', path: '/bins', title: 'Bins', checked: '2026-12-08T07:00:00Z', counts: { critical: 1, serious: 0, moderate: 0, minor: 0 }, rules: ['image-alt'] }),
    page({ id: 'b', path: '/tax', title: 'Council Tax', checked: '2026-11-20T07:00:00Z', counts: { critical: 0, serious: 2, moderate: 0, minor: 0 }, kind: 'demand', rules: ['color-contrast'] }),
  ]
  assert.deepEqual(filterPages(pages, {}, now).map((p) => p.id), ['a', 'b'])
  assert.deepEqual(filterPages(pages, { show: 'serious' }, now).map((p) => p.id), ['b'])
  assert.deepEqual(filterPages(pages, { show: 'week' }, now).map((p) => p.id), ['a'])
  assert.deepEqual(filterPages(pages, { show: 'demand' }, now).map((p) => p.id), ['b'])
  assert.deepEqual(filterPages(pages, { q: 'tax' }, now).map((p) => p.id), ['b'])
  assert.deepEqual(filterPages(pages, { rule: 'image-alt' }, now).map((p) => p.id), ['a'])
  assert.deepEqual(filterCounts(pages, now), { all: 2, critical: 1, serious: 1, week: 1, demand: 1 })
  assert.match(pagesCsv(pages), /^Page,Address,Last checked/)
  assert.match(pagesCsv([page({ title: 'Bins, recycling' })]), /"Bins, recycling"/)
})

test('WCAG references from axe tags', () => {
  assert.equal(wcagText(['wcag2aa', 'wcag143']), 'WCAG 1.4.3 (AA)')
  assert.equal(wcagText(['wcag2a', 'wcag111']), 'WCAG 1.1.1 (A)')
  assert.equal(wcagText(['best-practice']), 'Best practice')
})

test('issues from a page record: required first, then severity, with boxes', () => {
  const record = { axe: { violations: {
    region: { impact: 'moderate', help: 'Landmarks', tags: ['best-practice'], count: 1, examples: [{ target: 'body', html: '<body>' }] },
    'color-contrast': { impact: 'serious', help: 'Contrast', helpUrl: 'https://dequeuniversity.com/rules/axe/4.10/color-contrast', tags: ['wcag2aa', 'wcag143'], count: 4,
      examples: [{ target: 'p', html: '<p>', element: { available: true, visible: true, rect_page: { x: 10, y: 20, width: 100, height: 10 } } }] },
    'image-alt': { impact: 'critical', help: 'Alt text', tags: ['wcag2a', 'wcag111'], count: 1, examples: [{ target: 'img', html: '<img>', element: { available: false } }] },
    odd: { impact: 'unknown', tags: [] },
  } } }
  const issues = issuesFromRecord(record)
  assert.deepEqual(issues.map((i) => i.rule), ['image-alt', 'color-contrast', 'region'])
  assert.equal(issues[0].examples[0].rect, null)
  assert.deepEqual(issues[1].examples[0].rect, { x: 10, y: 20, width: 100, height: 10 })
  assert.equal(issues[2].tier, 'advisory')
  assert.equal(issuesFromRecord(null).length, 0)
})

test('marker boxes sit over the screenshot, or not at all', () => {
  const shot = { width: 1000, height: 2000, full_page: true }
  assert.deepEqual(markerBox({ x: 100, y: 200, width: 500, height: 100 }, shot), { left: '10%', top: '10%', width: '50%', height: '5%' })
  assert.equal(markerBox({ x: 0, y: 2500, width: 10, height: 10 }, shot), null)
  assert.deepEqual(markerBox({ x: -50, y: 0, width: 150, height: 20 }, shot), { left: '0%', top: '0%', width: '10%', height: '1%' })
  assert.equal(markerBox(null, shot), null)
  assert.equal(markerBox({ x: 0, y: 0, width: 1000, height: 1900 }, shot), null)
})

test('ordinals', () => {
  assert.deepEqual([1, 2, 3, 4, 11, 12, 22].map(ordinal), ['1st', '2nd', '3rd', '4th', '11th', '12th', '22nd'])
})

test('found most often: most pages first, five at most', async () => {
  const { mostOften } = await import('./model.ts')
  const r = (rule: string, pages: number) => ({ rule, impact: 'serious' as const, help: rule, help_url: '', tags: [], pages })
  assert.deepEqual(mostOften([r('a', 3), r('b', 9), r('c', 9), r('d', 1), r('e', 2), r('f', 5)]).map((x) => x.rule), ['b', 'c', 'f', 'a', 'e'])
})

test('admins: a verified email on ADMIN_EMAILS, any case', async () => {
  const { adminEmails, isAdmin } = await import('./access.ts')
  assert.deepEqual(adminEmails(' a@x.org, B@Y.org  c '), ['a@x.org', 'b@y.org'])
  assert.equal(isAdmin({ email: 'B@y.org', email_verified: true }, 'a@x.org,b@y.org'), true)
  assert.equal(isAdmin({ email: 'b@y.org', email_verified: false }, 'b@y.org'), false)
  assert.equal(isAdmin({ email: 'z@y.org', email_verified: true }, 'b@y.org'), false)
  assert.equal(isAdmin(null, 'b@y.org'), false)
  assert.equal(isAdmin({ email: 'b@y.org', email_verified: true }, ''), false)
})

test('the site check token opens the launch lock only when it is set, long enough and exact', () => {
  const token = 'a'.repeat(40)
  assert.equal(siteCheckAllowed(token, { SITE_CHECK_TOKEN: token }), true)
  assert.equal(siteCheckAllowed(token + 'x', { SITE_CHECK_TOKEN: token }), false)
  assert.equal(siteCheckAllowed('b'.repeat(40), { SITE_CHECK_TOKEN: token }), false)
  assert.equal(siteCheckAllowed(null, { SITE_CHECK_TOKEN: token }), false)
  assert.equal(siteCheckAllowed('', {}), false)
  assert.equal(siteCheckAllowed('short', { SITE_CHECK_TOKEN: 'short' }), false)
})
