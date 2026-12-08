import 'server-only'
import type { CouncilProgress, CouncilSummary, CouncilType, CouncilTypeSummary, Directory, Progress } from './model'

/** Published results, read once an hour. Missing or unreachable = null. */
const BASE = (process.env.VITAL_PUBLIC_BASE_URL || 'https://data.localgovvital.org').replace(/\/$/, '')

async function getJson<T>(path: string, revalidate = 3600): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}/${path}`, { next: { revalidate } })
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
/** Where the checking has got to: rewritten every few minutes. */
export const getProgress = () => getJson<Progress>('progress.json', 300)
export const getCouncilProgress = (hostname: string) => getJson<CouncilProgress>(`councils/${hostname}/progress.json`, 300)
