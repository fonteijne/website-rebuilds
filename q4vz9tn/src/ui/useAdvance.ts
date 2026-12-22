import { useEffect, useRef } from 'react'

/**
 * Gaat vanuit een tijdelijke toestand automatisch door, maar alleen als de
 * gebruiker die toestand zelf in gang zette (via `go`). Kies je hem in de
 * toestandkiezer, dan blijft hij staan zodat je hem kunt bekijken.
 */
export function useAdvance(set: (s: string) => void) {
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(t.current), [])
  return (via: string, to: string, ms = 1100) => {
    clearTimeout(t.current)
    set(via)
    t.current = setTimeout(() => set(to), ms)
  }
}
