import type { Metadata } from 'next'
import { Contact } from '@/components/contact'

export const metadata: Metadata = { title: 'Our checker' }

export default function Checker() {
  return (
    <div className="lgv-prose lgv-measure">
      <h1>Our checker</h1>
      <p>If you saw this address in your website logs, this is who we are and what we do.</p>
      <h2>How to recognise it</h2>
      <p>Our checker&apos;s user agent ends with:</p>
      <p><code>LocalGovVital/1.0; +https://localgovvital.org/checker</code></p>
      <h2>What it does</h2>
      <ul>
        <li>Loads public pages of UK council websites in a normal browser and runs automated accessibility checks.</li>
        <li>Fetches one page at a time from your site, spread over the month. A typical council sees around two page loads a day.</li>
        <li>Follows robots.txt. Never fills in or submits forms, signs in, or keeps cookies or page copies.</li>
      </ul>
      <h2>If your firewall blocks it</h2>
      <p>
        Your council&apos;s page will say our checker was blocked, so readers know it is not a result. To let it in, you
        can allow our user agent, or ask us for an access code to add to your firewall rules, or for the fixed address
        our checker can use. <Contact subject="LocalGov Vital checker access" />
      </p>
      <h2>If you want us to stop</h2>
      <p>
        Add a robots.txt rule for <code>LocalGovVital</code>, or contact us. Your council will then show as not checked.
      </p>
    </div>
  )
}
