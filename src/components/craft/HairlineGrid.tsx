import type { CSSProperties, ReactNode } from 'react'

interface Props {
  /** Columns at the widest layout; narrower screens collapse via CSS. */
  cols?: number
  children: ReactNode
  className?: string
}

/**
 * Cells separated by 1px hairlines instead of gaps and shadows. The container paints the hairline
 * colour and each cell paints the surface, so the rules stay exactly 1px at any column count.
 */
export function HairlineGrid({ cols = 2, children, className }: Props) {
  return (
    <div
      className={`hairline-grid${className ? ` ${className}` : ''}`}
      style={{ '--cols': cols } as CSSProperties}
    >
      {children}
    </div>
  )
}
