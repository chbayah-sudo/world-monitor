'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Globe, Layers, Wifi } from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'
import { cn } from '@/lib/utils'

function useClock() {
  const [time, setTime] = useState<Date | null>(null)
  useEffect(() => {
    setTime(new Date())
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return time
}

export function StatusBar() {
  const time = useClock()
  const { selectedLocation, activeLayers, mode } = useWorldStore()

  const modeColor = {
    reality: 'text-cyan',
    simulation: 'text-violet',
    scenario: 'text-amber',
  }[mode]

  const modeLabel = {
    reality: 'REALITY',
    simulation: 'SIMULATION',
    scenario: 'SCENARIO',
  }[mode]

  return (
    <motion.div
      className="relative w-full glass border-b border-white/[0.04] px-5 h-11 flex items-center justify-between"
      initial={{ y: -44 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 24, stiffness: 200, delay: 0.1 }}
    >
      {/* Left: Brand + mode */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Globe size={13} className="text-cyan/70" />
          <span className="font-display font-semibold text-xs text-text-0 tracking-wider">
            WORLD SIM
          </span>
        </div>

        <div className="w-px h-3.5 bg-white/10" />

        <div className="flex items-center gap-1.5">
          <span className="live-dot w-1.5 h-1.5 rounded-full bg-emerald" />
          <span className={cn('font-mono text-[10px] font-medium tracking-widest', modeColor)}>
            {modeLabel}
          </span>
        </div>

        {selectedLocation && (
          <>
            <div className="w-px h-3.5 bg-white/10" />
            <span className="font-mono text-[10px] text-text-1 tracking-wide">
              {selectedLocation.flagEmoji} {selectedLocation.name.toUpperCase()}
            </span>
          </>
        )}
      </div>

      {/* Center: Coordinate display */}
      <div className="absolute left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-3">
        {selectedLocation ? (
          <span className="font-mono text-[10px] text-text-2 tabular-nums">
            {selectedLocation.coordinates[1].toFixed(4)}°
            {selectedLocation.coordinates[1] >= 0 ? 'N' : 'S'}{' '}
            {Math.abs(selectedLocation.coordinates[0]).toFixed(4)}°
            {selectedLocation.coordinates[0] >= 0 ? 'E' : 'W'}
          </span>
        ) : (
          <span className="font-mono text-[10px] text-text-2/50 tracking-widest">
            SELECT A LOCATION
          </span>
        )}
      </div>

      {/* Right: Layers + time */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Layers size={11} className="text-text-2" />
          <span className="font-mono text-[10px] text-text-2 tabular-nums">
            {activeLayers.size} LAYERS
          </span>
        </div>

        <div className="w-px h-3.5 bg-white/10" />

        <div className="flex items-center gap-1.5">
          <Wifi size={11} className="text-emerald/70" />
          <span className="font-mono text-[10px] text-text-2">LIVE</span>
        </div>

        <div className="w-px h-3.5 bg-white/10" />

        <span className="font-mono text-[10px] text-text-1 tabular-nums">
          {time ? time.toUTCString().split(' ')[4] : '--:--:--'} UTC
        </span>
      </div>
    </motion.div>
  )
}
