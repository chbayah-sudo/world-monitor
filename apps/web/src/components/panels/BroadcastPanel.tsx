'use client'

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, Wind, Droplets, Eye, TrendingUp, TrendingDown,
  Activity, Car, MessageSquare, AlertTriangle, Zap,
} from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'
import { EventFeed } from '@/components/ui/EventFeed'
import { cn, getRiskColor, getSentimentColor, formatChange } from '@/lib/utils'
import type { RealityData } from '@/types'

// ─── CountUp ──────────────────────────────────────────────────────────────────
function CountUp({ to, decimals = 0, suffix = '' }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!ref.current) return
    const duration = 900
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      if (ref.current) ref.current.textContent = (to * ease).toFixed(decimals) + suffix
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [to, decimals, suffix])
  return <span ref={ref}>0{suffix}</span>
}

// ─── Section header ───────────────────────────────────────────────────────────
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="font-mono text-[9px] tracking-[0.22em] text-text-2/70 uppercase">{children}</span>
      <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(80,100,180,0.15), transparent)' }} />
    </div>
  )
}

// ─── Metric tile ──────────────────────────────────────────────────────────────
function MetricTile({
  icon: Icon, label, value, unit, color = 'text-text-1',
}: {
  icon: typeof Wind; label: string; value: string | number; unit?: string; color?: string
}) {
  return (
    <div className="flex flex-col gap-1.5 p-3 rounded-lg border border-white/[0.04] bg-white/[0.02]">
      <div className="flex items-center gap-1.5">
        <Icon size={9} className={color} />
        <span className="font-mono text-[8px] text-text-2/60 tracking-widest uppercase">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={cn('font-display font-semibold text-sm tabular-nums', color)}>{value}</span>
        {unit && <span className="font-mono text-[9px] text-text-2/50">{unit}</span>}
      </div>
    </div>
  )
}

// ─── Arc gauge for sentiment ──────────────────────────────────────────────────
function SentimentArc({ score }: { score: number }) {
  const R = 36
  const circ = Math.PI * R          // half circle arc length
  const pct = score / 100
  const filled = circ * pct
  const color = score >= 65 ? '#10b981' : score >= 40 ? '#f59e0b' : '#f43f5e'

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: 96, height: 56 }}>
        <svg width="96" height="56" viewBox="0 0 96 56">
          {/* Track */}
          <path
            d="M 8 52 A 40 40 0 0 1 88 52"
            fill="none"
            stroke="rgba(80,100,180,0.12)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Filled */}
          <path
            d="M 8 52 A 40 40 0 0 1 88 52"
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={`${filled * (96/circ/Math.PI*Math.PI)} 9999`}
            style={{ filter: `drop-shadow(0 0 4px ${color}80)`, transition: 'stroke-dasharray 1s ease-out' }}
          />
          {/* Needle dot */}
          <circle
            cx={8 + 80 * pct}
            cy={52 - Math.sin(Math.PI * pct) * 40}
            r="3.5"
            fill={color}
            style={{ filter: `drop-shadow(0 0 5px ${color})` }}
          />
        </svg>
        {/* Score */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex flex-col items-center">
          <span className="font-display font-bold text-xl tabular-nums" style={{ color, textShadow: `0 0 12px ${color}80` }}>
            {score}
          </span>
        </div>
      </div>
      <span className="font-mono text-[8px] text-text-2/50 tracking-widest">SENTIMENT / 100</span>
    </div>
  )
}

// ─── Risk bar ─────────────────────────────────────────────────────────────────
function RiskBar({ score, level }: { score: number; level: string }) {
  const color = getRiskColor(level)
  const segments = [
    { label: 'LOW',  threshold: 25  },
    { label: 'MED',  threshold: 50  },
    { label: 'HIGH', threshold: 75  },
    { label: 'CRIT', threshold: 100 },
  ]
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase">Risk Index</span>
        <span className="font-mono text-[10px] font-semibold" style={{ color }}>
          {level.toUpperCase()} · {score}/100
        </span>
      </div>
      <div className="flex gap-1">
        {segments.map((seg, i) => {
          const active = score > seg.threshold - 25
          return (
            <div key={seg.label} className="flex-1 space-y-1">
              <div
                className="h-1.5 rounded-sm transition-all duration-700"
                style={{
                  background: active ? color : 'rgba(80,100,180,0.1)',
                  opacity: active ? 0.35 + i * 0.22 : 1,
                  boxShadow: active ? `0 0 6px ${color}60` : 'none',
                }}
              />
              <span className="font-mono text-[7px] text-text-2/30 tracking-wider block text-center">
                {seg.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Economy row ─────────────────────────────────────────────────────────────
function EconRow({ label, value, change, unit }: { label: string; value: string; change?: number; unit?: string }) {
  const up = (change ?? 0) >= 0
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0">
      <span className="font-mono text-[10px] text-text-2/70">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-display font-semibold text-xs text-text-0 tabular-nums">{value}{unit}</span>
        {change !== undefined && (
          <span className={cn('font-mono text-[10px] flex items-center gap-0.5', up ? 'text-emerald' : 'text-rose')}>
            {up ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
            {formatChange(change)}
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Main Panel ───────────────────────────────────────────────────────────────
export function BroadcastPanel() {
  const { selectedLocation, realityData, setRightPanelOpen } = useWorldStore()
  if (!selectedLocation) return null

  const data: RealityData | undefined = realityData[selectedLocation.id]

  return (
    <div
      className="h-full flex flex-col panel-shadow panel-shimmer"
      style={{
        background: 'rgba(5,5,18,0.94)',
        backdropFilter: 'blur(32px) saturate(180%)',
        borderLeft: '1px solid rgba(80,100,180,0.08)',
      }}
    >
      {/* ── Accent top border ─────────────────────────────────────────── */}
      <div className="h-px w-full border-flow flex-shrink-0" />

      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 px-5 pt-4 pb-3 border-b border-white/[0.04]">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-sm"
                style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)' }}>
                <Activity size={8} className="text-cyan" />
                <span className="font-mono text-[8px] text-cyan tracking-[0.2em] uppercase">Live Intelligence</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {selectedLocation.flagEmoji && (
                <span className="text-3xl leading-none">{selectedLocation.flagEmoji}</span>
              )}
              <div>
                <h2 className="font-display font-bold text-[22px] text-text-0 leading-tight tracking-wide">
                  {selectedLocation.name}
                </h2>
                <p className="font-mono text-[10px] text-text-2 mt-0.5">
                  {selectedLocation.timezone}
                  {selectedLocation.population > 0 && (
                    <> · <span className="text-text-1">
                      {(selectedLocation.population / 1_000_000).toFixed(1)}M
                    </span> pop.</>
                  )}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => setRightPanelOpen(false)}
            className="w-7 h-7 rounded-md flex items-center justify-center transition-colors mt-1 shrink-0"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <X size={12} className="text-text-2" />
          </button>
        </div>
      </div>

      {/* ── Scrollable Content ─────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        {data ? (
          <div className="p-5 flex flex-col gap-5">

            {/* ── AI Summary ────────────────────────────────────────── */}
            <motion.div
              className="rounded-lg p-4"
              style={{ background: 'rgba(0,212,255,0.03)', border: '1px solid rgba(0,212,255,0.1)' }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <div className="flex items-center gap-2 mb-2.5">
                <Zap size={9} className="text-cyan/70" />
                <span className="font-mono text-[8px] text-cyan/60 tracking-[0.2em] uppercase">
                  AI Situation Report
                </span>
              </div>
              <p className="text-[12px] text-text-1 leading-relaxed font-light">
                {data.aiSummary}
              </p>
            </motion.div>

            {/* ── Sentiment + Traffic ───────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <SectionLabel>Social Pulse</SectionLabel>
              <div className="flex items-center gap-4">
                <SentimentArc score={data.sentimentScore} />
                <div className="flex-1 space-y-3">
                  {/* Traffic */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <Car size={9} className="text-text-2/60" />
                        <span className="font-mono text-[8px] text-text-2/60 tracking-widest uppercase">Traffic</span>
                      </div>
                      <span className={cn(
                        'font-mono text-[11px] font-bold tabular-nums',
                        data.trafficIndex > 75 ? 'text-rose' : data.trafficIndex > 50 ? 'text-amber' : 'text-emerald'
                      )}>{data.trafficIndex}</span>
                    </div>
                    <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background: data.trafficIndex > 75 ? '#f43f5e' : data.trafficIndex > 50 ? '#f59e0b' : '#10b981',
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${data.trafficIndex}%` }}
                        transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                      />
                    </div>
                  </div>
                  {/* Message */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <MessageSquare size={9} className="text-text-2/50" />
                      <span className="font-mono text-[8px] text-text-2/50 tracking-widest uppercase">
                        {data.sentimentScore >= 65 ? 'Positive Mood' : data.sentimentScore >= 40 ? 'Neutral Mood' : 'Negative Mood'}
                      </span>
                    </div>
                    <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: getSentimentColor(data.sentimentScore) }}
                        initial={{ width: 0 }}
                        animate={{ width: `${data.sentimentScore}%` }}
                        transition={{ duration: 1.1, ease: 'easeOut', delay: 0.35 }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* ── Risk ──────────────────────────────────────────────── */}
            <motion.div
              className="rounded-lg p-3.5"
              style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.04)' }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <RiskBar score={data.riskScore} level={data.riskLevel} />
            </motion.div>

            {/* ── Weather ───────────────────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <SectionLabel>Atmosphere</SectionLabel>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl leading-none">{data.weather.icon}</span>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-bold text-2xl text-text-0 tabular-nums">
                      {data.weather.temp}°
                    </span>
                    <span className="font-mono text-xs text-text-2">C</span>
                    <span className="text-[12px] text-text-1 ml-1">{data.weather.condition}</span>
                  </div>
                  {data.weather.aqi !== undefined && (
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="font-mono text-[8px] text-text-2/60 tracking-wider">AQI</span>
                      <span className={cn(
                        'font-mono text-[11px] font-bold',
                        data.weather.aqi <= 50 ? 'text-emerald' : data.weather.aqi <= 100 ? 'text-amber' : 'text-rose'
                      )}>{data.weather.aqi}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <MetricTile icon={Wind}     label="Wind"     value={data.weather.windSpeed} unit="km/h" color="text-sky-400" />
                <MetricTile icon={Droplets} label="Humidity" value={data.weather.humidity}  unit="%"    color="text-blue-400" />
                <MetricTile icon={Eye}      label="Vis."     value={data.weather.visibility} unit="km"  color="text-text-1" />
              </div>
            </motion.div>

            {/* ── Economy ───────────────────────────────────────────── */}
            {(data.economy.stockIndex || data.economy.currencyPair) && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <SectionLabel>Market Signals</SectionLabel>
                <div className="rounded-lg overflow-hidden"
                  style={{ border: '1px solid rgba(80,100,180,0.08)', background: 'rgba(255,255,255,0.015)' }}>
                  <div className="px-3 py-1">
                    {data.economy.stockIndex && (
                      <EconRow
                        label={data.economy.stockIndex}
                        value={(data.economy.stockValue ?? 0).toLocaleString()}
                        change={data.economy.stockChange}
                      />
                    )}
                    {data.economy.currencyPair && (
                      <EconRow
                        label={data.economy.currencyPair}
                        value={(data.economy.currencyValue ?? 0).toFixed(4)}
                        change={data.economy.currencyChange}
                      />
                    )}
                    {data.economy.inflationRate !== undefined && (
                      <EconRow
                        label="Inflation"
                        value={data.economy.inflationRate.toString()}
                        unit="%"
                      />
                    )}
                    {data.economy.unemploymentRate !== undefined && (
                      <EconRow
                        label="Unemployment"
                        value={data.economy.unemploymentRate.toString()}
                        unit="%"
                      />
                    )}
                    {data.economy.gdpGrowth !== undefined && (
                      <EconRow
                        label="GDP Growth"
                        value={formatChange(data.economy.gdpGrowth)}
                      />
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Event Feed ────────────────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <SectionLabel>Live Events</SectionLabel>
              <EventFeed events={data.events} />
            </motion.div>

          </div>
        ) : (
          <div className="flex items-center justify-center h-40">
            <div className="flex flex-col items-center gap-3">
              <div className="w-5 h-5 rounded-full border border-cyan/20 border-t-cyan animate-spin" />
              <p className="font-mono text-[10px] text-text-2 tracking-widest">LOADING SIGNALS</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
