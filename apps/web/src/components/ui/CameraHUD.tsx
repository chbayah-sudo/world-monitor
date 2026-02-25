'use client'

import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Radio, Zap, Monitor, Cpu } from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'
import { cn } from '@/lib/utils'

// We need a ref to the map — use a global event approach
// The broadcast button dispatches a custom event that WorldMap listens to
function dispatchBroadcast(start: boolean) {
  window.dispatchEvent(new CustomEvent('world:broadcast', { detail: { start } }))
}

export function CameraHUD() {
  const { cameraView, quality, setQuality, selectedLocation } = useWorldStore()
  const [broadcasting, setBroadcasting] = useState(false)

  const toggleBroadcast = useCallback(() => {
    const next = !broadcasting
    setBroadcasting(next)
    dispatchBroadcast(next)
  }, [broadcasting])

  const viewLabel: Record<string, string> = {
    world: 'GLOBE',
    country: 'COUNTRY',
    city: 'CITY',
    street: 'STREET',
  }

  const qualityCycle: Record<string, 'high' | 'medium' | 'low'> = {
    high: 'medium',
    medium: 'low',
    low: 'high',
  }

  return (
    <motion.div
      className="absolute left-5 bottom-[84px] z-30 flex flex-col gap-2"
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.8, type: 'spring', damping: 24 }}
    >
      {/* Camera view badge */}
      <div className="glass rounded-xl px-3 py-1.5 flex items-center gap-2 border border-white/[0.05]">
        <Monitor size={10} className="text-text-2/60" />
        <span className="font-mono text-[9px] text-text-2/60 tracking-widest">
          {viewLabel[cameraView] ?? 'GLOBE'}
        </span>
      </div>

      {/* Broadcast mode button */}
      {selectedLocation && (
        <motion.button
          onClick={toggleBroadcast}
          className={cn(
            'glass rounded-xl px-3 py-2 flex items-center gap-2 border transition-all duration-300',
            broadcasting
              ? 'border-rose/40 bg-rose/10 text-rose'
              : 'border-white/[0.05] text-text-2 hover:text-text-1 hover:border-white/10'
          )}
          whileTap={{ scale: 0.96 }}
        >
          <Radio size={11} className={broadcasting ? 'animate-pulse' : ''} />
          <span className="font-mono text-[9px] tracking-widest uppercase">
            {broadcasting ? 'Broadcasting' : 'Broadcast'}
          </span>
        </motion.button>
      )}

      {/* Quality preset */}
      <button
        onClick={() => setQuality(qualityCycle[quality])}
        className="glass rounded-xl px-3 py-1.5 flex items-center gap-2 border border-white/[0.05] hover:border-white/10 transition-colors"
      >
        <Cpu size={10} className="text-text-2/50" />
        <span className="font-mono text-[9px] text-text-2/50 tracking-widest uppercase">
          {quality.toUpperCase()}
        </span>
      </button>
    </motion.div>
  )
}
