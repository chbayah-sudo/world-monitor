'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useWorldStore } from '@/store/worldStore'
import { cn } from '@/lib/utils'

interface CameraFeed {
  id: string
  label: string
  bearing: number
  pitch: number
  zoom: number
  offsetLng: number
  offsetLat: number
}

const CAMERA_FEEDS: CameraFeed[] = [
  { id: 'north', label: 'North Gate', bearing: 8, pitch: 72, zoom: 15.6, offsetLng: 0.008, offsetLat: 0.006 },
  { id: 'south', label: 'South Transit', bearing: 172, pitch: 70, zoom: 15.4, offsetLng: -0.007, offsetLat: -0.006 },
  { id: 'east', label: 'Market East', bearing: 88, pitch: 68, zoom: 15.3, offsetLng: 0.010, offsetLat: -0.001 },
  { id: 'west', label: 'West Axis', bearing: 262, pitch: 74, zoom: 15.7, offsetLng: -0.010, offsetLat: 0.001 },
]

const SF_REAL_CCTV = [
  {
    id: 'sf-bay-bridge',
    label: 'Bay Bridge Live',
    embedUrl:
      'https://www.youtube.com/embed/CXYr04BWvmc?autoplay=1&mute=1&controls=0&modestbranding=1&playsinline=1&rel=0',
    source: 'YouTube Live',
  },
  {
    id: 'sf-bayfront',
    label: 'SF Bayfront Live',
    embedUrl:
      'https://www.youtube.com/embed/ZEuT7E8orjw?autoplay=1&mute=1&controls=0&modestbranding=1&playsinline=1&rel=0',
    source: 'YouTube Live',
  },
]

function focusFeed(feed: CameraFeed) {
  window.dispatchEvent(
    new CustomEvent('world:cctvFocus', {
      detail: {
        bearing: feed.bearing,
        pitch: feed.pitch,
        zoom: feed.zoom,
        offsetLng: feed.offsetLng,
        offsetLat: feed.offsetLat,
      },
    })
  )
}

export function LiveOpsWall() {
  const selectedLocation = useWorldStore((s) => s.selectedLocation)
  const realityData = useWorldStore((s) => s.realityData)
  const [open, setOpen] = useState(true)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!selectedLocation) return
    setOpen(true)
  }, [selectedLocation])

  useEffect(() => {
    const id = setInterval(() => setTick((v) => v + 1), 1200)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const handler = () => setOpen((v) => !v)
    window.addEventListener('world:toggleOpsWall', handler)
    return () => window.removeEventListener('world:toggleOpsWall', handler)
  }, [])

  const locationData = selectedLocation ? realityData[selectedLocation.id] : undefined
  const isSfDemo =
    !!selectedLocation &&
    selectedLocation.countryCode.toUpperCase() === 'US' &&
    Math.abs(selectedLocation.coordinates[0] - -122.4194) < 1.2 &&
    Math.abs(selectedLocation.coordinates[1] - 37.7749) < 1.2
  const opsStatus = useMemo(() => {
    const risk = locationData?.riskScore ?? 25
    const sentiment = locationData?.sentimentScore ?? 58
    const traffic = locationData?.trafficIndex ?? 52
    const stable = Math.max(5, 100 - Math.round(risk * 0.9))
    return { risk, sentiment, traffic, stable }
  }, [locationData])

  if (!selectedLocation) return null

  return (
    <div className="absolute bottom-[130px] left-1/2 -translate-x-1/2 z-30 w-[640px] max-w-[calc(100vw-620px)] min-w-[360px] pointer-events-none">
      {!open && (
        <div className="pointer-events-auto flex justify-center">
          <button
            onClick={() => setOpen(true)}
            className="glass rounded-full px-4 py-2 border border-cyan/25 text-cyan hover:bg-cyan/10 transition-colors font-mono text-[10px] tracking-widest uppercase"
          >
            Open Live Ops Wall
          </button>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            className="pointer-events-auto rounded-2xl border border-cyan/20 bg-[#04081bcc] backdrop-blur-xl panel-shadow overflow-hidden"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.28 }}
          >
            <div className="px-4 py-2.5 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald live-dot" />
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-cyan/85">
                  Live Ops Cameras
                </p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-6 h-6 rounded-full border border-white/15 text-text-2 hover:text-text-0 hover:border-cyan/40 transition-colors flex items-center justify-center"
                aria-label="Close camera wall"
              >
                <X size={12} />
              </button>
            </div>

            <div className="p-3 grid grid-cols-2 gap-2.5">
              {CAMERA_FEEDS.map((feed, i) => {
                const load = (opsStatus.traffic + i * 7 + tick * 3) % 100
                const confidence = 88 + ((tick + i) % 9)
                const realFeed = isSfDemo ? SF_REAL_CCTV[i] : null
                return (
                  <button
                    key={feed.id}
                    onClick={() => focusFeed(feed)}
                    className={cn(
                      'relative rounded-xl border border-cyan/20 bg-slate-950/80 overflow-hidden p-2 text-left',
                      'hover:border-cyan/45 hover:bg-slate-900/90 transition-all duration-200'
                    )}
                  >
                    <div
                      className="absolute inset-0 opacity-35 pointer-events-none"
                      style={
                        realFeed
                          ? undefined
                          : {
                              background:
                                'repeating-linear-gradient(180deg, rgba(0,212,255,0.08) 0px, rgba(0,212,255,0.08) 1px, rgba(4,8,24,0.02) 2px, rgba(4,8,24,0.02) 4px)',
                            }
                      }
                    />
                    {realFeed && (
                      <iframe
                        src={realFeed.embedUrl}
                        title={realFeed.label}
                        className="absolute inset-0 w-full h-full opacity-65 pointer-events-none"
                        loading="lazy"
                        allow="autoplay; encrypted-media; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    )}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-mono text-[10px] tracking-widest uppercase text-cyan/90">
                          {realFeed ? realFeed.label : feed.label}
                        </p>
                        <span className="font-mono text-[9px] text-emerald/90">
                          {realFeed ? 'REAL LIVE' : 'LIVE'}
                        </span>
                      </div>
                      <p className="font-mono text-[11px] text-text-1/90">
                        {realFeed ? `${realFeed.source} · SF` : `Drone feed #${i + 1} · ${selectedLocation.name}`}
                      </p>
                      <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-cyan/80 transition-all duration-1000"
                          style={{ width: `${load}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-mono text-[9px] text-text-2">Load {load}%</span>
                        <span className="font-mono text-[9px] text-text-2">AI {confidence}%</span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="px-3 pb-3">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 grid grid-cols-4 gap-2">
                <div className="font-mono text-[10px] text-text-2">
                  Risk <span className="text-rose">{opsStatus.risk}</span>
                </div>
                <div className="font-mono text-[10px] text-text-2">
                  Pulse <span className="text-violet">{opsStatus.sentiment}</span>
                </div>
                <div className="font-mono text-[10px] text-text-2">
                  Traffic <span className="text-amber">{opsStatus.traffic}</span>
                </div>
                <div className="font-mono text-[10px] text-text-2">
                  Stability <span className="text-emerald">{opsStatus.stable}%</span>
                </div>
              </div>
              {isSfDemo && (
                <div className="mt-2 rounded-xl border border-cyan/20 bg-cyan/5 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-cyan/85 tracking-widest uppercase">
                    SF Demo Mode
                  </span>
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('world:sfDemoRoute'))}
                    className="font-mono text-[10px] px-2 py-1 rounded-md border border-cyan/35 text-cyan hover:bg-cyan/10 transition-colors"
                  >
                    Run Signature Route
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
