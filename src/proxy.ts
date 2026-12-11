import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { auth0 } from '@/lib/auth0'
import { SITE_CHECK_HEADER, isOpenPath, siteAccess, siteCheckAllowed } from '@/lib/access'

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  // Auth0's own routes (/auth/login, /auth/callback, /auth/logout ...).
  const authResponse = auth0 ? await auth0.middleware(request) : null
  if (pathname.startsWith('/auth/')) {
    return authResponse ?? NextResponse.redirect(new URL('/signed-in-only', request.url))
  }

  const access = siteAccess()
  const needsAccount = pathname.startsWith('/account')
  if ((access === 'public' && !needsAccount) || isOpenPath(pathname, access)) {
    return authResponse ?? NextResponse.next()
  }
  if (!needsAccount && siteCheckAllowed(request.headers.get(SITE_CHECK_HEADER))) {
    return authResponse ?? NextResponse.next()
  }

  const session = auth0 ? await auth0.getSession(request) : null
  if (session) {
    return authResponse ?? NextResponse.next()
  }
  if (!auth0) {
    return NextResponse.redirect(new URL('/signed-in-only', request.url))
  }
  const login = new URL('/auth/login', request.url)
  login.searchParams.set('returnTo', pathname + search)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt).*)'],
}
