import type { Metadata } from 'next'
import { Contact } from '@/components/contact'

export const metadata: Metadata = { title: 'Accessibility statement' }

export default function Accessibility() {
  return (
    <div className="lgv-prose lgv-measure">
      <h1>Accessibility statement</h1>
      <p>We want everyone to be able to use this website. It aims to meet WCAG 2.2 level AA. You should be able to:</p>
      <ul>
        <li>zoom to 400% without text spilling off the screen</li>
        <li>use the whole site with a keyboard or a screen reader</li>
        <li>use it with JavaScript turned off (only the light and dark switch needs it)</li>
        <li>read every result as text, never by colour alone</li>
      </ul>
      <h2>How we test</h2>
      <p>Our own checker checks this site every month, and we test by hand with a keyboard and screen readers before each release.</p>
      <h2>Known problems</h2>
      <p>None known. This statement will be reviewed before the site opens to the public.</p>
      <h2>Tell us about a problem</h2>
      <p><Contact subject="Accessibility problem on localgovvital.org" /></p>
    </div>
  )
}
