import { isHostname } from '@/lib/model'

/**
 * The API the insight_vital Drupal module calls: a council's own site reads
 * its findings and asks for rechecks with the site key it made in its
 * council area (Authorization: Bearer lgv_...). The key is checked behind
 * this server; nothing here works without one.
 */
export const dynamic = 'force-dynamic'

const BASE = (process.env.API_BASE_URL || '').replace(/\/$/, '')
const ACTIONS: Record<string, 'GET' | 'POST'> = { connect: 'GET', report: 'GET', page: 'GET', changed: 'POST', check: 'POST' }
const MAX_BODY = 100_000

type Ctx = { params: Promise<{ hostname: string; action: string }> }

function answer(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
}

async function forward(request: Request, ctx: Ctx, method: 'GET' | 'POST'): Promise<Response> {
  const { hostname, action } = await ctx.params
  if (!isHostname(hostname) || ACTIONS[action] !== method) return answer({ error: 'Not found.' }, 404)
  const key = /^Bearer\s+(lgv_[0-9a-f]{40})$/.exec(request.headers.get('authorization') ?? '')?.[1]
  if (!key) return answer({ error: 'Send your site key as Authorization: Bearer lgv_…' }, 401)
  if (!BASE || !process.env.API_TOKEN) return answer({ error: 'The API is not switched on yet.' }, 503)

  const target = new URL(`${BASE}/api/vital/v1/sites/${hostname}/${action}`)
  if (action === 'page') {
    for (const p of new URL(request.url).searchParams.getAll('path').slice(0, 10)) target.searchParams.append('path[]', p)
  }
  let body: string | undefined
  if (method === 'POST') {
    body = await request.text()
    if (body.length > MAX_BODY) return answer({ error: 'Too much in one request.' }, 413)
  }
  try {
    const res = await fetch(target, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-Vital-Token': process.env.API_TOKEN, 'X-Insight-Key': key },
      body,
      cache: 'no-store',
    })
    return answer(await res.json(), res.status)
  } catch {
    return answer({ error: 'The findings could not be reached. Try again later.' }, 502)
  }
}

export function GET(request: Request, ctx: Ctx) {
  return forward(request, ctx, 'GET')
}

export function POST(request: Request, ctx: Ctx) {
  return forward(request, ctx, 'POST')
}
