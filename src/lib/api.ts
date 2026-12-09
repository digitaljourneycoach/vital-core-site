import 'server-only'
import { isAdmin } from './access'
import type { User } from './auth0'

/**
 * The accounts API: which councils a signed-in person looks after. Called
 * from the server only, with API_TOKEN; never from the browser.
 */
const BASE = (process.env.API_BASE_URL || '').replace(/\/$/, '')

export interface Membership {
  hostname: string
  name: string
  council_type: string | null
  level: 'public' | 'registered' | 'partner'
  status: 'approved' | 'pending' | 'refused'
  emails: 'monthly' | 'weekly' | 'none'
}

export const apiConfigured = Boolean(BASE && process.env.API_TOKEN)

async function post<T>(path: string, body: object): Promise<T | null> {
  if (!apiConfigured) return null
  try {
    const res = await fetch(`${BASE}/api/vital/v1/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Vital-Token': process.env.API_TOKEN as string },
      body: JSON.stringify(body),
      cache: 'no-store',
    })
    return (await res.json()) as T
  } catch {
    return null
  }
}

export async function memberships(email: string): Promise<Membership[]> {
  return (await post<{ councils: Membership[] }>('member', { email }))?.councils ?? []
}

export async function claim(email: string, verified: boolean, name: string, hostname: string) {
  return post<{ status?: string; error?: string }>('claim', { email, verified, name, hostname })
}

export async function setEmails(email: string, hostname: string, emails: string) {
  return post<{ saved: boolean }>('emails', { email, hostname, emails })
}

export async function mayRead(email: string, hostname: string): Promise<boolean> {
  return (await post<{ allowed: boolean }>('may-read', { email, hostname }))?.allowed === true
}

/** Whether this signed-in person may read a council's full findings: an admin, or a linked member. */
export async function canRead(user: User | null, hostname: string): Promise<boolean> {
  if (!user?.email) return false
  if (isAdmin(user)) return true
  return mayRead(user.email, hostname)
}

export interface SiteKey {
  id: number
  hint: string
  label: string
  scopes: string[]
  made_by: string
  created: string
  last_used: string | null
}

/** Site keys for the council's own Drupal site (the insight_vital module). */
export async function siteKeys(
  user: User,
  hostname: string,
  action: 'list' | 'make' | 'revoke' = 'list',
  extra: { label?: string; id?: number } = {},
): Promise<{ keys?: SiteKey[]; made?: { key: string; hint: string }; error?: string } | null> {
  if (!user.email) return null
  return post('site-keys', { email: user.email, hostname, action, ...extra, admin: isAdmin(user) })
}
