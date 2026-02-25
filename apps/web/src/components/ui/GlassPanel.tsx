'use client'

import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

interface GlassPanelProps {
  children: ReactNode
  className?: string
  variant?: 'default' | 'cyan' | 'violet' | 'amber'
  noPadding?: boolean
}

export function GlassPanel({
  children,
  className,
  variant = 'default',
  noPadding = false,
}: GlassPanelProps) {
  return (
    <div
      className={cn(
        'relative rounded-2xl overflow-hidden',
        'backdrop-blur-2xl',
        !noPadding && 'p-4',
        variant === 'default' && 'glass panel-shadow',
        variant === 'cyan' && 'glass-cyan glow-cyan',
        variant === 'violet' && 'glass-violet glow-violet',
        variant === 'amber' && 'bg-amber/5 border border-amber/15 glow-amber',
        className
      )}
    >
      {children}
    </div>
  )
}
