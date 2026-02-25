'use client'

import { useCallback, useRef, useEffect, useState } from 'react'
import Map, {
  Source,
  Layer,
  type MapRef,
  type MapMouseEvent,
  type LayerProps,
} from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MapboxOverlay } from '@deck.gl/mapbox'
import { useWorldStore } from '@/store/worldStore'
import {
  getMockPersonas,
  createLocationFromFeature,
  generateAgents,
  generateSentimentPoints,
  generateMobilityPaths,
  generateEventArcs,
  getMockRealityData,
  tickAgents,
} from '@/lib/mockData'
import { fetchRealityData } from '@/lib/api'
import {
  getCameraView,
  cinematicFlyTo,
  applyTimeOfDay,
  startBroadcastMode,
  stopBroadcastMode,
} from './CameraController'
import { DeckOverlay } from './DeckOverlay'
import { buildLayerSet } from './layers'
import type { EventArc, LayerType, MapAgent } from '@/types'

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
const AGENT_TICK_MS  = 1400       // lower churn on agent updates
const LAYER_BUILD_MS = 1000 / 10  // cap deck updates to 10 Hz
const DEMO_BOOT_DELAY_MS = 3000

const SF_DEMO = {
  isoA3: 'USA',
  isoA2: 'US',
  name: 'San Francisco',
  center: [-122.4194, 37.7749] as [number, number],
  majorRoad: [-122.4058, 37.7879] as [number, number], // Market St / Embarcadero corridor
}

const COUNTRIES_GEOJSON =
  'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_admin_0_countries.geojson'

const OVERLAY_DENSITY = {
  high:   { agents: 56, sentiment: 52, mobility: 96 },
  medium: { agents: 40, sentiment: 38, mobility: 72 },
  low:    { agents: 28, sentiment: 26, mobility: 48 },
} as const

interface LocationSelection {
  isoA3: string
  isoA2: string
  name: string
  coords: [number, number]
}

// ─── Country Layer Styles ─────────────────────────────────────────────────────
const countriesFillLayer: LayerProps = {
  id: 'countries-fill',
  type: 'fill',
  source: 'countries',
  paint: {
    'fill-color': [
      'case',
      ['boolean', ['feature-state', 'selected'], false], 'rgba(0, 212, 255, 0.12)',
      ['boolean', ['feature-state', 'hover'], false],    'rgba(0, 212, 255, 0.06)',
      'rgba(0, 0, 0, 0)',
    ],
  },
}

const countriesLineLayer: LayerProps = {
  id: 'countries-line',
  type: 'line',
  source: 'countries',
  paint: {
    'line-color': [
      'case',
      ['boolean', ['feature-state', 'selected'], false], '#00d4ff',
      ['boolean', ['feature-state', 'hover'], false],    'rgba(0, 212, 255, 0.5)',
      'rgba(60, 80, 140, 0.3)',
    ],
    'line-width': [
      'case',
      ['boolean', ['feature-state', 'selected'], false], 1.8,
      ['boolean', ['feature-state', 'hover'], false],    1.2,
      0.4,
    ],
  },
}

const countriesGlowLayer: LayerProps = {
  id: 'countries-glow',
  type: 'line',
  source: 'countries',
  paint: {
    'line-color': [
      'case',
      ['boolean', ['feature-state', 'selected'], false], 'rgba(0, 212, 255, 0.1)',
      'rgba(0, 0, 0, 0)',
    ],
    'line-width': 10,
    'line-blur': 8,
  },
}

export function WorldMap() {
  const [mapLoaded, setMapLoaded] = useState(false)
  const mapRef = useRef<MapRef>(null)
  const overlayRef = useRef<MapboxOverlay | null>(null)
  const hoveredIdRef = useRef<string | number | null>(null)
  const selectedIdRef = useRef<string | number | null>(null)
  const eventArcsRef = useRef<EventArc[]>([])
  const lastAgentTickRef = useRef<number>(0)
  const lastTimeOfDayRef = useRef<number>(0)
  const lastLayerBuildRef = useRef<number>(0)
  const loadRequestRef = useRef<number>(0)
  const bootTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const bootDoneRef = useRef(false)

  // ── Only subscribe to state that drives JSX re-renders ─────────────────────
  // timelinePosition, agents, sentimentPoints, mobilityPaths are intentionally
  // excluded — they are read via getState() inside the RAF loop so WorldMap
  // never re-renders on 60 fps timeline ticks or 1 Hz agent ticks.
  const {
    setSelectedLocation,
    setRealityData,
    setPersonas,
    setLoading,
    setCameraView,
    setAgents,
    setSentimentPoints,
    setMobilityPaths,
    setSelectedAgent,
    simulationParams,
    selectedLocation,
    realityData,
    quality,
  } = useWorldStore()

  // Sync initial cameraView with world startup
  useEffect(() => {
    setCameraView('world')
  }, [setCameraView])

  // ── Map load: configure Standard style ─────────────────────────────────────
  const handleLoad = useCallback(() => {
    setMapLoaded(true)
    const map = mapRef.current?.getMap()
    if (!map) return

    const ensure3D = () => {
      try {
        if (map.getLayer('wsim-3d-buildings')) return

        const style = map.getStyle()
        const sources = (style?.sources ?? {}) as Record<string, { type?: string }>
        const vectorSourceId = Object.keys(sources).find((id) => sources[id]?.type === 'vector')
        if (!vectorSourceId) return

        const layers = style?.layers ?? []
        const hasBuildingSourceLayer = layers.some(
          (l) =>
            (l as { source?: string }).source === vectorSourceId &&
            (l as { 'source-layer'?: string })['source-layer'] === 'building'
        )
        if (!hasBuildingSourceLayer) return

        const labelLayerId = layers.find(
          (l) => l.type === 'symbol' && (l.layout as Record<string, unknown>)?.['text-field']
        )?.id

        map.addLayer(
          {
            id: 'wsim-3d-buildings',
            source: vectorSourceId,
            'source-layer': 'building',
            filter: ['==', ['get', 'extrude'], 'true'],
            type: 'fill-extrusion',
            minzoom: 13,
            paint: {
              'fill-extrusion-color': [
                'interpolate',
                ['linear'],
                ['get', 'height'],
                0, 'rgba(110,130,180,0.35)',
                80, 'rgba(90,120,190,0.45)',
                240, 'rgba(0,212,255,0.65)',
              ],
              'fill-extrusion-height': ['get', 'height'],
              'fill-extrusion-base': ['coalesce', ['get', 'min_height'], 0],
              'fill-extrusion-opacity': 0.88,
            },
          },
          labelLayerId
        )
      } catch {}
    }
    try {
      map.setConfigProperty('basemap', 'lightPreset', 'night')
      map.setConfigProperty('basemap', 'show3dObjects', true)
      map.setConfigProperty('basemap', 'showPointOfInterestLabels', false)
      map.setConfigProperty('basemap', 'showTransitLabels', false)
      // Use Standard style controls for stable 3D (buildings + terrain where supported).
      try { map.setConfigProperty('basemap', 'showTerrain', true) } catch {}
    } catch {
      // standard style config not available — silently ignore
    }
    ensure3D()
    map.once('styledata', ensure3D)
  }, [setMapLoaded])

  // ── Capture overlay instance (called once by DeckOverlay on mount) ──────────
  const handleOverlayReady = useCallback((overlay: MapboxOverlay) => {
    overlayRef.current = overlay
  }, [])

  // ── Keep eventArcs ref in sync when location / data changes ────────────────
  useEffect(() => {
    if (!selectedLocation) {
      eventArcsRef.current = []
      return
    }
    eventArcsRef.current = generateEventArcs(
      selectedLocation.coordinates,
      selectedLocation.id
    )
  }, [selectedLocation, realityData]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Agent click / hover (stable, not in RAF dep array) ─────────────────────
  const handleAgentHover = useCallback((_info: { object?: MapAgent }) => {}, [])
  const handleAgentClick = useCallback(
    (info: { object?: MapAgent }) => {
      if (info.object) setSelectedAgent(info.object)
    },
    [setSelectedAgent]
  )

  // ── Shared location selection flow (map click + spotlight quick-jump) ─────
  const selectLocation = useCallback(
    async ({ isoA3, isoA2, name, coords }: LocationSelection) => {
      const map = mapRef.current?.getMap()
      if (!map) return

      if (selectedIdRef.current !== null) {
        try {
          map.setFeatureState({ source: 'countries', id: selectedIdRef.current }, { selected: false })
        } catch {}
      }

      selectedIdRef.current = isoA3
      if (map.getLayer('countries-fill')) {
        try {
          map.setFeatureState({ source: 'countries', id: isoA3 }, { selected: true })
        } catch {}
      }

      const density = OVERLAY_DENSITY[quality]
      const requestId = ++loadRequestRef.current

      const location = createLocationFromFeature(isoA3, name, coords)
      setSelectedLocation(location)
      setLoading(true)
      setPersonas(getMockPersonas(isoA3, name, simulationParams))

      // Populate overlay data immediately from mock
      const mockData = getMockRealityData(isoA3, name)
      setAgents(generateAgents(isoA3, coords, simulationParams, density.agents))
      setSentimentPoints(
        generateSentimentPoints(coords, mockData.sentimentScore, mockData.riskScore, density.sentiment)
      )
      setMobilityPaths(generateMobilityPaths(coords, mockData.trafficIndex, density.mobility))

      // Cinematic fly-in: world/country → city
      cinematicFlyTo(map, coords, 'country')
      setTimeout(() => cinematicFlyTo(map, coords, 'city'), 1600)

      // Fetch real API data
      const data = await fetchRealityData(coords[1], coords[0], name, isoA2, isoA3)
      if (requestId !== loadRequestRef.current) return

      setRealityData(isoA3, data)
      setLoading(false)
      setSentimentPoints(
        generateSentimentPoints(coords, data.sentimentScore, data.riskScore, density.sentiment)
      )
      setMobilityPaths(generateMobilityPaths(coords, data.trafficIndex, density.mobility))
    },
    [
      quality,
      setAgents,
      setLoading,
      setMobilityPaths,
      setPersonas,
      setRealityData,
      setSelectedLocation,
      setSentimentPoints,
      simulationParams,
    ]
  )

  // ── Demo boot: globe for 3s, then auto-focus SF major-road corridor ───────
  useEffect(() => {
    if (!mapLoaded || bootDoneRef.current || selectedLocation) return

    bootTimerRef.current = setTimeout(() => {
      bootDoneRef.current = true
      void selectLocation({
        isoA3: SF_DEMO.isoA3,
        isoA2: SF_DEMO.isoA2,
        name: SF_DEMO.name,
        coords: SF_DEMO.center,
      })

      setTimeout(() => {
        const map = mapRef.current?.getMap()
        if (!map) return
        map.flyTo({
          center: SF_DEMO.majorRoad,
          zoom: 16.25,
          pitch: 74,
          bearing: 22,
          duration: 1900,
          essential: true,
        })
        setCameraView('street')
      }, 2600)
    }, DEMO_BOOT_DELAY_MS)

    return () => {
      if (bootTimerRef.current) {
        clearTimeout(bootTimerRef.current)
        bootTimerRef.current = null
      }
    }
  }, [mapLoaded, selectedLocation, selectLocation, setCameraView])

  // ── RAF loop: agent tick + deck.gl layers + time-of-day ────────────────────
  // This runs independently of React renders. All hot-path data is read via
  // useWorldStore.getState() — zero React subscriptions, zero re-renders.
  useEffect(() => {
    let rafId: number

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick)
      const overlay = overlayRef.current
      if (!overlay) return

      const state = useWorldStore.getState()

      // Time-of-day light preset (throttled to ~1 Hz — Mapbox ignores same value)
      if (now - lastTimeOfDayRef.current > 1000) {
        const map = mapRef.current?.getMap()
        if (map) {
          try { applyTimeOfDay(map, state.timelinePosition) } catch {}
          lastTimeOfDayRef.current = now
        }
      }

      // Agent tick at 1 Hz
      if (now - lastAgentTickRef.current >= AGENT_TICK_MS && state.agents.length > 0) {
        const updated = tickAgents(state.agents, state.timelinePosition, state.simulationParams)
        setAgents(updated)
        lastAgentTickRef.current = now
      }

      // Cap expensive layer rebuild + setProps to ~12 Hz.
      if (now - lastLayerBuildRef.current < LAYER_BUILD_MS) return

      // Build deck.gl layers and push directly — no React state, no useMemo
      const safeActiveLayers =
        state.activeLayers instanceof Set
          ? state.activeLayers
          : new Set<LayerType>(['news', 'weather', 'economy'])

      const layers = buildLayerSet({
        cameraView: state.cameraView,
        activeLayers: safeActiveLayers,
        agents: state.agents,
        sentimentPoints: state.sentimentPoints,
        mobilityPaths: state.mobilityPaths,
        eventArcs: eventArcsRef.current,
        sentimentScore: state.selectedLocation
          ? (state.realityData[state.selectedLocation.id]?.sentimentScore ?? 60)
          : 60,
        simTimeSeconds: state.timelinePosition,
        renderTimeMs: now,
        params: state.simulationParams,
        onAgentHover: handleAgentHover,
        onAgentClick: handleAgentClick,
      })

      overlay.setProps({ layers })
      lastLayerBuildRef.current = now
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [setAgents, handleAgentHover, handleAgentClick]) // all stable refs

  // ── Hover ───────────────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e: MapMouseEvent) => {
    const map = mapRef.current?.getMap()
    if (!map || !map.getLayer('countries-fill')) return
    const features = map.queryRenderedFeatures(e.point, { layers: ['countries-fill'] })

    if (hoveredIdRef.current !== null) {
      map.setFeatureState({ source: 'countries', id: hoveredIdRef.current }, { hover: false })
    }

    if (features.length > 0) {
      const id = features[0].id
      if (id != null) {
        hoveredIdRef.current = id
        map.setFeatureState({ source: 'countries', id }, { hover: true })
        map.getCanvas().style.cursor = 'pointer'
      }
    } else {
      hoveredIdRef.current = null
      map.getCanvas().style.cursor = ''
    }
  }, [])

  // ── Click → select + load data ──────────────────────────────────────────────
  const handleClick = useCallback(
    async (e: MapMouseEvent) => {
      bootDoneRef.current = true
      if (bootTimerRef.current) {
        clearTimeout(bootTimerRef.current)
        bootTimerRef.current = null
      }

      const map = mapRef.current?.getMap()
      if (!map) return

      const features = map.getLayer('countries-fill')
        ? map.queryRenderedFeatures(e.point, { layers: ['countries-fill'] })
        : []

      if (features.length > 0) {
        const feature = features[0]
        const props = feature.properties ?? {}
        const isoA3 = String(props.iso_a3 ?? props.ADM0_A3 ?? feature.id ?? 'UNK')
        const isoA2 = String(props.iso_a2 ?? '').slice(0, 2)
        const name: string = props.name ?? props.NAME ?? 'Unknown'
        const coords: [number, number] = [e.lngLat.lng, e.lngLat.lat]
        await selectLocation({ isoA3, isoA2, name, coords })
      } else {
        loadRequestRef.current += 1
        setSelectedLocation(null)
        setLoading(false)
        setAgents([])
        setSentimentPoints([])
        setMobilityPaths([])
        selectedIdRef.current = null
      }
    },
    [
      selectLocation,
      setAgents,
      setLoading,
      setMobilityPaths,
      setSelectedLocation,
      setSentimentPoints,
    ]
  )

  const handleMouseLeave = useCallback(() => {
    const map = mapRef.current?.getMap()
    if (!map || hoveredIdRef.current === null) return
    map.setFeatureState({ source: 'countries', id: hoveredIdRef.current }, { hover: false })
    hoveredIdRef.current = null
    map.getCanvas().style.cursor = ''
  }, [])

  // ── Track zoom → cameraView ─────────────────────────────────────────────────
  const handleZoom = useCallback(() => {
    const zoom = mapRef.current?.getZoom() ?? 2
    setCameraView(getCameraView(zoom))
  }, [setCameraView])

  // ── Broadcast mode (dispatched by CameraHUD) ────────────────────────────────
  useEffect(() => {
    const handler = (e: Event) => {
      const map = mapRef.current?.getMap()
      if (!map || !selectedLocation) return
      const { start } = (e as CustomEvent<{ start: boolean }>).detail
      if (start) startBroadcastMode(map, selectedLocation.coordinates)
      else stopBroadcastMode()
    }
    window.addEventListener('world:broadcast', handler)
    return () => {
      window.removeEventListener('world:broadcast', handler)
      stopBroadcastMode()
    }
  }, [selectedLocation])

  // ── Fly-to-agents button in PeoplePanel ─────────────────────────────────────
  useEffect(() => {
    const handler = () => {
      const map = mapRef.current?.getMap()
      const state = useWorldStore.getState()
      const coords = state.selectedLocation?.coordinates ?? [0, 20]
      if (!map) return
      map.flyTo({ center: coords, zoom: 13, pitch: 50, bearing: -15, duration: 1800, essential: true })
      setCameraView('city')
    }
    window.addEventListener('world:flyToAgents', handler)
    return () => window.removeEventListener('world:flyToAgents', handler)
  }, [setCameraView])

  // ── Quick-jump focus from GlobalSpotlight ──────────────────────────────────
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{
        id: string
        name: string
        countryCode?: string
        coordinates: [number, number]
      }>).detail
      if (!detail) return
      void selectLocation({
        isoA3: detail.id,
        isoA2: String(detail.countryCode ?? detail.id.slice(0, 2)).slice(0, 2),
        name: detail.name,
        coords: detail.coordinates,
      })
    }
    window.addEventListener('world:focusLocation', handler)
    return () => window.removeEventListener('world:focusLocation', handler)
  }, [selectLocation])

  // ── MissionControl cinematic commands ──────────────────────────────────────
  useEffect(() => {
    const skylineHandler = () => {
      const map = mapRef.current?.getMap()
      const center = useWorldStore.getState().selectedLocation?.coordinates
      if (!map || !center) return
      map.flyTo({
        center,
        zoom: 16.1,
        pitch: 74,
        bearing: 28,
        duration: 2200,
        essential: true,
      })
      setCameraView('street')
    }

    const tourHandler = () => {
      const map = mapRef.current?.getMap()
      const center = useWorldStore.getState().selectedLocation?.coordinates
      if (!map || !center) return

      map.flyTo({ center, zoom: 12.5, pitch: 48, bearing: -12, duration: 1500, essential: true })
      setTimeout(() => {
        map.flyTo({ center, zoom: 15.2, pitch: 72, bearing: 42, duration: 1800, essential: true })
      }, 1400)
      setTimeout(() => {
        map.flyTo({ center, zoom: 14.2, pitch: 64, bearing: 128, duration: 2200, essential: true })
      }, 3400)
      setTimeout(() => {
        map.flyTo({ center, zoom: 13.2, pitch: 55, bearing: -34, duration: 1800, essential: true })
      }, 5900)
    }

    window.addEventListener('world:skyline', skylineHandler)
    window.addEventListener('world:cinematicTour', tourHandler)
    return () => {
      window.removeEventListener('world:skyline', skylineHandler)
      window.removeEventListener('world:cinematicTour', tourHandler)
    }
  }, [setCameraView])

  // ── Live Ops CCTV feed focus jumps ─────────────────────────────────────────
  useEffect(() => {
    const handler = (e: Event) => {
      const map = mapRef.current?.getMap()
      const center = useWorldStore.getState().selectedLocation?.coordinates
      if (!map || !center) return

      const detail = (e as CustomEvent<{
        bearing?: number
        pitch?: number
        zoom?: number
        offsetLng?: number
        offsetLat?: number
      }>).detail

      const target: [number, number] = [
        center[0] + (detail?.offsetLng ?? 0),
        center[1] + (detail?.offsetLat ?? 0),
      ]

      map.flyTo({
        center: target,
        zoom: detail?.zoom ?? 15.2,
        pitch: detail?.pitch ?? 70,
        bearing: detail?.bearing ?? 0,
        duration: 1300,
        essential: true,
      })
      setCameraView('street')
    }

    window.addEventListener('world:cctvFocus', handler)
    return () => window.removeEventListener('world:cctvFocus', handler)
  }, [setCameraView])

  // ── SF-only cinematic route for presentations ──────────────────────────────
  useEffect(() => {
    const handler = () => {
      const map = mapRef.current?.getMap()
      if (!map) return

      map.flyTo({
        center: [-122.4062, 37.7896],
        zoom: 15.2,
        pitch: 70,
        bearing: 18,
        duration: 1500,
        essential: true,
      })

      setTimeout(() => {
        map.flyTo({
          center: [-122.3969, 37.7925],
          zoom: 15.7,
          pitch: 74,
          bearing: 92,
          duration: 1800,
          essential: true,
        })
      }, 1400)

      setTimeout(() => {
        map.flyTo({
          center: [-122.4782, 37.8199],
          zoom: 14.4,
          pitch: 66,
          bearing: 210,
          duration: 2100,
          essential: true,
        })
      }, 3300)

      setTimeout(() => {
        map.flyTo({
          center: [-122.4194, 37.7749],
          zoom: 13.3,
          pitch: 56,
          bearing: -12,
          duration: 1900,
          essential: true,
        })
      }, 5600)
    }

    window.addEventListener('world:sfDemoRoute', handler)
    return () => window.removeEventListener('world:sfDemoRoute', handler)
  }, [])

  // ── Re-apply selection after GeoJSON source reloads ─────────────────────────
  useEffect(() => {
    if (!selectedLocation) return
    const map = mapRef.current?.getMap()
    if (!map) return
    const reapply = () => {
      if (selectedIdRef.current !== null) {
        map.setFeatureState(
          { source: 'countries', id: selectedIdRef.current },
          { selected: true }
        )
      }
    }
    map.on('sourcedata', reapply)
    return () => { map.off('sourcedata', reapply) }
  }, [selectedLocation])

  return (
    <Map
      ref={mapRef}
      mapboxAccessToken={MAPBOX_TOKEN}
      mapStyle="mapbox://styles/mapbox/standard"
      initialViewState={{
        longitude: 0,
        latitude: 18,
        zoom: 2.1,
        pitch: 0,
        bearing: 0,
      }}
      style={{ width: '100%', height: '100%' }}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      onMouseLeave={handleMouseLeave}
      onZoom={handleZoom}
      onLoad={handleLoad}
      attributionControl={true}
    >
      {mapLoaded && (
        <Source
          id="countries"
          type="geojson"
          data={COUNTRIES_GEOJSON}
          promoteId="iso_a3"
          generateId={false}
        >
          <Layer {...countriesGlowLayer} />
          <Layer {...countriesFillLayer} />
          <Layer {...countriesLineLayer} />
        </Source>
      )}

      <DeckOverlay onReady={handleOverlayReady} />
    </Map>
  )
}
