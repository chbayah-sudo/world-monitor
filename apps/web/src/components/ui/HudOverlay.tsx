'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useWorldStore } from '@/store/worldStore'

// ─── Corner bracket ───────────────────────────────────────────────────────────
function Corner({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  const map = {
    tl: 'top-0 left-0 border-t border-l',
    tr: 'top-0 right-0 border-t border-r',
    bl: 'bottom-0 left-0 border-b border-l',
    br: 'bottom-0 right-0 border-b border-r',
  }
  return (
    <div
      className={`absolute w-8 h-8 ${map[pos]} pointer-events-none`}
      style={{ borderColor: 'rgba(0,212,255,0.28)', borderWidth: '1.5px' }}
    />
  )
}

// ─── Targeting reticle (shown when no location selected) ─────────────────────
function TargetingReticle() {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* Scan line */}
      <div className="absolute w-48 h-px reticle-scan-line"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.6), transparent)' }} />

      {/* Outer ring — pulsing */}
      <div
        className="absolute w-40 h-40 rounded-full reticle-ring"
        style={{ border: '1px solid rgba(0,212,255,0.18)' }}
      />

      {/* Middle ring — spinning CW */}
      <div className="absolute w-28 h-28 reticle-spin-cw">
        {/* Dashed 4-segment ring */}
        <svg width="112" height="112" viewBox="0 0 112 112" fill="none">
          <circle
            cx="56" cy="56" r="52"
            stroke="rgba(0,212,255,0.3)"
            strokeWidth="1"
            strokeDasharray="40 42"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Inner ring — spinning CCW */}
      <div className="absolute w-16 h-16 reticle-spin-ccw">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <circle
            cx="32" cy="32" r="28"
            stroke="rgba(0,212,255,0.45)"
            strokeWidth="1.5"
            strokeDasharray="16 28"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Center crosshair */}
      <div className="absolute w-4 h-px" style={{ background: 'rgba(0,212,255,0.7)' }} />
      <div className="absolute w-px h-4" style={{ background: 'rgba(0,212,255,0.7)' }} />
      <div className="absolute w-1.5 h-1.5 rounded-full bg-cyan/60 shadow-[0_0_8px_rgba(0,212,255,0.9)]" />

      {/* Crosshair lines extending out */}
      <div className="absolute flex items-center" style={{ width: '160px' }}>
        <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.25))' }} />
        <div className="w-16" />
        <div className="flex-1 h-px" style={{ background: 'linear-gradient(270deg, transparent, rgba(0,212,255,0.25))' }} />
      </div>
      <div className="absolute flex flex-col items-center" style={{ height: '160px' }}>
        <div className="flex-1 w-px" style={{ background: 'linear-gradient(180deg, transparent, rgba(0,212,255,0.25))' }} />
        <div className="h-16" />
        <div className="flex-1 w-px" style={{ background: 'linear-gradient(0deg, transparent, rgba(0,212,255,0.25))' }} />
      </div>

      {/* Labels */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-14">
        <div className="flex flex-col items-center gap-1">
          <span className="font-mono text-[10px] tracking-[0.35em] text-cyan/60 uppercase">
            Select Territory
          </span>
          <span className="font-mono text-[8px] text-text-2/40 tracking-widest">
            CLICK MAP TO ACTIVATE
          </span>
        </div>
      </div>

      {/* Corner coordinate labels */}
      <div className="absolute top-1/2 left-1/2" style={{ transform: 'translate(-84px, -80px)' }}>
        <span className="font-mono text-[8px] text-cyan/25 tabular-nums">LAT</span>
      </div>
      <div className="absolute top-1/2 left-1/2" style={{ transform: 'translate(54px, -80px)' }}>
        <span className="font-mono text-[8px] text-cyan/25 tabular-nums">LNG</span>
      </div>
    </motion.div>
  )
}

// ─── Main HUD overlay ─────────────────────────────────────────────────────────
export function HudOverlay() {
  const selectedLocation = useWorldStore((s) => s.selectedLocation)

  return (
    <>
      {/* Corner brackets on all 4 viewport corners */}
      <Corner pos="tl" />
      <Corner pos="tr" />
      <Corner pos="bl" />
      <Corner pos="br" />

      {/* Targeting reticle — only when no location selected */}
      <AnimatePresence>
        {!selectedLocation && <TargetingReticle />}
      </AnimatePresence>
    </>
  )
}
