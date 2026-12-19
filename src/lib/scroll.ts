import type Lenis from 'lenis'

let instance: Lenis | null = null

export function setLenis(next: Lenis | null): void {
  instance = next
}

/** Jump to the top without inertia, e.g. on route change. */
export function scrollToTop(): void {
  if (instance) instance.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
}
