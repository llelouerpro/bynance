"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Renvoie une version « fluide » de `target` : à chaque changement de cible,
 * la valeur affichée glisse progressivement (easing) depuis sa valeur courante
 * vers la nouvelle, au lieu de sauter d'un coup. Idéal pour des données
 * mises à jour en temps réel (prix, valeur de portefeuille…).
 */
export function useAnimatedNumber(target: number, duration = 600): number {
  const [display, setDisplay] = useState(target)
  const displayRef = useRef(target)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const from = displayRef.current
    const delta = target - from
    if (Math.abs(delta) < 1e-6) {
      displayRef.current = target
      setDisplay(target)
      return
    }

    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3) // easeOutCubic
      const value = from + delta * eased
      displayRef.current = value
      setDisplay(value)
      if (t < 1) rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [target, duration])

  return display
}
