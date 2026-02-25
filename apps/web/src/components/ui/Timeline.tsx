'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, SkipBack } from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'

// ─── Speed options ────────────────────────────────────────────────────────────
const SPEEDS = [
  { label: '1×',    value: 1 },
  { label: '60×',   value: 60 },
  { label: '300×',  value: 300 },
  { label: '3600×', value: 3600 },
]

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function getPeriod(seconds: number): { label: string; icon: string } {
  const h = seconds / 3600
  if (h >= 5  && h < 7)   return { label: 'Dawn',      icon: '🌅' }
  if (h >= 7  && h < 12)  return { label: 'Morning',   icon: '☀️' }
  if (h >= 12 && h < 17)  return { label: 'Afternoon', icon: '🌤️' }
  if (h >= 17 && h < 20)  return { label: 'Evening',   icon: '🌆' }
  if (h >= 20 && h < 22)  return { label: 'Night',     icon: '🌙' }
  return { label: 'Midnight', icon: '🌌' }
}

// ─── Hour markers ─────────────────────────────────────────────────────────────
const HOUR_MARKS = [0, 3, 6, 9, 12, 15, 18, 21, 24]

// ─── Timeline ────────────────────────────────────────────────────────────────
export function Timeline() {
  const {
    timelinePosition,
    timelinePlaying,
    setTimelinePosition,
    setTimelinePlaying,
    advanceTimeline,
  } = useWorldStore()

  const [speed, setSpeed] = useState(60)

  const rafRef    = useRef<number | null>(null)
  const lastTsRef = useRef<number | null>(null)

  const tick = useCallback((now: number) => {
    if (lastTsRef.current !== null) {
      const dtMs = now - lastTsRef.current
      advanceTimeline((dtMs / 1000) * speed)
    }
    lastTsRef.current = now
    rafRef.current = requestAnimationFrame(tick)
  }, [advanceTimeline, speed])

  useEffect(() => {
    if (timelinePlaying) {
      lastTsRef.current = null
      rafRef.current = requestAnimationFrame(tick)
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      lastTsRef.current = null
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [timelinePlaying, tick])

  const pct    = (timelinePosition / 86400) * 100
  const period = getPeriod(timelinePosition)

  return (
    <motion.div
      className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 w-[600px] max-w-[94vw]"
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5, type: 'spring', damping: 26, stiffness: 180 }}
    >
      <div
        className="rounded-xl px-4 py-3 flex items-center gap-4"
        style={{
          background: 'rgba(5,5,18,0.92)',
          backdropFilter: 'blur(28px) saturate(180%)',
          border: '1px solid rgba(80,100,180,0.1)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(80,100,180,0.06)',
        }}
      >
        {/* ── Play controls ──────────────────────────────────────── */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setTimelinePosition(0)}
            className="w-6 h-6 flex items-center justify-center rounded-md transition-colors"
            style={{ background: 'rgba(255,255,255,0.04)' }}
          >
            <SkipBack size={10} className="text-text-2 hover:text-text-1" />
          </button>
          <button
            onClick={() => setTimelinePlaying(!timelinePlaying)}
            className="w-8 h-8 flex items-center justify-center rounded-md transition-all"
            style={{
              background: timelinePlaying ? 'rgba(0,212,255,0.15)' : 'rgba(0,212,255,0.08)',
              border: `1px solid rgba(0,212,255,${timelinePlaying ? '0.4' : '0.2'})`,
            }}
          >
            {timelinePlaying
              ? <Pause size={12} className="text-cyan" />
              : <Play  size={12} className="text-cyan translate-x-[1px]" />
            }
          </button>
        </div>

        {/* ── Time display ────────────────────────────────────────── */}
        <div className="shrink-0 flex flex-col min-w-[56px]">
          <span className="font-mono text-[16px] font-semibold text-cyan tabular-nums leading-tight"
            style={{ textShadow: '0 0 12px rgba(0,212,255,0.5)' }}>
            {formatTime(timelinePosition)}
          </span>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="text-[10px] leading-none">{period.icon}</span>
            <span className="font-mono text-[8px] text-text-2/60 tracking-widest uppercase">
              {period.label}
            </span>
          </div>
        </div>

        {/* ── Scrubber ────────────────────────────────────────────── */}
        <div className="flex-1 relative flex flex-col gap-1.5">
          {/* Track area */}
          <div className="relative h-6 flex items-center">
            {/* Sky gradient background */}
            <div className="absolute inset-x-0 h-[5px] rounded-full top-1/2 -translate-y-1/2 overflow-hidden">
              <div className="absolute inset-0 rounded-full" style={{ background: 'rgba(80,100,180,0.12)' }} />
              {/* Filled portion */}
              <div
                className="absolute left-0 top-0 h-full rounded-full"
                style={{
                  width: `${pct}%`,
                  background: 'linear-gradient(90deg, rgba(0,212,255,0.5), rgba(0,212,255,0.8), rgba(124,58,237,0.7))',
                  boxShadow: '0 0 8px rgba(0,212,255,0.4)',
                  transition: 'width 0.1s linear',
                }}
              />
            </div>

            {/* Hour markers */}
            {HOUR_MARKS.map((h) => (
              <div
                key={h}
                className="absolute top-1/2 w-px"
                style={{
                  left: `${(h / 24) * 100}%`,
                  height: h === 0 || h === 24 ? '12px' : h % 6 === 0 ? '10px' : '6px',
                  marginTop: h === 0 || h === 24 ? '-6px' : h % 6 === 0 ? '-5px' : '-3px',
                  background: 'rgba(80,100,180,0.2)',
                }}
              />
            ))}

            {/* Thumb glow dot */}
            <div
              className="absolute w-3.5 h-3.5 rounded-full -translate-x-1/2 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                left: `${pct}%`,
                background: '#00d4ff',
                boxShadow: '0 0 12px rgba(0,212,255,0.9), 0 0 4px rgba(255,255,255,0.8)',
                border: '2px solid rgba(255,255,255,0.9)',
              }}
            />

            {/* Invisible input */}
            <input
              type="range" min={0} max={86400} step={60}
              value={timelinePosition}
              onChange={(e) => setTimelinePosition(Number(e.target.value))}
              className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
            />
          </div>

          {/* Hour labels */}
          <div className="flex justify-between pointer-events-none px-0">
            {[0, 6, 12, 18, 24].map((h) => (
              <span key={h} className="font-mono text-[8px] text-text-2/30 tabular-nums">
                {String(h).padStart(2, '0')}h
              </span>
            ))}
          </div>
        </div>

        {/* ── Speed selector ──────────────────────────────────────── */}
        <div className="shrink-0 flex flex-col gap-1">
          <span className="font-mono text-[7px] text-text-2/40 tracking-widest uppercase text-center">Speed</span>
          <div className="flex gap-1">
            {SPEEDS.map((s) => (
              <button
                key={s.value}
                onClick={() => setSpeed(s.value)}
                className="px-1.5 py-1 rounded font-mono text-[9px] transition-all"
                style={{
                  background: speed === s.value ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${speed === s.value ? 'rgba(0,212,255,0.4)' : 'rgba(80,100,180,0.1)'}`,
                  color: speed === s.value ? '#00d4ff' : 'rgba(80,100,180,0.5)',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
