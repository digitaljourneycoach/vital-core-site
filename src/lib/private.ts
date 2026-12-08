import 'server-only'
import { AwsClient } from 'aws4fetch'
import type { PageIndex, Severity } from './model'

/** Full findings, read with a read-only token. Only for people mayRead() allows. */
const endpoint = (process.env.VITAL_PRIVATE_R2_ENDPOINT || '').replace(/\/$/, '')
const bucket = process.env.VITAL_PRIVATE_R2_BUCKET || 'vital-private'
const client =
  endpoint && process.env.VITAL_PRIVATE_R2_ACCESS_KEY_ID && process.env.VITAL_PRIVATE_R2_SECRET_ACCESS_KEY
    ? new AwsClient({
        accessKeyId: process.env.VITAL_PRIVATE_R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.VITAL_PRIVATE_R2_SECRET_ACCESS_KEY,
        service: 's3',
        region: 'auto',
      })
    : null

export interface Rule {
  rule: string
  impact: Severity
  help: string
  help_url: string
  tags: string[]
  pages: number
  instances: number
  sample_pages: string[]
}

export interface Findings {
  hostname: string
  cycle: string
  built: string
  pages_checked: number
  pages_audited: number
  pages_blocked: number
  access: 'ok' | 'partial' | 'blocked' | 'not-scanned'
  issue_types: Record<Severity, number>
  rules: Rule[]
}

export interface Summary {
  headline: string
  summary: string
  fix_first: { rule: string; title: string; why: string; who: string; how: string; likely_template: boolean }[]
  progress: string
  cycle: string
}

async function get<T>(key: string): Promise<T | null> {
  if (!client) return null
  try {
    const res = await client.fetch(`${endpoint}/${bucket}/${key}`, { cache: 'no-store' } as RequestInit)
    return res.ok ? ((await res.json()) as T) : null
  } catch {
    return null
  }
}

export const getFindings = (hostname: string) => get<Findings>(`councils/${hostname}/latest.json`)
export const getSummary = (hostname: string) => get<Summary>(`summaries/${hostname}/latest.json`)
export const getPageIndex = (hostname: string) => get<PageIndex>(`councils/${hostname}/pages.json`)

/** A page record or screenshot, only under the council's own keys. */
const ownKey = (hostname: string, key: string, prefix: 'pages' | 'shots') =>
  key.startsWith(`${prefix}/${hostname}/`) && !key.includes('..')

export async function getPageRecord(hostname: string, key: string): Promise<unknown | null> {
  return ownKey(hostname, key, 'pages') ? get<unknown>(key) : null
}

export async function getScreenshot(hostname: string, key: string): Promise<ArrayBuffer | null> {
  if (!client || !ownKey(hostname, key, 'shots')) return null
  try {
    const res = await client.fetch(`${endpoint}/${bucket}/${key}`, { cache: 'no-store' } as RequestInit)
    return res.ok ? await res.arrayBuffer() : null
  } catch {
    return null
  }
}
