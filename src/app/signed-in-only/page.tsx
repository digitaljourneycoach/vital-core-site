import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Sign in to continue' }

export default function SignedInOnly() {
  return (
    <div className="lgv-prose lgv-measure">
      <h1>LocalGov Vital is open to signed-in councils first</h1>
      <p>
        Results are shared with councils before they are public. Sign in with your council account to see them, or{' '}
        <Link href="/register">register your council</Link>.
      </p>
      <p><a className="lgv-btn" href="/auth/login">Sign in</a></p>
      <p className="lgv-muted">If sign-in is not working yet, we are still setting it up. Please try again soon.</p>
    </div>
  )
}
