import { test } from 'node:test'
import assert from 'node:assert/strict'
import { changeText, cycleLabel, findCouncils, isHostname, pdfProblems, severe, type DirectoryRow } from './model.ts'
import { isOpenPath, siteAccess, siteIsPublic } from './access.ts'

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
