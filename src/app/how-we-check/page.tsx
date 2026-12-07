import type { Metadata } from 'next'
import Link from 'next/link'
import { Honest } from '@/components/results'

export const metadata: Metadata = { title: 'How we check' }

export default function HowWeCheck() {
  return (
    <div className="lgv-prose lgv-measure">
      <h1>How we check</h1>
      <p>
        LocalGov Vital runs <a href="https://github.com/mgifford/vital-core">vital-core</a>, an open source checker
        created by Mike Gifford, against UK council websites. These are the rules it follows.
      </p>

      <h2>What we check against</h2>
      <ul>
        <li>Target: WCAG 2.2 level AA.</li>
        <li>Legal baseline: WCAG 2.1 level AA, as required by the Public Sector Bodies Accessibility Regulations 2018.</li>
        <li>Checks: axe-core, with Siteimprove Alfa on the home page.</li>
        <li>Findings are labelled by what they are required to meet: legally required, target, or best practice.</li>
      </ul>

      <h2>Severity</h2>
      <p>
        We use axe-core&apos;s own severity names, unchanged: Critical, Serious, Moderate and Minor. Counts are issue
        types: one rule failing on 40 pages counts once, with the number of pages shown beside it.
      </p>

      <h2>Which pages</h2>
      <ul>
        <li>Every council: 50 pages each month. The home page, then the landing pages for the services people use most for that type of council (bins, council tax, planning and so on), found by following links from the home page, then other pages.</li>
        <li>Registered councils: 100 pages, and they can connect Google Search Console so we check the pages people use most.</li>
        <li>Subscribers: the whole site each month, and the 100 most used pages each week.</li>
        <li>We skip search results, calendars, filtered listings and files other than web pages. PDFs are checked separately, once each, and again only when they change.</li>
      </ul>

      <h2>How we crawl</h2>
      <ul>
        <li>Slowly and evenly across the month, never in a rush at the start.</li>
        <li>One page at a time per council, in waves: the first page of every council, then the second, and so on.</li>
        <li>We respect robots.txt and stop when a site refuses us. A council that refuses twice is left alone until the next day.</li>
        <li>We identify ourselves. See <Link href="/checker">our checker</Link>.</li>
      </ul>

      <h2>What we never do</h2>
      <ul>
        <li>Rank councils or publish a league table.</li>
        <li>Say a website is &quot;compliant&quot;. Automated checks cannot tell you that.</li>
        <li>Keep cookies, form contents or copies of pages.</li>
      </ul>
      <Honest />
    </div>
  )
}
