'use client'

import { motion } from 'framer-motion'
import {
  AlertTriangle,
  Building2,
  Cctv,
  Film,
  Layers3,
  Orbit,
  RotateCcw,
  Rocket,
} from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'
import { cn } from '@/lib/utils'
import type { LayerType } from '@/types'

function setLayerEnabled(
  layer: LayerType,
  enabled: boolean,
  active: Set<LayerType>,
  toggleLayer: (layer: LayerType) => void
) {
  const isOn = active.has(layer)
  if (enabled !== isOn) toggleLayer(layer)
}

function toggleBroadcast(start: boolean) {
  window.dispatchEvent(new CustomEvent('world:broadcast', { detail: { start } }))
}

function runSkyline() {
  window.dispatchEvent(new CustomEvent('world:skyline'))
}

function runCinematicTour() {
  window.dispatchEvent(new CustomEvent('world:cinematicTour'))
}

function toggleLiveOpsWall() {
  window.dispatchEvent(new CustomEvent('world:toggleOpsWall'))
}

function runSfDemoRoute() {
  window.dispatchEvent(new CustomEvent('world:sfDemoRoute'))
}

export function MissionControl() {
  const {
    selectedLocation,
    mode,
    setMode,
    activeLayers,
    toggleLayer,
    simulationParams,
    updateSimParams,
    setRightPanelOpen,
  } = useWorldStore()

  if (!selectedLocation) return null

  const isSfDemo =
    selectedLocation.countryCode.toUpperCase() === 'US' &&
    Math.abs(selectedLocation.coordinates[0] - -122.4194) < 1.2 &&
    Math.abs(selectedLocation.coordinates[1] - 37.7749) < 1.2

  const runCrisisDrill = () => {
    setMode('scenario')
    updateSimParams({
      economyStress: 0.82,
      weatherSeverity: 0.74,
      connectivityOutage: true,
      sentimentShift: -0.38,
      timeHorizon: '7d',
    })
    setLayerEnabled('mobility', true, activeLayers, toggleLayer)
    setLayerEnabled('sentiment', true, activeLayers, toggleLayer)
    setLayerEnabled('news', true, activeLayers, toggleLayer)
    setRightPanelOpen(true)
  }

  const runCityPulse = () => {
    setMode('simulation')
    setLayerEnabled('mobility', true, activeLayers, toggleLayer)
    setLayerEnabled('sentiment', true, activeLayers, toggleLayer)
    setLayerEnabled('news', true, activeLayers, toggleLayer)
    setRightPanelOpen(true)
    window.dispatchEvent(new CustomEvent('world:flyToAgents'))
  }

  const resetCalm = () => {
    updateSimParams({
      economyStress: 0.25,
      weatherSeverity: 0.2,
      connectivityOutage: false,
      sentimentShift: 0,
      timeHorizon: '24h',
    })
    setMode('reality')
    setLayerEnabled('mobility', false, activeLayers, toggleLayer)
    setLayerEnabled('sentiment', false, activeLayers, toggleLayer)
    setRightPanelOpen(true)
    toggleBroadcast(false)
  }

  return (
    <motion.div
      className="absolute left-1/2 -translate-x-1/2 top-[130px] z-30 w-[340px] max-w-[92vw]"
      initial={{ opacity: 0, y: 18, x: 20 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="glass panel-shadow rounded-2xl border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Rocket size={12} className="text-cyan/80" />
            <span className="font-mono text-[10px] tracking-[0.2em] text-cyan/80 uppercase">
              Mission Control
            </span>
          </div>
          <span className="font-mono text-[9px] text-text-2/60 uppercase">
            {mode}
          </span>
        </div>

        <div className="p-3 grid grid-cols-2 gap-2">
          <button
            onClick={runCrisisDrill}
            className="rounded-xl border border-rose/25 bg-rose/10 px-3 py-2 text-left hover:bg-rose/15 transition-colors"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <AlertTriangle size={12} className="text-rose" />
              <span className="font-mono text-[10px] text-rose tracking-widest uppercase">Drill</span>
            </div>
            <p className="text-[11px] text-text-1">Launch crisis scenario</p>
          </button>

          <button
            onClick={runCityPulse}
            className="rounded-xl border border-cyan/25 bg-cyan/10 px-3 py-2 text-left hover:bg-cyan/15 transition-colors"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Layers3 size={12} className="text-cyan" />
              <span className="font-mono text-[10px] text-cyan tracking-widest uppercase">Pulse</span>
            </div>
            <p className="text-[11px] text-text-1">Activate mobility + social layers</p>
          </button>

          <button
            onClick={() => toggleBroadcast(true)}
            className="rounded-xl border border-violet/25 bg-violet/10 px-3 py-2 text-left hover:bg-violet/15 transition-colors"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Orbit size={12} className="text-violet" />
              <span className="font-mono text-[10px] text-violet tracking-widest uppercase">Orbit</span>
            </div>
            <p className="text-[11px] text-text-1">Start cinematic broadcast mode</p>
          </button>

          <button
            onClick={resetCalm}
            className="rounded-xl border border-emerald/25 bg-emerald/10 px-3 py-2 text-left hover:bg-emerald/15 transition-colors"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <RotateCcw size={12} className="text-emerald" />
              <span className="font-mono text-[10px] text-emerald tracking-widest uppercase">Reset</span>
            </div>
            <p className="text-[11px] text-text-1">Return to calm baseline</p>
          </button>

          <button
            onClick={runSkyline}
            className="rounded-xl border border-sky-400/25 bg-sky-500/10 px-3 py-2 text-left hover:bg-sky-500/15 transition-colors"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Building2 size={12} className="text-sky-300" />
              <span className="font-mono text-[10px] text-sky-300 tracking-widest uppercase">Skyline</span>
            </div>
            <p className="text-[11px] text-text-1">3D building cinematic viewpoint</p>
          </button>

          <button
            onClick={runCinematicTour}
            className="rounded-xl border border-fuchsia-400/25 bg-fuchsia-500/10 px-3 py-2 text-left hover:bg-fuchsia-500/15 transition-colors"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Film size={12} className="text-fuchsia-300" />
              <span className="font-mono text-[10px] text-fuchsia-300 tracking-widest uppercase">Tour</span>
            </div>
            <p className="text-[11px] text-text-1">Auto fly-through camera sequence</p>
          </button>

          <button
            onClick={toggleLiveOpsWall}
            className="rounded-xl border border-cyan/25 bg-cyan/10 px-3 py-2 text-left hover:bg-cyan/15 transition-colors"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Cctv size={12} className="text-cyan" />
              <span className="font-mono text-[10px] text-cyan tracking-widest uppercase">Live Ops</span>
            </div>
            <p className="text-[11px] text-text-1">Toggle CCTV camera wall</p>
          </button>

          {isSfDemo && (
            <button
              onClick={runSfDemoRoute}
              className="rounded-xl border border-emerald/25 bg-emerald/10 px-3 py-2 text-left hover:bg-emerald/15 transition-colors"
            >
              <div className="flex items-center gap-1.5 mb-1">
                <Film size={12} className="text-emerald" />
                <span className="font-mono text-[10px] text-emerald tracking-widest uppercase">SF Demo</span>
              </div>
              <p className="text-[11px] text-text-1">Run SF signature flythrough</p>
            </button>
          )}
        </div>

        <div className="px-4 pb-3">
          <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] p-2.5">
            <p className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase mb-1">
              Live Scenario State
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={cn('font-mono text-[10px] px-2 py-0.5 rounded', simulationParams.connectivityOutage ? 'bg-rose/20 text-rose' : 'bg-emerald/20 text-emerald')}>
                Net {simulationParams.connectivityOutage ? 'Outage' : 'Stable'}
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-amber/20 text-amber tabular-nums">
                Econ {Math.round(simulationParams.economyStress * 100)}%
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 tabular-nums">
                Wx {Math.round(simulationParams.weatherSeverity * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
