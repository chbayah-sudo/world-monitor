import type { Map as MapboxMap } from 'mapbox-gl'
import type { CameraView } from '@/types'

// ─── Camera configs per zoom level ────────────────────────────────────────────
export const CAMERA_CONFIGS: Record<CameraView, {
  zoom: number; pitch: number; bearing: number; duration: number; curve: number
}> = {
  world:   { zoom: 2.1,  pitch: 0,  bearing: 0,   duration: 1200, curve: 1.2 },
  country: { zoom: 5.5,  pitch: 22, bearing: -5,  duration: 1800, curve: 1.4 },
  city:    { zoom: 12.5, pitch: 52, bearing: -18, duration: 3000, curve: 1.6 },
  street:  { zoom: 16.5, pitch: 68, bearing: 25,  duration: 2400, curve: 1.3 },
}

// ─── Derive camera view from current zoom ─────────────────────────────────────
export function getCameraView(zoom: number): CameraView {
  if (zoom < 4)  return 'world'
  if (zoom < 9)  return 'country'
  if (zoom < 14) return 'city'
  return 'street'
}

// ─── Cinematic fly-to ─────────────────────────────────────────────────────────
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function cinematicFlyTo(
  map: MapboxMap,
  coords: [number, number],
  view: CameraView
) {
  const cfg = CAMERA_CONFIGS[view]
  map.flyTo({
    center: coords,
    zoom: cfg.zoom,
    pitch: cfg.pitch,
    bearing: cfg.bearing,
    duration: cfg.duration,
    curve: cfg.curve,
    essential: true,
    easing: easeInOutCubic,
  })
}

// ─── Time-of-day lighting ─────────────────────────────────────────────────────
export function applyTimeOfDay(map: MapboxMap, timeSeconds: number) {
  const hour = timeSeconds / 3600
  const preset =
    hour >= 5 && hour < 9  ? 'dawn'  :
    hour >= 9 && hour < 17 ? 'day'   :
    hour >= 17 && hour < 20 ? 'dusk' :
    'night'

  try {
    map.setConfigProperty('basemap', 'lightPreset', preset)
  } catch {
    // Standard style not loaded yet — ignore
  }
}

// ─── Broadcast (auto-orbit) mode ──────────────────────────────────────────────
let broadcastFrame: number | null = null
let broadcastStartTime: number | null = null
let broadcastCenter: [number, number] = [0, 0]

export function startBroadcastMode(map: MapboxMap, center: [number, number]) {
  stopBroadcastMode()
  broadcastCenter = center
  broadcastStartTime = performance.now()

  const orbit = (now: number) => {
    if (broadcastStartTime === null) return
    const elapsed = (now - broadcastStartTime) / 1000 // seconds
    const bearing = (elapsed * 4) % 360              // 4 deg/s = 90s full orbit
    const pitch = 50 + Math.sin((elapsed / 20) * Math.PI) * 12   // gentle pitch sway

    map.jumpTo({ center: broadcastCenter, bearing, pitch, zoom: 12.5 })
    broadcastFrame = requestAnimationFrame(orbit)
  }

  broadcastFrame = requestAnimationFrame(orbit)
}

export function stopBroadcastMode() {
  if (broadcastFrame !== null) {
    cancelAnimationFrame(broadcastFrame)
    broadcastFrame = null
    broadcastStartTime = null
  }
}

export function isBroadcasting() {
  return broadcastFrame !== null
}
