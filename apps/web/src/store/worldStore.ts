import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type {
  AppMode,
  CameraView,
  LayerType,
  Location,
  MapAgent,
  MobilityPath,
  Persona,
  Quality,
  RealityData,
  SentimentPoint,
  SimulationParams,
} from '@/types'

interface WorldState {
  // ── Selection ───────────────────────────────────────────────────────────────
  selectedLocation: Location | null
  hoveredCountryId: string | null

  // ── Mode ────────────────────────────────────────────────────────────────────
  mode: AppMode

  // ── Camera ──────────────────────────────────────────────────────────────────
  cameraView: CameraView

  // ── Reality layers ──────────────────────────────────────────────────────────
  activeLayers: Set<LayerType>

  // ── Reality data (keyed by locationId) ──────────────────────────────────────
  realityData: Record<string, RealityData>

  // ── Simulation ──────────────────────────────────────────────────────────────
  simulationParams: SimulationParams
  personas: Persona[]
  isSimulating: boolean           // running the scenario engine
  simulationRun: number

  // ── Timeline (0 = midnight, 86400 = next midnight, seconds) ────────────────
  timelinePosition: number        // current simulated time in seconds
  timelinePlaying: boolean

  // ── Map agents ──────────────────────────────────────────────────────────────
  agents: MapAgent[]
  selectedAgent: MapAgent | null
  sentimentPoints: SentimentPoint[]
  mobilityPaths: MobilityPath[]

  // ── UI ──────────────────────────────────────────────────────────────────────
  rightPanelOpen: boolean
  isLoading: boolean
  quality: Quality

  // ── Actions ──────────────────────────────────────────────────────────────────
  setSelectedLocation: (loc: Location | null) => void
  setHoveredCountry: (id: string | null) => void
  setMode: (mode: AppMode) => void
  setCameraView: (v: CameraView) => void
  toggleLayer: (layer: LayerType) => void
  setRealityData: (locationId: string, data: RealityData) => void
  updateSimParams: (params: Partial<SimulationParams>) => void
  setPersonas: (personas: Persona[]) => void
  setSimulating: (val: boolean) => void
  triggerSimulation: () => void
  setRightPanelOpen: (open: boolean) => void
  setTimelinePosition: (pos: number) => void
  setTimelinePlaying: (playing: boolean) => void
  advanceTimeline: (deltaSeconds: number) => void
  setAgents: (agents: MapAgent[]) => void
  setSelectedAgent: (agent: MapAgent | null) => void
  setSentimentPoints: (pts: SentimentPoint[]) => void
  setMobilityPaths: (paths: MobilityPath[]) => void
  setLoading: (val: boolean) => void
  setQuality: (q: Quality) => void
}

export const useWorldStore = create<WorldState>()(
  devtools(
    (set) => ({
      selectedLocation: null,
      hoveredCountryId: null,
      mode: 'reality',
      cameraView: 'world',
      activeLayers: new Set<LayerType>(['news', 'weather', 'economy']),
      realityData: {},
      simulationParams: {
        economyStress: 0.25,
        weatherSeverity: 0.2,
        connectivityOutage: false,
        policyIntervention: null,
        sentimentShift: 0,
        timeHorizon: '24h',
      },
      personas: [],
      isSimulating: false,
      simulationRun: 0,
      timelinePosition: 28800,    // 08:00 default
      timelinePlaying: true,
      agents: [],
      selectedAgent: null,
      sentimentPoints: [],
      mobilityPaths: [],
      rightPanelOpen: false,
      isLoading: false,
      quality: 'high',

      setSelectedLocation: (loc) =>
        set({ selectedLocation: loc, rightPanelOpen: loc !== null }),
      setHoveredCountry: (id) => set({ hoveredCountryId: id }),
      setMode: (mode) => set({ mode }),
      setCameraView: (cameraView) => set({ cameraView }),
      toggleLayer: (layer) =>
        set((state) => {
          const next = new Set(state.activeLayers)
          if (next.has(layer)) next.delete(layer)
          else next.add(layer)
          return { activeLayers: next }
        }),
      setRealityData: (locationId, data) =>
        set((state) => ({
          realityData: { ...state.realityData, [locationId]: data },
        })),
      updateSimParams: (params) =>
        set((state) => ({
          simulationParams: { ...state.simulationParams, ...params },
        })),
      setPersonas: (personas) => set({ personas }),
      setSimulating: (val) => set({ isSimulating: val }),
      triggerSimulation: () =>
        set((state) => ({ simulationRun: state.simulationRun + 1 })),
      setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
      setTimelinePosition: (pos) => set({ timelinePosition: Math.max(0, Math.min(86400, pos)) }),
      setTimelinePlaying: (playing) => set({ timelinePlaying: playing }),
      advanceTimeline: (deltaSeconds) =>
        set((state) => ({
          timelinePosition: (state.timelinePosition + deltaSeconds) % 86400,
        })),
      setAgents: (agents) => set({ agents }),
      setSelectedAgent: (selectedAgent) => set({ selectedAgent }),
      setSentimentPoints: (sentimentPoints) => set({ sentimentPoints }),
      setMobilityPaths: (mobilityPaths) => set({ mobilityPaths }),
      setLoading: (val) => set({ isLoading: val }),
      setQuality: (quality) => set({ quality }),
    }),
    { name: 'world-store' }
  )
)
