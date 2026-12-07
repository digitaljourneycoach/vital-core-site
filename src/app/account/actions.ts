'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { claim, setEmails } from '@/lib/api'
import { currentUser } from '@/lib/auth0'
import { isHostname } from '@/lib/model'

export async function claimCouncil(form: FormData) {
  const user = await currentUser()
  const hostname = String(form.get('hostname') ?? '')
  if (!user?.email || !isHostname(hostname)) redirect('/account?asked=invalid')
  const result = await claim(user.email, user.email_verified === true, user.name ?? '', hostname)
  revalidatePath('/account')
  redirect(`/account?asked=${result?.status ?? 'error'}`)
}

export async function chooseEmails(form: FormData) {
  const user = await currentUser()
  const hostname = String(form.get('hostname') ?? '')
  const emails = String(form.get('emails') ?? '')
  if (!user?.email || !isHostname(hostname) || !['monthly', 'weekly', 'none'].includes(emails)) redirect('/account')
  await setEmails(user.email, hostname, emails)
  revalidatePath('/account')
  redirect('/account?saved=1')
}
