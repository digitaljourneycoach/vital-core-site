'use server'

import { revalidatePath } from 'next/cache'
import { canRead, siteKeys } from '@/lib/api'
import { currentUser } from '@/lib/auth0'
import { isHostname } from '@/lib/model'

export interface MakeState {
  key?: string
  error?: string
}

export async function makeKey(_prev: MakeState, form: FormData): Promise<MakeState> {
  const user = await currentUser()
  const hostname = String(form.get('hostname') ?? '')
  if (!user?.email || !isHostname(hostname) || !(await canRead(user, hostname))) return { error: 'You cannot make keys for this council.' }
  const label = String(form.get('label') ?? '').slice(0, 100)
  const result = await siteKeys(user, hostname, 'make', { label })
  revalidatePath(`/account/${hostname}/drupal`)
  if (!result) return { error: 'Keys are not switched on yet. Try again later.' }
  if (result.error || !result.made) return { error: result.error ?? 'The key could not be made.' }
  return { key: result.made.key }
}

export async function revokeKey(form: FormData) {
  const user = await currentUser()
  const hostname = String(form.get('hostname') ?? '')
  const id = Number(form.get('id'))
  if (!user?.email || !isHostname(hostname) || !Number.isInteger(id) || !(await canRead(user, hostname))) return
  await siteKeys(user, hostname, 'revoke', { id })
  revalidatePath(`/account/${hostname}/drupal`)
}
