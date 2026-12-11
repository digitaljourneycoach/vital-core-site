/**
 * SITE_ACCESS, the three stages of the launch:
 *   private    every page needs a signed-in account (the default)
 *   signed-in  the product pages below are open; results need an account
 *   public     every page is open (the account area still needs one)
 */
export type SiteAccess = 'private' | 'signed-in' | 'public'

export function siteAccess(env: Record<string, string | undefined> = process.env): SiteAccess {
  const value = (env.SITE_ACCESS ?? '').trim()
  return value === 'public' || value === 'signed-in' ? value : 'private'
}

/**
 * Pages anyone can open while the site is "signed-in".
 */
export const OPEN_PATHS = [
  '/',
  '/about',
  '/how-we-check',
  '/checker',
  '/register',
  '/subscribe',
  '/accessibility',
  '/privacy',
  '/signed-in-only',
]

/** Sign-in routes, the Drupal module API (it checks its own site key), the brand files and icons: open whatever the stage, so the login can work. */
export function isAlwaysOpen(pathname: string): boolean {
  return pathname.startsWith('/auth/') || pathname.startsWith('/api/drupal/') || pathname.startsWith('/brand/') || pathname === '/signed-in-only' || /^\/[^/]+\.(ico|png|svg|txt|xml|webmanifest)$/.test(pathname)
}

export function isOpenPath(pathname: string, access: SiteAccess = 'signed-in'): boolean {
  if (isAlwaysOpen(pathname)) return true
  if (access === 'private') return false
  return OPEN_PATHS.includes(pathname)
}

/**
 * Automated accessibility checks of this site may pass the launch lock with
 * `x-site-check: <SITE_CHECK_TOKEN>`. It opens what a signed-out visitor
 * would see once the site is public, never the account area, and does
 * nothing while the token is unset or shorter than 32 characters.
 */
export const SITE_CHECK_HEADER = 'x-site-check'

export function siteCheckAllowed(given: string | null | undefined, env: Record<string, string | undefined> = process.env): boolean {
  const expected = (env.SITE_CHECK_TOKEN ?? '').trim()
  if (expected.length < 32 || typeof given !== 'string') return false
  const a = new TextEncoder().encode(given)
  const b = new TextEncoder().encode(expected)
  let diff = a.length ^ b.length
  for (let i = 0; i < b.length; i++) diff |= (a[i] ?? 0) ^ b[i]
  return diff === 0
}

export function siteIsPublic(env: Record<string, string | undefined> = process.env): boolean {
  return siteAccess(env) === 'public'
}

/**
 * People who may read every council's full findings: ADMIN_EMAILS, a comma
 * or space separated list. Only a verified email counts.
 */
export function adminEmails(raw: string | undefined = process.env.ADMIN_EMAILS): string[] {
  return (raw ?? '').split(/[\s,]+/).map((e) => e.trim().toLowerCase()).filter((e) => e.includes('@'))
}

export function isAdmin(user: { email?: string; email_verified?: boolean } | null | undefined, raw?: string): boolean {
  if (!user?.email || user.email_verified !== true) return false
  return adminEmails(raw).includes(user.email.toLowerCase())
}
