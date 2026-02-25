'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Radar, Sparkles, Target } from 'lucide-react'
import { KNOWN_LOCATIONS, getMockRealityData } from '@/lib/mockData'
import { getRiskColor, getSentimentColor } from '@/lib/utils'

interface Hotspot {
  id: string
  name: string
  flagEmoji?: string
  countryCode: string
  coordinates: [number, number]
  riskLevel: string
  riskScore: number
  sentimentScore: number
  trafficIndex: number
  headline: string
  impactScore: number
}

const HOTSPOT_IDS = ['USA', 'IND', 'CHN', 'NGA', 'BRA', 'DEU', 'JPN', 'ARE', 'GBR', 'AUS']

function focusHotspot(hotspot: Hotspot) {
  window.dispatchEvent(new CustomEvent('world:focusLocation', {
    detail: {
      id: hotspot.id,
      name: hotspot.name,
      countryCode: hotspot.countryCode,
      coordinates: hotspot.coordinates,
    },
  }))
}

function buildHotspot(id: string): Hotspot | null {
  const location = KNOWN_LOCATIONS[id]
  if (!location) return null
  const data = getMockRealityData(id, location.name)
  const impactScore =
    data.riskScore * 0.58 +
    (100 - data.sentimentScore) * 0.27 +
    data.trafficIndex * 0.15

  return {
    id: location.id,
    name: location.name,
    flagEmoji: location.flagEmoji,
    countryCode: location.countryCode,
    coordinates: location.coordinates,
    riskLevel: data.riskLevel,
    riskScore: data.riskScore,
    sentimentScore: data.sentimentScore,
    trafficIndex: data.trafficIndex,
    headline: data.events[0]?.headline ?? 'No major events detected.',
    impactScore,
  }
}

export function GlobalSpotlight() {
  const hotspots = useMemo(
    () =>
      HOTSPOT_IDS
        .map(buildHotspot)
        .filter((h): h is Hotspot => h !== null)
        .sort((a, b) => b.impactScore - a.impactScore)
        .slice(0, 5),
    []
  )

  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % hotspots.length)
    }, 4200)
    return () => clearInterval(timer)
  }, [hotspots.length])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '5') {
        const index = Number(e.key) - 1
        const hotspot = hotspots[index]
        if (hotspot) focusHotspot(hotspot)
      }
      if (e.key === 'Enter') {
        const hotspot = hotspots[activeIndex]
        if (hotspot) focusHotspot(hotspot)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [activeIndex, hotspots])

  if (hotspots.length === 0) return null

  return (
    <motion.div
      className="absolute right-5 top-[88px] z-30 w-[360px] max-w-[92vw]"
      initial={{ opacity: 0, y: -12, x: 20 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="glass panel-shadow rounded-2xl overflow-hidden border border-cyan/15">
        <div className="relative px-4 py-3 border-b border-white/[0.06]">
          <div className="absolute inset-x-0 top-0 h-px border-flow opacity-70" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radar size={12} className="text-cyan/80" />
              <span className="font-mono text-[10px] tracking-[0.2em] text-cyan/80 uppercase">
                Global Spotlight
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles size={11} className="text-amber/80" />
              <span className="font-mono text-[9px] text-text-2/70">Press 1-5</span>
            </div>
          </div>
        </div>

        <div className="p-3 flex flex-col gap-2">
          {hotspots.map((h, i) => {
            const active = i === activeIndex
            const riskColor = getRiskColor(h.riskLevel)
            const sentimentColor = getSentimentColor(h.sentimentScore)
            return (
              <motion.button
                key={h.id}
                onClick={() => focusHotspot(h)}
                className="relative w-full rounded-xl text-left border transition-all duration-300 p-3"
                style={{
                  borderColor: active ? 'rgba(0,212,255,0.35)' : 'rgba(255,255,255,0.08)',
                  background: active ? 'rgba(0,212,255,0.07)' : 'rgba(255,255,255,0.02)',
                  boxShadow: active ? '0 0 24px rgba(0,212,255,0.15)' : 'none',
                }}
                animate={{ scale: active ? 1.01 : 1 }}
                transition={{ type: 'spring', damping: 24, stiffness: 220 }}
              >
                <div className="flex items-start gap-2">
                  <div className="pt-0.5">
                    <span className="font-mono text-[10px] text-cyan/70 tabular-nums">{i + 1}.</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-lg leading-none">{h.flagEmoji ?? '🌍'}</span>
                      <span className="font-display text-sm font-semibold text-text-0">{h.name}</span>
                    </div>

                    <div className="mt-1.5 flex items-center gap-3">
                      <span className="font-mono text-[10px] tabular-nums" style={{ color: riskColor }}>
                        RISK {h.riskScore}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums" style={{ color: sentimentColor }}>
                        SENT {h.sentimentScore}
                      </span>
                      <span className="font-mono text-[10px] text-text-2/70 tabular-nums">
                        TRAFFIC {h.trafficIndex}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[11px] text-text-1 line-clamp-2 leading-snug">
                      {h.headline}
                    </p>
                  </div>
                  <ArrowUpRight size={12} className="text-cyan/65 shrink-0 mt-0.5" />
                </div>

                <div className="mt-2 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, rgba(244,63,94,0.8), rgba(245,158,11,0.85), rgba(0,212,255,0.9))',
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, h.impactScore)}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
              </motion.button>
            )
          })}
        </div>

        <div className="px-4 py-2.5 border-t border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Target size={10} className="text-cyan/70" />
            <span className="font-mono text-[9px] text-text-2/75 tracking-widest uppercase">
              Enter to track active hotspot
            </span>
          </div>
          <span className="font-mono text-[9px] text-text-2/45">
            Real-time command deck
          </span>
        </div>
      </div>
    </motion.div>
  )
}

