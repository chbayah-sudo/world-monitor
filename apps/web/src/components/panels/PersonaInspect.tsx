'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MapPin, Zap, Heart, Activity, Clock, TrendingUp, TrendingDown } from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'
import { cn } from '@/lib/utils'
import type { MapAgent } from '@/types'

const ARCHETYPE_LABELS: Record<string, string> = {
  professional: 'Professional',
  student:      'Student',
  worker:       'Worker',
  elderly:      'Elderly',
  tourist:      'Tourist',
}

const ARCHETYPE_COLORS: Record<string, string> = {
  professional: '#00d4ff',
  student:      '#7c3aed',
  worker:       '#f59e0b',
  elderly:      '#a0a8c0',
  tourist:      '#10b981',
}

const STATE_LABELS: Record<string, string> = {
  idle:        'Standing by',
  walking:     'In transit',
  distressed:  'Under stress',
  celebrating: 'Positive mood',
}

const STATE_COLORS: Record<string, string> = {
  idle:        '#a0a8c0',
  walking:     '#00d4ff',
  distressed:  '#f43f5e',
  celebrating: '#10b981',
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center">
        <span className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase">{label}</span>
        <span className="font-mono text-[10px] font-semibold tabular-nums" style={{ color }}>
          {Math.round(value)}
        </span>
      </div>
      <div className="h-1 rounded-full bg-white/8 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

function AgentCard({ agent }: { agent: MapAgent }) {
  const color = ARCHETYPE_COLORS[agent.archetype] ?? '#a0a8c0'
  const stateColor = STATE_COLORS[agent.state] ?? '#a0a8c0'

  return (
    <div className="flex flex-col gap-5">
      {/* Identity header */}
      <div className="flex items-start gap-4">
        {/* Avatar circle */}
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 border"
          style={{
            background: `${color}15`,
            borderColor: `${color}30`,
            boxShadow: `0 0 20px ${color}20`,
          }}
        >
          {agent.archetype === 'professional' ? '👔' :
           agent.archetype === 'student'      ? '🎓' :
           agent.archetype === 'worker'       ? '🔧' :
           agent.archetype === 'elderly'      ? '👴' : '🧳'}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="font-mono text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-full border"
              style={{ color, borderColor: `${color}40`, background: `${color}12` }}
            >
              {ARCHETYPE_LABELS[agent.archetype]}
            </span>
          </div>
          <p className="font-display font-semibold text-base text-text-0">
            Agent #{agent.id.split('-').pop()?.padStart(3, '0')}
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <div
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: stateColor }}
            />
            <span className="font-mono text-[10px]" style={{ color: stateColor }}>
              {STATE_LABELS[agent.state]}
            </span>
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="flex items-center gap-2 rounded-xl bg-white/[0.025] border border-white/[0.04] px-3 py-2.5">
        <MapPin size={10} className="text-cyan/60" />
        <span className="font-mono text-[10px] text-text-2">
          {agent.lat.toFixed(4)}°, {agent.lng.toFixed(4)}°
        </span>
        <span className="ml-auto font-mono text-[9px] text-text-2/40">
          bearing {Math.round(agent.bearing)}°
        </span>
      </div>

      {/* Stress metrics */}
      <div className="flex flex-col gap-3">
        <p className="font-mono text-[9px] text-text-2/50 tracking-widest uppercase">Agent Metrics</p>
        <StatBar
          label="Stress"
          value={agent.stress}
          color={agent.stress > 70 ? '#f43f5e' : agent.stress > 40 ? '#f59e0b' : '#10b981'}
        />
        <StatBar
          label="Mobility"
          value={agent.state === 'walking' ? 80 : 20}
          color="#00d4ff"
        />
        <StatBar
          label="Social Activity"
          value={agent.state === 'celebrating' ? 90 : agent.state === 'distressed' ? 15 : 50}
          color="#7c3aed"
        />
      </div>

      {/* Route summary */}
      <div className="rounded-xl bg-white/[0.02] border border-white/[0.04] p-3">
        <div className="flex items-center gap-1.5 mb-2">
          <Clock size={9} className="text-text-2/50" />
          <span className="font-mono text-[9px] text-text-2/50 tracking-widest uppercase">Daily Route</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald/70" />
            <span className="font-mono text-[10px] text-text-1">
              Home → 07:00 departure
            </span>
          </div>
          <div className="w-px h-3 bg-white/10 ml-[2px]" />
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan/70" />
            <span className="font-mono text-[10px] text-text-1">
              Work → 09:00 arrival
            </span>
          </div>
          <div className="w-px h-3 bg-white/10 ml-[2px]" />
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-violet/70" />
            <span className="font-mono text-[10px] text-text-1">
              Return → 18:30 home
            </span>
          </div>
        </div>
      </div>

      {/* Stress context */}
      <div
        className="rounded-xl p-3 border"
        style={{
          background: agent.stress > 70
            ? 'rgba(244,63,94,0.06)'
            : agent.stress > 40
            ? 'rgba(245,158,11,0.06)'
            : 'rgba(16,185,129,0.06)',
          borderColor: agent.stress > 70
            ? 'rgba(244,63,94,0.15)'
            : agent.stress > 40
            ? 'rgba(245,158,11,0.15)'
            : 'rgba(16,185,129,0.15)',
        }}
      >
        <div className="flex items-center gap-1.5 mb-1">
          <Activity size={9} className="text-text-2/60" />
          <span className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase">
            Status Assessment
          </span>
        </div>
        <p className="text-[12px] text-text-1 leading-relaxed">
          {agent.stress > 70
            ? 'This agent is experiencing elevated stress levels, likely due to economic pressure or adverse conditions in the simulation.'
            : agent.stress > 40
            ? 'Moderate stress detected. Agent is adapting to current conditions within tolerance thresholds.'
            : 'Agent is operating normally. Low stress, stable mobility patterns, routine conditions.'}
        </p>
      </div>
    </div>
  )
}

export function PersonaInspect() {
  const { selectedAgent, setSelectedAgent, personas } = useWorldStore()

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAgent(null)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [setSelectedAgent])

  // Find linked persona if available
  const linkedPersona = selectedAgent?.personaId
    ? personas.find((p) => p.id === selectedAgent.personaId)
    : null

  return (
    <AnimatePresence>
      {selectedAgent && (
        <>
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 z-40 bg-void/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedAgent(null)}
          />

          {/* Panel */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 z-50 max-h-[80vh] md:left-auto md:right-0 md:top-0 md:bottom-0 md:w-[380px] md:max-h-none"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 240 }}
          >
            <div className="h-full glass border-t border-l border-white/[0.06] panel-shadow flex flex-col rounded-t-2xl md:rounded-none overflow-hidden">
              {/* Header */}
              <div className="flex-shrink-0 px-5 py-4 border-b border-white/[0.05] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap size={12} className="text-cyan/70" />
                  <span className="font-mono text-[10px] text-cyan/70 tracking-widest uppercase">
                    Agent Intelligence
                  </span>
                </div>
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
                >
                  <X size={13} className="text-text-2" />
                </button>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto p-5">
                <AgentCard agent={selectedAgent} />

                {/* Linked persona section */}
                {linkedPersona && (
                  <motion.div
                    className="mt-5 pt-5 border-t border-white/[0.05]"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <p className="font-mono text-[9px] text-text-2/50 tracking-widest uppercase mb-3">
                      Linked Persona
                    </p>
                    <div className="flex items-center gap-3 rounded-xl bg-white/[0.025] border border-white/[0.04] p-3">
                      <span className="text-2xl">{linkedPersona.avatar}</span>
                      <div>
                        <p className="font-display font-semibold text-sm text-text-0">
                          {linkedPersona.name}
                        </p>
                        <p className="font-mono text-[10px] text-text-2 mt-0.5">
                          {linkedPersona.job} · {linkedPersona.locationLabel}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
