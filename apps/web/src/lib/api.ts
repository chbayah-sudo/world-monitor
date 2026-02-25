import type { RealityData } from '@/types'
import { getMockRealityData } from './mockData'

/**
 * Fetch real weather + news data for a location via the server-side API route.
 * Falls back to mock data if the API call fails.
 */
export async function fetchRealityData(
  lat: number,
  lon: number,
  name: string,
  cc2: string,   // 2-letter ISO country code (e.g. "US", "JP")
  id: string     // 3-letter ISO country code used as locationId (e.g. "USA", "JPN")
): Promise<RealityData> {
  try {
    const params = new URLSearchParams({
      lat: lat.toFixed(4),
      lon: lon.toFixed(4),
      name,
      cc2,
      id,
    })
    const res = await fetch(`/api/reality?${params.toString()}`)
    if (!res.ok) throw new Error(`API responded ${res.status}`)
    return (await res.json()) as RealityData
  } catch (err) {
    console.warn('[fetchRealityData] Falling back to mock data:', err)
    return getMockRealityData(id, name)
  }
}
