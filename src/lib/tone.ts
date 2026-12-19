import type { CSSProperties } from 'react'

/** Feeds a product's accent colour to the CSS that tints its photo tile. */
export function toneStyle(tone: string): CSSProperties {
  return { '--tone': tone } as CSSProperties
}
