'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'framer-motion'
import { useWorldStore } from '@/store/worldStore'
import { CommandBar } from '@/components/ui/CommandBar'
import { ModeToggle } from '@/components/ui/ModeToggle'
import { LayerControls } from '@/components/ui/LayerControls'
import { Timeline } from '@/components/ui/Timeline'
import { CameraHUD } from '@/components/ui/CameraHUD'
import { HudOverlay } from '@/components/ui/HudOverlay'
import { GlobalSpotlight } from '@/components/ui/GlobalSpotlight'
import { MissionControl } from '@/components/ui/MissionControl'
import { LiveOpsWall } from '@/components/ui/LiveOpsWall'
import { BroadcastPanel } from '@/components/panels/BroadcastPanel'
import { SimulationPanel } from '@/components/panels/SimulationPanel'
import { PersonaInspect } from '@/components/panels/PersonaInspect'
import { PeoplePanel } from '@/components/panels/PeoplePanel'

// SSR-safe — mapbox-gl + deck.gl require browser APIs
const WorldMap = dynamic(
  () => import('@/components/map/WorldMap').then((m) => m.WorldMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-void">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-2 border-cyan/30 border-t-cyan animate-spin" />
          <p className="text-text-2 font-mono text-xs tracking-widest uppercase">
            Initializing Globe
          </p>
        </div>
      </div>
    ),
  }
)

export default function HomePage() {
  const { mode, rightPanelOpen, selectedLocation, setRightPanelOpen } = useWorldStore()

  // Keep simulation/scenario panel accessible for live demos.
  useEffect(() => {
    if (selectedLocation && (mode === 'simulation' || mode === 'scenario')) {
      setRightPanelOpen(true)
    }
  }, [mode, selectedLocation, setRightPanelOpen])

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-void">

      {/* Map */}
      <div className="absolute inset-0">
        <WorldMap />
      </div>

      {/* Cinematic gradients / vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-[5]"
        style={{
          background: `
            radial-gradient(1200px 650px at 70% 25%, rgba(0,212,255,0.08), transparent 62%),
            radial-gradient(900px 520px at 20% 80%, rgba(124,58,237,0.10), transparent 58%),
            linear-gradient(180deg, rgba(2,6,18,0.55) 0%, rgba(2,6,18,0.08) 35%, rgba(2,6,18,0.65) 100%)
          `,
        }}
      />

      {/* Top command deck */}
      <div className="absolute top-0 left-0 right-0 z-30">
        <CommandBar />
      </div>

      {/* Mode Toggle */}
      <div className="absolute top-[78px] left-1/2 -translate-x-1/2 z-40">
        <ModeToggle />
      </div>

      {/* People Panel */}
      <AnimatePresence>
        {selectedLocation && <PeoplePanel />}
      </AnimatePresence>

      {/* Layer Controls */}
      <AnimatePresence>
        {mode === 'reality' && (
          <motion.div
            key="layers"
            className={
              selectedLocation
                ? 'absolute left-4 sm:left-[296px] top-[126px] z-30'
                : 'absolute left-5 top-1/2 -translate-y-1/2 z-20'
            }
            initial={{ x: -80, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -80, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 200, delay: 0.1 }}
          >
            <LayerControls />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Spotlight */}
      <AnimatePresence>
        {!selectedLocation && <GlobalSpotlight />}
      </AnimatePresence>

      {/* Mission Control */}
      <AnimatePresence>
        {selectedLocation && <MissionControl />}
      </AnimatePresence>

      {/* CCTV-style live camera wall */}
      <AnimatePresence>
        {selectedLocation && <LiveOpsWall />}
      </AnimatePresence>

      {/* HUD */}
      <CameraHUD />
      <Timeline />
      <HudOverlay />

      {/* Right Panel */}
      <AnimatePresence mode="wait">
        {rightPanelOpen && selectedLocation && (
          <motion.div
            key={`panel-${mode}`}
            className="absolute right-0 top-0 bottom-0 z-20 w-[420px] max-w-[90vw]"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
          >
            {mode === 'reality' && <BroadcastPanel />}
            {(mode === 'simulation' || mode === 'scenario') && <SimulationPanel />}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Agent inspect modal */}
      <PersonaInspect />

      {/* Empty state prompt */}
      <AnimatePresence>
        {!selectedLocation && (
          <motion.div
            className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ delay: 1.2 }}
          >
            <div className="glass rounded-full px-6 py-3 flex items-center gap-3">
              <span className="text-text-2 text-xs">Click any country to begin</span>
              <span className="live-dot w-1.5 h-1.5 rounded-full bg-cyan/70" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Corner brand */}
      <div className="absolute bottom-4 left-5 z-10 pointer-events-none">
        <p className="font-mono text-[10px] text-text-2/30 tracking-widest">
          WORLD SIM · v0.3 · COMMAND DECK
        </p>
      </div>
    </div>
  )
}
