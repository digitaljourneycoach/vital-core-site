import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth0'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Your council' }

export default async function Account() {
  const user = await currentUser()
  if (!user) redirect('/signed-in-only')
  return (
    <div className="lgv-prose lgv-measure">
      <h1>Your council</h1>
      <p>Signed in as {user.email ?? user.name}.</p>
      <p>
        Linking your account to your council, your full findings and your email settings are coming next. We will email
        you when your council&apos;s first check is ready.
      </p>
      <p><a href="/auth/logout">Sign out</a></p>
    </div>
  )
}
