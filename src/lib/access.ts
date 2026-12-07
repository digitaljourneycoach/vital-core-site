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

/** Sign-in routes, the brand files and icons: open whatever the stage, so the login can work. */
export function isAlwaysOpen(pathname: string): boolean {
  return pathname.startsWith('/auth/') || pathname.startsWith('/brand/') || pathname === '/signed-in-only' || /^\/[^/]+\.(ico|png|svg|txt|xml|webmanifest)$/.test(pathname)
}

export function isOpenPath(pathname: string, access: SiteAccess = 'signed-in'): boolean {
  if (isAlwaysOpen(pathname)) return true
  if (access === 'private') return false
  return OPEN_PATHS.includes(pathname)
}

export function siteIsPublic(env: Record<string, string | undefined> = process.env): boolean {
  return siteAccess(env) === 'public'
}
