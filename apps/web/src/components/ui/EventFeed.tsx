'use client'

import { motion } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { cn, getCategoryColor, timeAgo } from '@/lib/utils'
import type { NewsEvent } from '@/types'

interface EventFeedProps {
  events: NewsEvent[]
}

const categoryLabels: Record<string, string> = {
  politics: 'POL',
  economy: 'ECO',
  weather: 'WX',
  social: 'SOC',
  tech: 'TECH',
  conflict: 'CONF',
  culture: 'CULT',
}

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
}

const item = {
  hidden: { x: 12, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { type: 'spring', damping: 22 } },
}

export function EventFeed({ events }: EventFeedProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[10px] text-text-2 tracking-widest uppercase">
          Event Feed
        </span>
        <span className="font-mono text-[10px] text-text-2">
          {events.length} signals
        </span>
      </div>

      <motion.div
        className="flex flex-col gap-2"
        variants={container}
        initial="hidden"
        animate="visible"
      >
        {events.map((event) => {
          const color = getCategoryColor(event.category)
          const label = categoryLabels[event.category] ?? event.category.toUpperCase()

          return (
            <motion.div
              key={event.id}
              variants={item}
              className={cn(
                'group flex gap-3 p-2.5 rounded-xl',
                'border border-white/[0.04] hover:border-white/10',
                'bg-white/[0.02] hover:bg-white/[0.04]',
                'transition-all duration-200 cursor-pointer'
              )}
            >
              {/* Intensity bar */}
              <div className="flex-shrink-0 w-0.5 rounded-full self-stretch"
                style={{ background: color, opacity: 0.4 + event.intensity * 0.6 }}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="font-mono text-[9px] font-semibold tracking-widest px-1.5 py-0.5 rounded"
                    style={{ color, background: `${color}18` }}
                  >
                    {label}
                  </span>
                  <span className="font-mono text-[9px] text-text-2/60">
                    {timeAgo(event.timestamp)}
                  </span>

                  {/* Sentiment dot */}
                  <div className={cn(
                    'ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0',
                    event.sentiment === 'positive' && 'bg-emerald',
                    event.sentiment === 'negative' && 'bg-rose',
                    event.sentiment === 'neutral' && 'bg-text-2',
                  )} />
                </div>

                <p className="text-[12px] text-text-1 leading-snug line-clamp-2 group-hover:text-text-0 transition-colors">
                  {event.headline}
                </p>

                <p className="font-mono text-[9px] text-text-2/50 mt-1">
                  {event.source}
                </p>
              </div>
            </motion.div>
          )
        })}
      </motion.div>
    </div>
  )
}
