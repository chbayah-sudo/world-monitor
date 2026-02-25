'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Cpu,
  Play,
  Zap,
  Wifi,
  WifiOff,
  CloudLightning,
  TrendingDown,
  RefreshCw,
  FlaskConical,
} from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'
import { PersonaCard } from '@/components/ui/PersonaCard'
import { getMockPersonas } from '@/lib/mockData'
import { cn } from '@/lib/utils'

function SimSlider({
  label,
  description,
  value,
  onChange,
  color = 'cyan',
  formatFn,
}: {
  label: string
  description: string
  value: number
  onChange: (v: number) => void
  color?: 'cyan' | 'violet' | 'amber' | 'rose'
  formatFn?: (v: number) => string
}) {
  const colorMap = {
    cyan: '#00d4ff',
    violet: '#7c3aed',
    amber: '#f59e0b',
    rose: '#f43f5e',
  }
  const col = colorMap[color]
  const label2 = formatFn ? formatFn(value) : `${Math.round(value * 100)}%`

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-display text-[12px] font-medium text-text-0">{label}</span>
          <span className="font-mono text-[10px] text-text-2/60 ml-2">{description}</span>
        </div>
        <span
          className="font-mono text-[11px] font-semibold tabular-nums"
          style={{ color: col }}
        >
          {label2}
        </span>
      </div>
      <div className="relative">
        <div
          className="absolute inset-y-0 left-0 rounded-full pointer-events-none"
          style={{
            width: `${value * 100}%`,
            background: `${col}25`,
          }}
        />
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className={cn('w-full', color !== 'cyan' && color)}
          style={{ accentColor: col }}
        />
      </div>
    </div>
  )
}

export function SimulationPanel() {
  const {
    selectedLocation,
    personas,
    setPersonas,
    simulationParams,
    updateSimParams,
    isSimulating,
    setSimulating,
    triggerSimulation,
    setRightPanelOpen,
    mode,
  } = useWorldStore()

  // Re-generate personas when params change
  useEffect(() => {
    if (!selectedLocation) return
    const updated = getMockPersonas(
      selectedLocation.id,
      selectedLocation.name,
      simulationParams
    )
    setPersonas(updated)
  }, [simulationParams, selectedLocation, setPersonas])

  const runSimulation = async () => {
    setSimulating(true)
    // TODO: Call simulation engine API
    await new Promise((r) => setTimeout(r, 1800))
    triggerSimulation()
    setSimulating(false)
  }

  if (!selectedLocation) return null

  const accentColor = mode === 'scenario' ? 'text-amber' : 'text-violet'
  const accentBg = mode === 'scenario' ? 'bg-amber/5 border-amber/10' : 'bg-violet/5 border-violet/10'
  const liveColor = mode === 'scenario' ? 'bg-amber' : 'bg-violet'

  return (
    <div className="h-full flex flex-col glass border-l border-white/[0.05] panel-shadow">
      {/* ── Header ────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 px-5 py-4 border-b border-white/[0.05]">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Cpu size={11} className={accentColor} />
              <span className={cn('font-mono text-[10px] tracking-widest uppercase', accentColor)}>
                {mode === 'scenario' ? 'Scenario Studio' : 'Simulation Engine'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {selectedLocation.flagEmoji && (
                <span className="text-2xl">{selectedLocation.flagEmoji}</span>
              )}
              <h2 className="font-display font-bold text-xl text-text-0">
                {selectedLocation.name}
              </h2>
            </div>
            <p className="font-mono text-[11px] text-text-2 mt-0.5">
              {personas.length} active persona{personas.length !== 1 ? 's' : ''} · Agent-based model
            </p>
          </div>

          <button
            onClick={() => setRightPanelOpen(false)}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors mt-0.5"
          >
            <X size={13} className="text-text-2" />
          </button>
        </div>
      </div>

      {/* ── Scrollable Content ────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">

        {/* ── Scenario Controls ─────────────────────────────────── */}
        <motion.div
          className={cn('rounded-2xl border p-4 flex flex-col gap-4', accentBg)}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-2">
            <FlaskConical size={11} className={accentColor} />
            <span className={cn('font-mono text-[10px] tracking-widest uppercase', accentColor)}>
              Scenario Parameters
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <SimSlider
              label="Economic Stress"
              description="inflation / unemployment"
              value={simulationParams.economyStress}
              onChange={(v) => updateSimParams({ economyStress: v })}
              color="amber"
            />
            <SimSlider
              label="Weather Severity"
              description="storms / heat / flooding"
              value={simulationParams.weatherSeverity}
              onChange={(v) => updateSimParams({ weatherSeverity: v })}
              color="cyan"
            />
            <SimSlider
              label="Sentiment Shift"
              description="public mood modifier"
              value={(simulationParams.sentimentShift + 1) / 2}
              onChange={(v) => updateSimParams({ sentimentShift: v * 2 - 1 })}
              color="violet"
              formatFn={(v) => {
                const shifted = v * 2 - 1
                return shifted >= 0 ? `+${(shifted * 100).toFixed(0)}%` : `${(shifted * 100).toFixed(0)}%`
              }}
            />
          </div>

          {/* Connectivity Toggle */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <div className="flex items-center gap-2">
              {simulationParams.connectivityOutage
                ? <WifiOff size={12} className="text-rose" />
                : <Wifi size={12} className="text-emerald" />
              }
              <span className="font-display text-[12px] text-text-0">Connectivity Outage</span>
            </div>
            <button
              onClick={() => updateSimParams({ connectivityOutage: !simulationParams.connectivityOutage })}
              className={cn(
                'relative w-10 h-5 rounded-full transition-all duration-300',
                simulationParams.connectivityOutage ? 'bg-rose/40' : 'bg-white/10'
              )}
            >
              <motion.div
                className={cn(
                  'absolute top-0.5 w-4 h-4 rounded-full shadow-sm',
                  simulationParams.connectivityOutage ? 'bg-rose' : 'bg-white/50'
                )}
                animate={{ x: simulationParams.connectivityOutage ? 22 : 2 }}
                transition={{ type: 'spring', damping: 22, stiffness: 300 }}
              />
            </button>
          </div>

          {/* Time Horizon */}
          <div>
            <p className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase mb-2">
              Simulation Horizon
            </p>
            <div className="flex gap-2">
              {(['24h', '7d', '30d'] as const).map((h) => (
                <button
                  key={h}
                  onClick={() => updateSimParams({ timeHorizon: h })}
                  className={cn(
                    'flex-1 py-1.5 rounded-xl text-[11px] font-mono font-medium transition-all duration-200',
                    simulationParams.timeHorizon === h
                      ? 'bg-violet/20 text-violet border border-violet/30'
                      : 'bg-white/5 text-text-2 hover:text-text-1 border border-transparent'
                  )}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          {/* Run Button */}
          <button
            onClick={runSimulation}
            disabled={isSimulating}
            className={cn(
              'flex items-center justify-center gap-2 w-full py-3 rounded-xl font-display font-semibold text-sm',
              'transition-all duration-300',
              isSimulating
                ? 'bg-violet/20 text-violet/60 cursor-not-allowed'
                : 'bg-violet/20 hover:bg-violet/30 text-violet border border-violet/30 hover:border-violet/50 hover:shadow-[0_0_20px_rgba(124,58,237,0.2)]'
            )}
          >
            {isSimulating ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                Simulating...
              </>
            ) : (
              <>
                <Play size={14} />
                Run Simulation
              </>
            )}
          </button>
        </motion.div>

        {/* ── Personas ──────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase">
              Simulated Personas
            </p>
            <div className="flex items-center gap-1.5">
              <span className={cn('live-dot w-1.5 h-1.5 rounded-full', liveColor)} />
              <span className="font-mono text-[10px] text-text-2">
                {simulationParams.timeHorizon}
              </span>
            </div>
          </div>

          <AnimatePresence>
            {isSimulating ? (
              <motion.div
                key="loading"
                className="flex flex-col items-center justify-center py-12 gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-2 border-violet/20 animate-ping" />
                  <div className="absolute inset-2 rounded-full border-2 border-violet/40 border-t-violet animate-spin" />
                </div>
                <p className="font-mono text-[11px] text-text-2">
                  Running agent simulations...
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="personas"
                className="flex flex-col gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {personas.map((persona, i) => (
                  <PersonaCard key={persona.id} persona={persona} index={i} />
                ))}

                {personas.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-text-2 text-sm">No personas generated yet</p>
                    <p className="font-mono text-[10px] text-text-2/50 mt-1">
                      Click "Run Simulation" to generate
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Scenario outcome stub (V2) ─────────────────────── */}
        <motion.div
          className="rounded-2xl border border-white/[0.04] bg-white/[0.015] p-4"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-1.5 mb-3">
            <Zap size={10} className="text-amber/70" />
            <span className="font-mono text-[9px] text-text-2/60 tracking-widest uppercase">
              Scenario Outcomes (V2)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Mobility', delta: '-12%', positive: false },
              { label: 'Economy', delta: '-8%', positive: false },
              { label: 'Social', delta: '+5%', positive: true },
              { label: 'Resilience', delta: '+18%', positive: true },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-white/[0.02] p-2.5">
                <p className="font-mono text-[9px] text-text-2/60 tracking-wide">{item.label}</p>
                <p className={cn(
                  'font-display font-bold text-base mt-0.5',
                  item.positive ? 'text-emerald' : 'text-rose'
                )}>
                  {item.delta}
                </p>
              </div>
            ))}
          </div>
          <p className="font-mono text-[9px] text-text-2/30 mt-3 text-center">
            Connect simulation engine for live outcomes
          </p>
        </motion.div>

      </div>
    </div>
  )
}
