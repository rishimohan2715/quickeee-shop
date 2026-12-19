import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'

interface Toast {
  id: number
  /** Route the toast was raised on; it is hidden once the shopper navigates elsewhere. */
  path: string
  message: string
  actionLabel?: string
  onAction?: () => void
  /** Keep showing after the route changes (e.g. a confirmation shown on the next page). */
  keepOnNavigate?: boolean
}

type PushToast = (toast: Omit<Toast, 'id' | 'path'>) => void

const ToastContext = createContext<PushToast>(() => {})

const LIFETIME_MS = 5000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)
  const { pathname } = useLocation()
  const pathRef = useRef(pathname)
  useEffect(() => {
    pathRef.current = pathname
  }, [pathname])

  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.filter((t) => t.id !== id))
  }, [])

  const push = useCallback<PushToast>(
    (toast) => {
      const id = nextId.current++
      setToasts((all) => [...all.slice(-2), { ...toast, id, path: pathRef.current }])
      setTimeout(() => dismiss(id), LIFETIME_MS)
    },
    [dismiss],
  )

  const value = useMemo(() => push, [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite" aria-atomic="false">
        {toasts
          // Toasts like "View bag" make no sense on the next page, so hide them after navigation.
          .filter((t) => t.keepOnNavigate || t.path === pathname)
          .map((t) => (
          <div className="toast" key={t.id}>
            <span>{t.message}</span>
            {t.actionLabel && t.onAction && (
              <button
                type="button"
                className="toast__action"
                onClick={() => {
                  t.onAction?.()
                  dismiss(t.id)
                }}
              >
                {t.actionLabel}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): PushToast {
  return useContext(ToastContext)
}
