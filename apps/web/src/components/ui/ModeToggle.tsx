'use client'

import { motion } from 'framer-motion'
import { Eye, Cpu, FlaskConical } from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'
import { cn } from '@/lib/utils'
import type { AppMode } from '@/types'

const MODES: {
  id: AppMode
  label: string
  icon: typeof Eye
  color: string
  glow: string
  bg: string
}[] = [
  {
    id: 'reality',
    label: 'Reality',
    icon: Eye,
    color: 'text-cyan',
    glow: 'shadow-[0_0_16px_rgba(0,212,255,0.35)]',
    bg: 'bg-cyan/10',
  },
  {
    id: 'simulation',
    label: 'Simulation',
    icon: Cpu,
    color: 'text-violet',
    glow: 'shadow-[0_0_16px_rgba(124,58,237,0.35)]',
    bg: 'bg-violet/10',
  },
  {
    id: 'scenario',
    label: 'Scenario',
    icon: FlaskConical,
    color: 'text-amber',
    glow: 'shadow-[0_0_16px_rgba(245,158,11,0.35)]',
    bg: 'bg-amber/10',
  },
]

export function ModeToggle() {
  const { mode, setMode, selectedLocation, rightPanelOpen, setRightPanelOpen } = useWorldStore()

  return (
    <motion.div
      className="glass rounded-full p-1 flex items-center gap-0.5 flex-nowrap"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 24, stiffness: 200, delay: 0.2 }}
    >
      {MODES.map((m) => {
        const Icon = m.icon
        const isActive = mode === m.id
        return (
          <button
            key={m.id}
            onClick={() => {
              setMode(m.id)
              if (selectedLocation) setRightPanelOpen(true)
            }}
            className={cn(
              'relative flex items-center justify-center gap-2 px-4 py-2 min-w-[106px] rounded-full transition-all duration-300',
              'text-xs font-display font-medium tracking-wide',
              isActive ? [m.color, m.glow, m.bg] : 'text-text-2 hover:text-text-1'
            )}
          >
            {isActive && (
              <motion.div
                layoutId="mode-pill"
                className={cn(
                  'absolute inset-0 rounded-full',
                  m.bg
                )}
                transition={{ type: 'spring', damping: 22, stiffness: 250 }}
              />
            )}
            <Icon size={13} className="relative z-10" />
            <span className="relative z-10">{m.label}</span>
          </button>
        )
      })}

      {selectedLocation && (
        <button
          onClick={() => setRightPanelOpen(!rightPanelOpen)}
          className={cn(
            'relative flex items-center justify-center gap-2 px-4 py-2 min-w-[96px] rounded-full transition-all duration-300',
            'text-xs font-display font-medium tracking-wide',
            rightPanelOpen
              ? 'text-cyan bg-cyan/10 shadow-[0_0_16px_rgba(0,212,255,0.25)]'
              : 'text-text-2 hover:text-text-1'
          )}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          <span>Control</span>
        </button>
      )}
    </motion.div>
  )
}
