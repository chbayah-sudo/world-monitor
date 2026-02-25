/**
 * deck.gl layer factories — human-avatar icons + cinematic trip trails.
 */

import { ScatterplotLayer, ArcLayer, TextLayer, IconLayer } from '@deck.gl/layers'
import { HeatmapLayer } from '@deck.gl/aggregation-layers'
import { TripsLayer } from '@deck.gl/geo-layers'
import type { Layer } from '@deck.gl/core'
import type {
  MapAgent, SentimentPoint, MobilityPath, EventArc,
  CameraView, LayerType, SimulationParams,
} from '@/types'

type RGBA = [number, number, number, number]

// ─── Archetype colors ─────────────────────────────────────────────────────────
const ARCHETYPE_COLORS: Record<string, RGBA> = {
  professional: [0,   212, 255, 255],
  student:      [167, 139, 250, 255],
  worker:       [251, 191,  36, 255],
  elderly:      [148, 163, 184, 220],
  tourist:      [ 52, 211, 153, 255],
}

const SENTIMENT_COLORS: Record<string, RGBA> = {
  positive: [0,  212, 255, 180],
  neutral:  [100, 110, 160, 140],
  negative: [244,  63,  94, 200],
}

const CATEGORY_COLORS: Record<string, RGBA> = {
  economy:  [245, 158,  11, 180],
  politics: [124,  58, 237, 160],
  weather:  [ 56, 189, 248, 160],
  tech:     [  0, 212, 255, 160],
  conflict: [244,  63,  94, 180],
  social:   [ 52, 211, 153, 160],
  culture:  [251, 146,  60, 160],
}

interface DynamicIcon {
  url: string
  width: number
  height: number
  anchorY: number
}

const ICON_SIZE = 96
const AVATAR_ICON_VERSION = 'v2'
const avatarIconCache = new Map<string, DynamicIcon>()

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function avatarPalette(d: MapAgent): { shell: string; face: string; shirt: string; stroke: string } {
  if (d.state === 'distressed') {
    return { shell: '#45151c', face: '#ffd7c2', shirt: '#f43f5e', stroke: '#ff7b93' }
  }
  if (d.state === 'celebrating') {
    return { shell: '#10382d', face: '#ffe0c7', shirt: '#10b981', stroke: '#48ffd0' }
  }
  if (d.archetype === 'professional') return { shell: '#102a38', face: '#ffe2ca', shirt: '#00d4ff', stroke: '#56f0ff' }
  if (d.archetype === 'student') return { shell: '#261a3f', face: '#ffe1ca', shirt: '#a78bfa', stroke: '#cbb6ff' }
  if (d.archetype === 'worker') return { shell: '#3b2b12', face: '#ffd7bc', shirt: '#f59e0b', stroke: '#ffd16b' }
  if (d.archetype === 'elderly') return { shell: '#2e333f', face: '#ffd9c4', shirt: '#94a3b8', stroke: '#c8d0dd' }
  return { shell: '#103a31', face: '#ffdebf', shirt: '#34d399', stroke: '#88f0cb' }
}

function buildAvatarSvg(d: MapAgent): string {
  const p = avatarPalette(d)
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="shirt" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.shirt}"/>
      <stop offset="100%" stop-color="${p.shell}"/>
    </linearGradient>
    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="rgba(0,0,0,0.45)"/>
    </filter>
  </defs>
  <g filter="url(#shadow)">
    <path d="M22 82c2-14 11-24 26-24s24 10 26 24" fill="none" stroke="${p.stroke}" stroke-width="3" stroke-linecap="round"/>
    <path d="M20 86c0-14 11-26 28-26s28 12 28 26" fill="url(#shirt)" stroke="${p.stroke}" stroke-width="2.4"/>
    <ellipse cx="48" cy="35" rx="16.5" ry="18" fill="${p.face}" stroke="${p.stroke}" stroke-width="2.4"/>
    <path d="M32 30c3-11 11-16 16-16s13 5 16 16v6H32z" fill="${p.shell}" opacity="0.95"/>
    <circle cx="42" cy="36" r="2.2" fill="#0f172a"/>
    <circle cx="54" cy="36" r="2.2" fill="#0f172a"/>
    <path d="M42 44c1.4 1.8 3.6 2.8 6 2.8s4.6-1 6-2.8" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
  </g>
</svg>`.trim()
}

function getAvatarIcon(d: MapAgent): DynamicIcon {
  const key = `${AVATAR_ICON_VERSION}:${d.archetype}:${d.state}`
  const cached = avatarIconCache.get(key)
  if (cached) return cached

  const icon: DynamicIcon = {
    url: svgToDataUrl(buildAvatarSvg(d)),
    width: ICON_SIZE,
    height: ICON_SIZE,
    anchorY: ICON_SIZE * 0.88,
  }
  avatarIconCache.set(key, icon)
  return icon
}

// ─── 1. Sentiment Heatmap ─────────────────────────────────────────────────────
export function buildHeatmapLayer(points: SentimentPoint[], sentimentScore: number): Layer {
  const colorRange: RGBA[] = sentimentScore > 60
    ? [
        [  0, 212, 255,   0], [  0, 180, 230,  70],
        [  0, 150, 210, 130], [ 60, 180, 255, 180],
        [130, 220, 255, 220], [200, 240, 255, 255],
      ]
    : sentimentScore > 40
    ? [
        [100, 100, 200,   0], [140,  90, 170,  60],
        [180,  70, 130, 120], [220,  60,  90, 170],
        [244,  63,  94, 210], [255,  80, 110, 255],
      ]
    : [
        [180,  20,  60,   0], [210,  20,  40,  80],
        [240,  20,  30, 140], [255,  10,  20, 190],
        [255,   0,   0, 230], [255,  80,  80, 255],
      ]

  return new HeatmapLayer({
    id: 'sentiment-heatmap',
    data: points,
    getPosition: (d: SentimentPoint) => [d.lng, d.lat],
    getWeight: (d: SentimentPoint) => d.weight,
    radiusPixels: 70,
    intensity: 1.4,
    threshold: 0.025,
    colorRange,
  })
}

// ─── 2. Animated trip trails (TripsLayer) ────────────────────────────────────
// Vehicle paths → warm amber trails. Pedestrian paths → cool cyan trails.
// As the timeline plays, colored "comet tails" stream through the city.
export function buildTripLayers(paths: MobilityPath[], simTimeSeconds: number): Layer[] {
  const vehiclePaths = paths.filter((p) => p.type === 'vehicle')
  const pedPaths = paths.filter((p) => p.type === 'pedestrian')

  const vehicleLayer = new TripsLayer<MobilityPath>({
    id: 'trips-vehicle',
    data: vehiclePaths,
    getPath: (d) => d.waypoints as [number, number][],
    getTimestamps: (d) => d.timestamps,
    getColor: [251, 191, 36, 220],   // amber — car headlights
    currentTime: simTimeSeconds,
    trailLength: 500,                // 8-minute trail
    widthMinPixels: 2.5,
    capRounded: true,
    jointRounded: true,
    updateTriggers: { currentTime: simTimeSeconds },
  })

  const pedLayer = new TripsLayer<MobilityPath>({
    id: 'trips-pedestrian',
    data: pedPaths,
    getPath: (d) => d.waypoints as [number, number][],
    getTimestamps: (d) => d.timestamps,
    getColor: [0, 212, 255, 160],    // cyan — people flow
    currentTime: simTimeSeconds,
    trailLength: 300,                // 5-minute trail
    widthMinPixels: 1.5,
    capRounded: true,
    updateTriggers: { currentTime: simTimeSeconds },
  })

  return [vehicleLayer, pedLayer]
}

// ─── 3. Agent avatar layer (human icons, not dots) ───────────────────────────
export function buildAvatarLayer(
  agents: MapAgent[],
  onHover: (info: { object?: MapAgent }) => void,
  onClick: (info: { object?: MapAgent }) => void
): Layer {
  return new IconLayer<MapAgent>({
    id: 'agents-avatars',
    data: agents,
    getPosition: (d) => [d.lng, d.lat],
    getIcon: getAvatarIcon,
    getSize: (d) => (d.state === 'distressed' ? 36 : 32),
    sizeUnits: 'pixels',
    sizeScale: 1,
    alphaCutoff: 0.05,
    billboard: true,
    pickable: true,
    onHover,
    onClick,
  })
}

// ─── 4. Animated pulse glow rings under avatars ───────────────────────────────
// Large soft halos — clearly visible at city zoom.
export function buildAvatarGlowLayer(agents: MapAgent[], renderTimeMs: number): Layer {
  // Quantize to 4 Hz so this expensive animated layer does not thrash GPU attrs.
  const pulseTimeSeconds = Math.floor(renderTimeMs / 250) / 4
  const pulse = 0.5 + 0.5 * Math.abs(Math.sin(pulseTimeSeconds * 0.8))
  const baseRadius = 280 + pulse * 120   // 280–400 meters ≈ 30–45px radius at city zoom

  return new ScatterplotLayer<MapAgent>({
    id: 'agents-glow',
    data: agents,
    getPosition: (d) => [d.lng, d.lat],
    getRadius: (d) => d.state === 'distressed' ? baseRadius * 1.5 : baseRadius,
    radiusUnits: 'meters',
    radiusMinPixels: 8,      // intentionally softer to reduce overdraw
    getFillColor: (d) => {
      if (d.state === 'distressed') return [244, 63, 94, 36] as RGBA
      if (d.state === 'celebrating') return [52, 211, 153, 40] as RGBA
      const base = ARCHETYPE_COLORS[d.archetype] ?? ([160, 160, 180, 30] as RGBA)
      return [base[0], base[1], base[2], 22] as RGBA
    },
    getLineColor: (d) => {
      if (d.state === 'distressed') return [244, 63, 94, 120] as RGBA
      const base = ARCHETYPE_COLORS[d.archetype] ?? ([160, 160, 180, 70] as RGBA)
      return [base[0], base[1], base[2], 55] as RGBA
    },
    stroked: true,
    filled: true,
    lineWidthMinPixels: 1.5,
    updateTriggers: { getRadius: pulseTimeSeconds },
  })
}

// ─── 5. Agent name labels (TextLayer) ────────────────────────────────────────
// Shows each agent's first name floating above their dot.
// Visible at both city and street zoom.
export function buildAvatarLabelLayer(agents: MapAgent[]): Layer {
  return new TextLayer<MapAgent>({
    id: 'agents-labels',
    data: agents,
    getPosition: (d) => [d.lng, d.lat],
    getText: (d) => d.name ?? d.archetype.slice(0, 3).toUpperCase(),
    getSize: 11,
    getColor: (d) => {
      const base = ARCHETYPE_COLORS[d.archetype] ?? ([160, 160, 180, 220] as RGBA)
      return [base[0], base[1], base[2], 220] as RGBA
    },
    getPixelOffset: [0, -14],
    fontFamily: "'JetBrains Mono', monospace",
    fontWeight: 700,
    outlineWidth: 3,
    outlineColor: [5, 5, 15, 220],
    characterSet: 'auto',
    billboard: true,
  })
}

// ─── 6. Event Arcs ────────────────────────────────────────────────────────────
export function buildEventArcsLayer(arcs: EventArc[]): Layer {
  return new ArcLayer<EventArc>({
    id: 'event-arcs',
    data: arcs,
    getSourcePosition: (d) => d.sourcePosition,
    getTargetPosition: (d) => d.targetPosition,
    getSourceColor: (d) =>
      SENTIMENT_COLORS[d.sentiment] ?? ([150, 150, 200, 150] as RGBA),
    getTargetColor: (d) =>
      CATEGORY_COLORS[d.category] ?? ([150, 150, 200, 150] as RGBA),
    getWidth: (d) => Math.max(1.5, d.intensity * 5),
    greatCircle: true,
    widthUnits: 'pixels',
  })
}

// ─── 7. Event pulse rings (world/country zoom) ────────────────────────────────
export function buildEventPulseLayer(arcs: EventArc[], simTimeSeconds: number): Layer {
  const pulseFactor = 0.5 + 0.5 * Math.abs(Math.sin(simTimeSeconds * 0.3))

  return new ScatterplotLayer<EventArc>({
    id: 'event-pulses',
    data: arcs,
    getPosition: (d) => d.sourcePosition,
    getRadius: (d) => 3000 + d.intensity * 8000 * pulseFactor,
    radiusUnits: 'meters',
    getFillColor: (d) => {
      const c = CATEGORY_COLORS[d.category] ?? ([150, 150, 200, 60] as RGBA)
      return [c[0], c[1], c[2], Math.round(35 * d.intensity)] as RGBA
    },
    getLineColor: (d) => {
      const c = CATEGORY_COLORS[d.category] ?? ([150, 150, 200, 100] as RGBA)
      return [c[0], c[1], c[2], Math.round(90 * d.intensity)] as RGBA
    },
    stroked: true,
    filled: true,
    lineWidthMinPixels: 1.5,
    updateTriggers: { getRadius: simTimeSeconds },
  })
}

// ─── Layer set builder ────────────────────────────────────────────────────────
export interface LayerSetOptions {
  cameraView: CameraView
  activeLayers: Set<LayerType>
  agents: MapAgent[]
  sentimentPoints: SentimentPoint[]
  mobilityPaths: MobilityPath[]
  eventArcs: EventArc[]
  sentimentScore: number
  simTimeSeconds: number
  renderTimeMs: number
  params: SimulationParams
  onAgentHover: (info: { object?: MapAgent }) => void
  onAgentClick: (info: { object?: MapAgent }) => void
}

export function buildLayerSet(opts: LayerSetOptions): Layer[] {
  const layers: Layer[] = []
  const {
    cameraView, activeLayers, agents, sentimentPoints, mobilityPaths, eventArcs,
    sentimentScore, simTimeSeconds, renderTimeMs,
    onAgentHover, onAgentClick,
  } = opts

  const renderAgents =
    cameraView === 'street'
      ? agents.slice(0, 72)
      : cameraView === 'city'
      ? agents.slice(0, 50)
      : []

  // ── Background sentiment heatmap (world → city) ──────────────────────────
  if (activeLayers.has('sentiment') && cameraView !== 'street' && sentimentPoints.length > 0) {
    layers.push(buildHeatmapLayer(sentimentPoints, sentimentScore))
  }

  // ── Event arcs + pulses (world + country) ────────────────────────────────
  if (activeLayers.has('news') && (cameraView === 'world' || cameraView === 'country') && eventArcs.length > 0) {
    layers.push(buildEventPulseLayer(eventArcs, simTimeSeconds))
    layers.push(buildEventArcsLayer(eventArcs))
  }

  // ── Animated trip trails — the cinematic layer (city + street) ───────────
  // Colored comet-tails stream through the city showing real-time movement.
  if (
    activeLayers.has('mobility') &&
    (cameraView === 'city' || cameraView === 'street') &&
    mobilityPaths.length > 0
  ) {
    layers.push(...buildTripLayers(mobilityPaths, simTimeSeconds))
  }

  // ── Agent avatars + glow (city/street) ────────────────────────────────────
  if ((cameraView === 'city' || cameraView === 'street') && renderAgents.length > 0) {
    if (activeLayers.has('risk')) {
      layers.push(buildAvatarGlowLayer(renderAgents, renderTimeMs))
    }
    layers.push(buildAvatarLayer(renderAgents, onAgentHover, onAgentClick))
  }

  // ── Name labels — only at street and capped to reduce clutter/perf ────────
  if (cameraView === 'street' && renderAgents.length > 0) {
    layers.push(buildAvatarLabelLayer(renderAgents.slice(0, 44)))
  }

  return layers
}
