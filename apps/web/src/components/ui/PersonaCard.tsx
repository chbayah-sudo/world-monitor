'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, MapPin, Briefcase, Heart, Zap, Users } from 'lucide-react'
import { cn, getIncomeBandLabel, getMoodEmoji } from '@/lib/utils'
import type { Persona } from '@/types'

interface PersonaCardProps {
  persona: Persona
  index: number
}

function MetricBar({
  value,
  color,
  label,
}: {
  value: number
  color: string
  label: string
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-[9px] text-text-2/70 w-12 shrink-0 tracking-wide uppercase">
        {label}
      </span>
      <div className="flex-1 h-1 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        />
      </div>
      <span className="font-mono text-[10px] text-text-2 tabular-nums w-7 text-right">
        {value}
      </span>
    </div>
  )
}

export function PersonaCard({ persona, index }: PersonaCardProps) {
  const [expanded, setExpanded] = useState(index === 0)

  const incomeBandColor = {
    low: '#f43f5e',
    middle: '#f59e0b',
    'upper-middle': '#10b981',
    high: '#00d4ff',
  }[persona.incomeBand]

  return (
    <motion.div
      className={cn(
        'rounded-2xl border border-white/[0.06] overflow-hidden',
        'bg-gradient-to-b from-white/[0.03] to-transparent',
        'transition-all duration-300',
        expanded ? 'border-white/10' : 'hover:border-white/8'
      )}
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 22, delay: index * 0.08 }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-start gap-3 p-3 text-left"
      >
        {/* Avatar */}
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-xl flex-shrink-0">
          {persona.avatar}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display font-semibold text-sm text-text-0">
              {persona.name}
            </span>
            <span className="text-text-2 text-xs">·</span>
            <span className="font-mono text-[11px] text-text-2">{persona.age}</span>
            <span className="text-lg">{getMoodEmoji(persona.mood)}</span>
          </div>

          <div className="flex items-center gap-1.5 mt-0.5">
            <Briefcase size={10} className="text-text-2/60" />
            <span className="text-[11px] text-text-1 truncate">{persona.job}</span>
          </div>

          <div className="flex items-center gap-3 mt-1.5">
            <span
              className="font-mono text-[9px] px-1.5 py-0.5 rounded tracking-wide"
              style={{ color: incomeBandColor, background: `${incomeBandColor}18` }}
            >
              {getIncomeBandLabel(persona.incomeBand).toUpperCase()}
            </span>
            <div className="flex items-center gap-1">
              <MapPin size={9} className="text-text-2/50" />
              <span className="text-[10px] text-text-2/70">{persona.locationLabel}</span>
            </div>
          </div>
        </div>

        <ChevronDown
          size={14}
          className={cn(
            'text-text-2 mt-1 flex-shrink-0 transition-transform duration-300',
            expanded && 'rotate-180'
          )}
        />
      </button>

      {/* Expanded Content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 flex flex-col gap-3 border-t border-white/[0.04] pt-3">

              {/* Metrics */}
              <div className="flex flex-col gap-1.5">
                <MetricBar value={persona.mood} color="#10b981" label="Mood" />
                <MetricBar value={100 - persona.stress} color="#00d4ff" label="Calm" />
                <MetricBar value={persona.energy} color="#f59e0b" label="Energy" />
              </div>

              {/* Current Activity */}
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.04] p-2.5">
                <p className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase mb-1">
                  Now
                </p>
                <p className="text-[12px] text-text-1">{persona.currentActivity}</p>
                {persona.currentDecision && (
                  <>
                    <div className="w-full h-px bg-white/[0.04] my-2" />
                    <p className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase mb-1">
                      Deciding
                    </p>
                    <p className="text-[12px] text-amber italic">
                      "{persona.currentDecision}"
                    </p>
                  </>
                )}
              </div>

              {/* Daily Routine (abbreviated) */}
              <div>
                <p className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase mb-2">
                  Today's Routine
                </p>
                <div className="flex flex-col gap-1">
                  {persona.routine.slice(0, 4).map((step, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className="font-mono text-[10px] text-text-2 tabular-nums w-10 flex-shrink-0 mt-px">
                        {step.time}
                      </span>
                      <span className="text-[11px] text-text-1 leading-snug">
                        {step.activity}
                      </span>
                      {step.cost !== undefined && step.cost > 0 && (
                        <span className="font-mono text-[10px] text-text-2/50 ml-auto flex-shrink-0">
                          {persona.spending.currency}{step.cost.toLocaleString()}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-white/[0.025] p-2 text-center">
                  <Heart size={11} className="text-rose mx-auto mb-1" />
                  <p className="font-mono text-[9px] text-text-2 tracking-wide">SOCIAL</p>
                  <p className="font-display font-semibold text-xs text-text-0">{persona.socialActivity}%</p>
                </div>
                <div className="rounded-xl bg-white/[0.025] p-2 text-center">
                  <Zap size={11} className="text-amber mx-auto mb-1" />
                  <p className="font-mono text-[9px] text-text-2 tracking-wide">RISK</p>
                  <p className="font-display font-semibold text-xs text-text-0">{persona.riskExposure}%</p>
                </div>
                <div className="rounded-xl bg-white/[0.025] p-2 text-center">
                  <Users size={11} className="text-violet mx-auto mb-1" />
                  <p className="font-mono text-[9px] text-text-2 tracking-wide">KM/DAY</p>
                  <p className="font-display font-semibold text-xs text-text-0">{persona.mobility.dailyKm}</p>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
