'use client'

import { useEffect, useRef } from 'react'
import { useControl } from 'react-map-gl/mapbox'
import { MapboxOverlay } from '@deck.gl/mapbox'

interface DeckOverlayProps {
  onReady: (overlay: MapboxOverlay) => void
}

// The factory function passed to useControl runs BEFORE react-map-gl calls
// map.addControl(instance) → instance.onAdd(map). Calling setProps before
// onAdd is a silent no-op in MapboxOverlay, which is why layers never showed.
//
// Fix: expose the instance via useEffect, which fires AFTER useControl has
// completed onAdd and the WebGL canvas is fully initialised.
export function DeckOverlay({ onReady }: DeckOverlayProps) {
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  const overlay = useControl<MapboxOverlay>(
    () => new MapboxOverlay({ layers: [], interleaved: false }),
    { position: 'top-left' }
  )

  useEffect(() => {
    onReadyRef.current(overlay)
  }, [overlay])

  return null
}
