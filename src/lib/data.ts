import 'server-only'
import type { CouncilSummary, CouncilType, CouncilTypeSummary, Directory } from './model'

/** Published results, read once an hour. Missing or unreachable = null. */
const BASE = (process.env.VITAL_PUBLIC_BASE_URL || 'https://data.localgovvital.org').replace(/\/$/, '')

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}/${path}`, { next: { revalidate: 3600 } })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export const dataUrl = (path: string) => `${BASE}/${path}`
export const getDirectory = () => getJson<Directory>('directory/index.json')
export const getCouncilType = (type: CouncilType) => getJson<CouncilTypeSummary>(`directory/types/${type}.json`)
export const getCouncil = (hostname: string) => getJson<CouncilSummary>(`councils/${hostname}/latest.json`)
