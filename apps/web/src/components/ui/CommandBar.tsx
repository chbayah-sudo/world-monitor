'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useWorldStore } from '@/store/worldStore'

// ─── Live clock ───────────────────────────────────────────────────────────────
function useClock() {
  const [time, setTime] = useState<Date | null>(null)
  useEffect(() => {
    setTime(new Date())
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return time
}

// ─── Scrolling ticker items ───────────────────────────────────────────────────
const TICKER_ITEMS = [
  '● 7.9B POPULATION MONITORED',
  '◆ 195 TERRITORIES ACTIVE',
  '▲ REAL-TIME AGENT SIMULATION',
  '● SF MARKET +0.8%  ·  FTSE -0.2%  ·  NIKKEI +1.1%',
  '◆ DIGITAL TWIN PLATFORM v2.0',
  '▲ 342 CONCURRENT SIMULATIONS',
  '● AI BEHAVIORAL MODELING ACTIVE',
  '◆ LIVE SENTIMENT INDEXING: 68/100',
  '▲ GEOPOLITICAL RISK INDEX: MODERATE',
  '● GLOBAL AVG TEMP: 14.2°C',
]

// ─── CommandBar ───────────────────────────────────────────────────────────────
export function CommandBar() {
  const time = useClock()
  const { selectedLocation, mode } = useWorldStore()

  const modeConfig = {
    reality:    { label: 'REALITY',    color: '#00d4ff', dot: 'bg-cyan' },
    simulation: { label: 'SIMULATION', color: '#7c3aed', dot: 'bg-violet' },
    scenario:   { label: 'SCENARIO',   color: '#f59e0b', dot: 'bg-amber' },
  }[mode]

  return (
    <motion.div
      className="relative w-full z-30 flex flex-col"
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 24, stiffness: 180, delay: 0.05 }}
    >
      {/* ── Main bar ────────────────────────────────────────────────────── */}
      <div
        className="relative w-full h-12 flex items-center px-5 overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, rgba(4,4,18,0.98) 0%, rgba(6,6,22,0.95) 100%)',
          backdropFilter: 'blur(32px) saturate(200%)',
          borderBottom: '1px solid rgba(80,100,180,0.1)',
        }}
      >
        {/* Animated gradient bottom border */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px border-flow"
          style={{ opacity: 0.8 }}
        />

        {/* ── Left: Brand ─────────────────────────────────────────────── */}
        <div className="flex items-center gap-4 shrink-0">
          {/* Orbit logo */}
          <div className="relative w-[18px] h-[18px] flex items-center justify-center shrink-0">
            <div
              className="absolute inset-0 rounded-full border border-cyan/30 orbit-slow"
              style={{ borderStyle: 'dashed' }}
            />
            <div className="w-[7px] h-[7px] rounded-full bg-cyan/70 shadow-[0_0_6px_rgba(0,212,255,0.8)]" />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-display font-bold text-[11px] tracking-[0.22em] text-text-0 uppercase">
              World
            </span>
            <span className="font-display font-bold text-[11px] tracking-[0.22em] uppercase neon-cyan">
              Simulator
            </span>
          </div>

          <div className="w-px h-4 bg-white/8" />

          <div className="flex items-center gap-1.5">
            <span
              className="live-dot w-[5px] h-[5px] rounded-full"
              style={{ background: modeConfig.color }}
            />
            <span
              className="font-mono text-[9px] tracking-[0.25em] font-medium"
              style={{ color: modeConfig.color }}
            >
              {modeConfig.label}
            </span>
          </div>
        </div>

        {/* ── Center: Location ────────────────────────────────────────── */}
        <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
          {selectedLocation ? (
            <motion.div
              key={selectedLocation.id}
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center gap-2">
                {selectedLocation.flagEmoji && (
                  <span className="text-base leading-none">{selectedLocation.flagEmoji}</span>
                )}
                <span className="font-display font-semibold text-[13px] tracking-[0.1em] text-text-0">
                  {selectedLocation.name.toUpperCase()}
                </span>
              </div>
              <span className="font-mono text-[9px] tracking-[0.15em] tabular-nums" style={{ color: 'rgba(0,212,255,0.45)' }}>
                {Math.abs(selectedLocation.coordinates[1]).toFixed(4)}°{selectedLocation.coordinates[1] >= 0 ? 'N' : 'S'}
                {' · '}
                {Math.abs(selectedLocation.coordinates[0]).toFixed(4)}°{selectedLocation.coordinates[0] >= 0 ? 'E' : 'W'}
              </span>
            </motion.div>
          ) : (
            <span className="font-mono text-[9px] text-text-2/30 tracking-[0.35em] uppercase">
              — select territory —
            </span>
          )}
        </div>

        {/* ── Right: System metrics ────────────────────────────────────── */}
        <div className="ml-auto flex items-center gap-4 shrink-0">
          {/* Mini signal bars */}
          <div className="hidden sm:flex items-end gap-0.5 h-4">
            {[3, 5, 7, 9, 11].map((h, i) => (
              <div
                key={i}
                className="w-[3px] rounded-sm"
                style={{
                  height: `${h}px`,
                  background: i < 4 ? '#00d4ff' : 'rgba(80,100,180,0.3)',
                  opacity: 0.5 + i * 0.1,
                }}
              />
            ))}
          </div>

          <div className="w-px h-4 bg-white/8" />

          <div className="flex items-center gap-1.5">
            <div className="w-[5px] h-[5px] rounded-full bg-emerald live-dot" />
            <span className="font-mono text-[9px] text-emerald tracking-widest">LIVE</span>
          </div>

          <div className="w-px h-4 bg-white/8" />

          <span className="font-mono text-[10px] text-text-1 tabular-nums tracking-wider">
            {time ? time.toUTCString().split(' ')[4] : '--:--:--'}
            <span className="text-text-2/60 ml-1">UTC</span>
          </span>
        </div>
      </div>

      {/* ── Ticker strip ────────────────────────────────────────────────── */}
      <div
        className="w-full h-[22px] overflow-hidden flex items-center"
        style={{
          background: 'rgba(2,2,10,0.95)',
          borderBottom: '1px solid rgba(80,100,180,0.06)',
        }}
      >
        {/* Fade masks */}
        <div className="absolute left-0 top-[48px] w-16 h-[22px] z-10 pointer-events-none"
          style={{ background: 'linear-gradient(90deg, rgba(2,2,10,1) 0%, transparent 100%)' }} />
        <div className="absolute right-0 top-[48px] w-16 h-[22px] z-10 pointer-events-none"
          style={{ background: 'linear-gradient(270deg, rgba(2,2,10,1) 0%, transparent 100%)' }} />

        <div className="flex items-center gap-12 ticker-track whitespace-nowrap px-6">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span
              key={i}
              className="font-mono text-[9px] tracking-[0.12em] shrink-0"
              style={{
                color: item.startsWith('●') ? 'rgba(0,212,255,0.45)' :
                       item.startsWith('▲') ? 'rgba(124,58,237,0.45)' :
                       'rgba(80,100,180,0.4)',
              }}
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
