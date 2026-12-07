import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Privacy' }

export default function Privacy() {
  return (
    <div className="lgv-prose lgv-measure">
      <h1>Privacy</h1>
      <p>Browsing this site sets no tracking or advertising cookies.</p>
      <p>
        If you sign in, we keep your name, email address and the council you work for, and a session cookie that keeps
        you signed in. We use your email address only to send the results emails you ask for.
      </p>
      <p>
        Our checker visits council websites as a normal browser would. It keeps no cookies, form contents or copies of
        pages, only the results of the checks.
      </p>
      <p>A full privacy notice will be published before the site opens to the public.</p>
    </div>
  )
}
