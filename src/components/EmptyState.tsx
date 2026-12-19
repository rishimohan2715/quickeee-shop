import type { ReactNode } from 'react'

interface Props {
  title: string
  children?: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, children, action }: Props) {
  return (
    <div className="empty">
      <svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true" focusable="false">
        <circle cx="60" cy="60" r="38" fill="none" stroke="currentColor" strokeWidth="5" strokeDasharray="3 9" strokeLinecap="round" />
        <circle cx="60" cy="60" r="12" fill="var(--yellow)" stroke="currentColor" strokeWidth="4" />
        <circle cx="98" cy="60" r="7" fill="var(--orange)" stroke="currentColor" strokeWidth="4" />
      </svg>
      <h2 className="empty__title">{title}</h2>
      {children && <p className="empty__text">{children}</p>}
      {action}
    </div>
  )
}
