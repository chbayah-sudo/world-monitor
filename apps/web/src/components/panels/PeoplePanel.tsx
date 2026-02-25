'use client'

import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { useWorldStore } from '@/store/worldStore'
import type { AgentArchetype, AgentState, MapAgent, Persona } from '@/types'

// ─── Config ───────────────────────────────────────────────────────────────────

const ARCHETYPE_CFG: Record<AgentArchetype, { label: string; color: string }> = {
  professional: { label: 'Professional', color: '#00d4ff' },
  student:      { label: 'Student',      color: '#a78bfa' },
  worker:       { label: 'Worker',       color: '#fbbf24' },
  elderly:      { label: 'Elderly',      color: '#94a3b8' },
  tourist:      { label: 'Tourist',      color: '#34d399' },
}

const STATE_CFG: Record<AgentState, { label: string; color: string; icon: string }> = {
  walking:     { label: 'Moving',     color: '#00d4ff', icon: '↗' },
  idle:        { label: 'Idle',       color: '#505870', icon: '·' },
  distressed:  { label: 'Distressed', color: '#f43f5e', icon: '!' },
  celebrating: { label: 'Active',     color: '#10b981', icon: '★' },
}

const PERSONA_AVATARS: Record<string, string> = {
  professional: '👔',
  student:      '🎓',
  worker:       '⚙️',
  elderly:      '🧓',
  tourist:      '🗺️',
}

// ─── Snapshot type (computed at 1 Hz) ────────────────────────────────────────

interface PanelSnapshot {
  total: number
  simTime: string
  locationName: string
  archetypeCounts: Record<AgentArchetype, number>
  stateCounts: Record<AgentState, number>
  featured: MapAgent[]
  personas: Persona[]
}

function computeSnapshot(): PanelSnapshot | null {
  const state = useWorldStore.getState()
  if (!state.selectedLocation || !state.agents.length) return null

  const archetypeCounts = {} as Record<AgentArchetype, number>
  const stateCounts     = {} as Record<AgentState, number>

  for (const a of state.agents) {
    archetypeCounts[a.archetype] = (archetypeCounts[a.archetype] ?? 0) + 1
    stateCounts[a.state]         = (stateCounts[a.state] ?? 0) + 1
  }

  const priority: AgentState[] = ['distressed', 'celebrating', 'walking', 'idle']
  const featured = priority
    .flatMap((s) => state.agents.filter((a) => a.state === s).slice(0, 4))
    .slice(0, 8)

  const h = Math.floor(state.timelinePosition / 3600) % 24
  const m = Math.floor((state.timelinePosition % 3600) / 60)
  const simTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`

  return {
    total: state.agents.length,
    simTime,
    locationName: state.selectedLocation.name,
    archetypeCounts,
    stateCounts,
    featured,
    personas: state.personas,
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatBar({
  label, value, total, color,
}: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? (value / total) * 100 : 0
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-[10px] text-text-2 w-20 shrink-0">{label}</span>
      <div className="flex-1 h-1 rounded-full bg-surface-3 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <span className="font-mono text-[10px] tabular-nums w-8 text-right" style={{ color }}>
        {value}
      </span>
    </div>
  )
}

// AgentCard: no entry animation — avoids jitter when parent re-renders at 1 Hz
function AgentCard({
  name, archetype, state, stress,
}: { name: string; archetype: AgentArchetype; state: AgentState; stress: number }) {
  const arch = ARCHETYPE_CFG[archetype]
  const st   = STATE_CFG[state]
  return (
    <div
      className="flex items-center gap-3 px-3 py-2 rounded-xl border border-white/5 bg-surface-1/60"
    >
      {/* Avatar circle */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 border"
        style={{ borderColor: `${arch.color}40`, background: `${arch.color}18` }}
      >
        {PERSONA_AVATARS[archetype]}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-semibold text-text-0 truncate">{name}</span>
          <span className="font-mono text-[10px] ml-1 shrink-0" style={{ color: st.color }}>
            {st.icon} {st.label}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="font-mono text-[10px] text-text-2">{arch.label}</span>
          {/* Stress bar */}
          <div className="flex-1 h-0.5 rounded-full bg-surface-3 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${stress}%`,
                background: stress > 70 ? '#f43f5e' : stress > 40 ? '#fbbf24' : '#10b981',
              }}
            />
          </div>
          <span className="font-mono text-[10px] text-text-2 tabular-nums">{stress.toFixed(0)}</span>
        </div>
      </div>
    </div>
  )
}

function PersonaCard({
  emoji, name, job, activity, mood, i,
}: { emoji: string; name: string; job: string; activity: string; mood: number; i: number }) {
  return (
    <motion.div
      className="rounded-xl border border-white/[0.07] bg-surface-2/50 p-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + i * 0.08 }}
    >
      <div className="flex items-start gap-3">
        <span className="text-xl">{emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-xs font-semibold text-text-0">{name}</p>
          <p className="font-mono text-[10px] text-text-2 truncate">{job}</p>
        </div>
        {/* Mood gauge */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="font-mono text-[9px] text-text-2 uppercase tracking-widest">mood</span>
          <span
            className="font-mono text-xs font-bold tabular-nums"
            style={{ color: mood > 65 ? '#10b981' : mood > 40 ? '#fbbf24' : '#f43f5e' }}
          >
            {mood}
          </span>
        </div>
      </div>
      <p className="mt-2 font-mono text-[10px] text-text-2 leading-relaxed line-clamp-2 italic">
        "{activity}"
      </p>
    </motion.div>
  )
}

// ─── Main Panel ───────────────────────────────────────────────────────────────

export function PeoplePanel() {
  // Only subscribe to selectedLocation for mount/unmount — zero 60fps re-renders
  const selectedLocation = useWorldStore((s) => s.selectedLocation)

  const [snapshot, setSnapshot] = useState<PanelSnapshot | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!selectedLocation) {
      setSnapshot(null)
      return
    }

    // Compute immediately, then refresh at 1 Hz
    setSnapshot(computeSnapshot())
    intervalRef.current = setInterval(() => {
      setSnapshot(computeSnapshot())
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [selectedLocation])

  if (!selectedLocation || !snapshot) return null

  return (
    <motion.div
      className="absolute left-0 top-0 bottom-0 z-20 w-72 flex flex-col panel-shadow"
      style={{ background: 'rgba(5,5,15,0.82)', backdropFilter: 'blur(28px) saturate(160%)', borderRight: '1px solid rgba(100,120,200,0.12)' }}
      initial={{ x: -288 }}
      animate={{ x: 0 }}
      exit={{ x: -288 }}
      transition={{ type: 'spring', damping: 26, stiffness: 200 }}
    >
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="px-4 pt-16 pb-3 border-b border-white/[0.06]">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="live-dot w-1.5 h-1.5 rounded-full bg-cyan" />
            <span className="font-mono text-[10px] text-text-2 tracking-[0.2em] uppercase">Sim Population</span>
          </div>
          {/* Fly-to-agents button */}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('world:flyToAgents'))}
            className="font-mono text-[9px] text-cyan/60 hover:text-cyan border border-cyan/20 hover:border-cyan/50 rounded-full px-2 py-0.5 transition-all"
          >
            ⊙ VIEW
          </button>
        </div>
        <div className="flex items-end justify-between">
          <span className="font-display text-2xl font-semibold text-text-0 tabular-nums">
            {snapshot.total.toLocaleString()}
          </span>
          <span className="font-mono text-xs text-text-2">{snapshot.simTime} · {snapshot.locationName}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">

        {/* ── Archetype breakdown ───────────────────────────── */}
        <section>
          <p className="font-mono text-[9px] text-text-2 tracking-[0.18em] uppercase mb-2">Archetypes</p>
          <div className="space-y-1.5">
            {(Object.keys(ARCHETYPE_CFG) as AgentArchetype[]).map((arch) => (
              <StatBar
                key={arch}
                label={ARCHETYPE_CFG[arch].label}
                value={snapshot.archetypeCounts[arch] ?? 0}
                total={snapshot.total}
                color={ARCHETYPE_CFG[arch].color}
              />
            ))}
          </div>
        </section>

        {/* ── State summary ─────────────────────────────────── */}
        <section>
          <p className="font-mono text-[9px] text-text-2 tracking-[0.18em] uppercase mb-2">Activity</p>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(STATE_CFG) as AgentState[]).map((s) => {
              const cfg = STATE_CFG[s]
              const n   = snapshot.stateCounts[s] ?? 0
              const pct = ((n / snapshot.total) * 100).toFixed(0)
              return (
                <div key={s} className="rounded-lg border border-white/[0.05] bg-surface-1/50 px-2.5 py-2">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-sm" style={{ color: cfg.color }}>{cfg.icon}</span>
                    <span className="font-mono text-[10px] text-text-2">{cfg.label}</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-sm font-bold tabular-nums" style={{ color: cfg.color }}>{n}</span>
                    <span className="font-mono text-[10px] text-text-2">{pct}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* ── Featured agents ───────────────────────────────── */}
        {snapshot.featured.length > 0 && (
          <section>
            <p className="font-mono text-[9px] text-text-2 tracking-[0.18em] uppercase mb-2">Agents on Map</p>
            <div className="space-y-1.5">
              {snapshot.featured.map((a, i) => (
                <AgentCard
                  key={a.id}
                  name={a.name ?? `Agent ${i + 1}`}
                  archetype={a.archetype}
                  state={a.state}
                  stress={a.stress}
                />
              ))}
            </div>
          </section>
        )}

        {/* ── Deep personas ─────────────────────────────────── */}
        {snapshot.personas.length > 0 && (
          <section>
            <p className="font-mono text-[9px] text-text-2 tracking-[0.18em] uppercase mb-2">Profiles</p>
            <div className="space-y-2">
              {snapshot.personas.map((p, i) => (
                <PersonaCard
                  key={p.id}
                  emoji={p.avatar}
                  name={p.name}
                  job={p.job}
                  activity={p.currentActivity}
                  mood={p.mood}
                  i={i}
                />
              ))}
            </div>
          </section>
        )}

      </div>

      {/* ── Footer ─────────────────────────────────────────── */}
      <div className="px-4 py-3 border-t border-white/[0.06]">
        <p className="font-mono text-[9px] text-text-2/40 tracking-widest uppercase text-center">
          Digital Twin · {snapshot.locationName}
        </p>
      </div>
    </motion.div>
  )
}
