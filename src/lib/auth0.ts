import { Auth0Client } from '@auth0/nextjs-auth0/server'

/** Auth0 is optional until its settings exist; without them no one can sign in. */
export const authConfigured = Boolean(
  process.env.AUTH0_DOMAIN && process.env.AUTH0_CLIENT_ID && process.env.AUTH0_CLIENT_SECRET && process.env.AUTH0_SECRET,
)

export const auth0 = authConfigured
  ? new Auth0Client({
      authorizationParameters: { scope: 'openid profile email' },
    })
  : null

export interface User {
  name?: string
  email?: string
  email_verified?: boolean
}

export async function currentUser(): Promise<User | null> {
  if (!auth0) return null
  try {
    const session = await auth0.getSession()
    return (session?.user as User | undefined) ?? null
  } catch {
    return null
  }
}
