'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Newspaper, Cloud, TrendingUp, Users, AlertOctagon, Car } from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'
import { cn } from '@/lib/utils'
import type { LayerType } from '@/types'

const LAYERS: {
  id: LayerType
  label: string
  icon: typeof Newspaper
  color: string
  activeColor: string
}[] = [
  { id: 'news', label: 'News', icon: Newspaper, color: 'text-text-2', activeColor: 'text-cyan' },
  { id: 'weather', label: 'Weather', icon: Cloud, color: 'text-text-2', activeColor: 'text-sky-400' },
  { id: 'economy', label: 'Economy', icon: TrendingUp, color: 'text-text-2', activeColor: 'text-amber' },
  { id: 'mobility', label: 'Traffic', icon: Car, color: 'text-text-2', activeColor: 'text-emerald' },
  { id: 'sentiment', label: 'Pulse', icon: Users, color: 'text-text-2', activeColor: 'text-violet' },
  { id: 'risk', label: 'Risk', icon: AlertOctagon, color: 'text-text-2', activeColor: 'text-rose' },
]

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const item = {
  hidden: { x: -20, opacity: 0 },
  visible: { x: 0, opacity: 1 },
}

export function LayerControls() {
  const { activeLayers, toggleLayer } = useWorldStore()

  return (
    <motion.div
      className="glass rounded-2xl p-2 flex flex-col gap-1"
      variants={container}
      initial="hidden"
      animate="visible"
    >
      <p className="font-mono text-[9px] text-text-2/60 tracking-widest px-2 pt-1 pb-0.5 uppercase">
        Layers
      </p>

      {LAYERS.map((layer) => {
        const Icon = layer.icon
        const isActive = activeLayers.has(layer.id)

        return (
          <motion.button
            key={layer.id}
            variants={item}
            onClick={() => toggleLayer(layer.id)}
            className={cn(
              'group flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-all duration-200',
              'w-full text-left',
              isActive
                ? 'bg-white/5 border border-white/8'
                : 'hover:bg-white/3'
            )}
          >
            <div
              className={cn(
                'w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-200',
                isActive ? 'bg-white/8' : 'bg-transparent'
              )}
            >
              <Icon
                size={12}
                className={cn(
                  'transition-colors duration-200',
                  isActive ? layer.activeColor : layer.color
                )}
              />
            </div>

            <span
              className={cn(
                'font-display text-[11px] font-medium transition-colors duration-200',
                isActive ? 'text-text-0' : 'text-text-2 group-hover:text-text-1'
              )}
            >
              {layer.label}
            </span>

            <AnimatePresence>
              {isActive && (
                <motion.div
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', damping: 20 }}
                />
              )}
            </AnimatePresence>
          </motion.button>
        )
      })}
    </motion.div>
  )
}
