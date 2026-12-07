import type { Metadata } from 'next'
import { Contact } from '@/components/contact'

export const metadata: Metadata = { title: 'About' }

export default function About() {
  return (
    <div className="lgv-prose lgv-measure">
      <h1>About LocalGov Vital</h1>
      <p>
        LocalGov Vital helps UK councils meet the accessibility regulations by checking their websites every month and
        showing what to fix first. Every check follows public rules, and the code is open source.
      </p>
      <h2>Who runs it</h2>
      <p>
        The service is managed by Digital Journey Coach on behalf of the Open Digital Cooperative, in partnership with Mike Gifford, founder of{' '}
        <a href="https://github.com/mgifford/vital-core">vital-core</a>. It grew out of the LocalGov Drupal community and
        is open to every UK council, whatever system runs its website.
      </p>
      <h2>Open source</h2>
      <p>
        vital-core and this website are licensed under the GNU Affero General Public License v3.0. The Drupal modules
        that show results inside a council&apos;s own site (insight_core and insight_vital) are on Drupal.org under the
        GPL.
      </p>
      <h2 id="contact">Contact</h2>
      <p><Contact subject="LocalGov Vital" /></p>
    </div>
  )
}
