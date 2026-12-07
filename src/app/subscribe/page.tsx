import type { Metadata } from 'next'
import { Contact } from '@/components/contact'

export const metadata: Metadata = { title: 'Subscriptions' }

export default function Subscribe() {
  return (
    <div className="lgv-prose lgv-measure">
      <h1>Subscriptions</h1>
      <p>
        A LocalGov Vital subscription is a partnership benefit for LocalGov Drupal subscribers and Digital Journey Coach
        subscribers. It is part of what your council already gets, not an extra.
      </p>
      <h2>What subscribers get</h2>
      <ul>
        <li>The whole website checked every month, including PDFs.</li>
        <li>The most used pages, up to 100, checked every week, ordered by Search Console demand (up to 2,000 pages).</li>
        <li>A monthly and a weekly email with what changed and what to fix first.</li>
        <li>Findings inside your Drupal site, on each page&apos;s edit form, with the insight_vital module.</li>
      </ul>
      <h2>How to get it</h2>
      <p>
        If your council subscribes to LocalGov Drupal or Digital Journey Coach, register your council and we will switch
        it on. <Contact subject="LocalGov Vital subscription" />
      </p>
    </div>
  )
}
