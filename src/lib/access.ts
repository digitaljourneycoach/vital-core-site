/**
 * Which pages anyone can open while the site is "signed-in" (the restricted
 * launch). Everything else needs a signed-in account. With SITE_ACCESS=public
 * every page is open.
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

export function isOpenPath(pathname: string): boolean {
  if (OPEN_PATHS.includes(pathname)) return true
  return pathname.startsWith('/auth/') || pathname.startsWith('/brand/') || /^\/[^/]+\.(ico|png|svg|txt|xml|webmanifest)$/.test(pathname)
}

export function siteIsPublic(env: Record<string, string | undefined> = process.env): boolean {
  return (env.SITE_ACCESS ?? 'signed-in').trim() === 'public'
}
