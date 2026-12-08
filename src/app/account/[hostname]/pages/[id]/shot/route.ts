import { mayRead } from '@/lib/api'
import { currentUser } from '@/lib/auth0'
import { isHostname } from '@/lib/model'
import { getPageIndex, getScreenshot } from '@/lib/private'

export const dynamic = 'force-dynamic'

/** The page's screenshot, for the council's own people only. */
export async function GET(_req: Request, { params }: { params: Promise<{ hostname: string; id: string }> }) {
  const { hostname, id } = await params
  if (!isHostname(hostname) || !/^[a-f0-9]{40}$/.test(id)) return new Response('Not found', { status: 404 })
  const user = await currentUser()
  if (!user?.email || !(await mayRead(user.email, hostname))) return new Response('Not allowed', { status: 403 })
  const page = (await getPageIndex(hostname))?.page_list.find((p) => p.id === id)
  const bytes = page?.shot_key ? await getScreenshot(hostname, page.shot_key) : null
  if (!bytes) return new Response('Not found', { status: 404 })
  return new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=600' } })
}
