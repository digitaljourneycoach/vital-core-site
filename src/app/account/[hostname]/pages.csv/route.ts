import { mayRead } from '@/lib/api'
import { currentUser } from '@/lib/auth0'
import { filterPages, isHostname, pagesCsv } from '@/lib/model'
import { getPageIndex } from '@/lib/private'

export const dynamic = 'force-dynamic'

export async function GET(_req: Request, { params }: { params: Promise<{ hostname: string }> }) {
  const { hostname } = await params
  if (!isHostname(hostname)) return new Response('Not found', { status: 404 })
  const user = await currentUser()
  if (!user?.email || !(await mayRead(user.email, hostname))) return new Response('Not allowed', { status: 403 })
  const index = await getPageIndex(hostname)
  if (!index) return new Response('No pages checked yet', { status: 404 })
  const day = new Date().toISOString().slice(0, 10)
  return new Response(pagesCsv(filterPages(index.page_list, {})), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${hostname}_${day}_pages.csv"`,
      'cache-control': 'private, no-store',
    },
  })
}
