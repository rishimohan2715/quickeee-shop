import Lenis from 'lenis'
import { useEffect, type ReactNode } from 'react'
import { setLenis } from '../../lib/scroll'

/**
 * Lenis at the app root for scroll inertia. Native `position: sticky` is untouched because Lenis
 * only drives the window scroll position. Skipped entirely when the shopper prefers reduced motion.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.2, wheelMultiplier: 1.15, syncTouch: false })
    setLenis(lenis)
    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    })
    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      setLenis(null)
    }
  }, [])

  return <>{children}</>
}
