import { toast } from 'sonner'

interface Options {
  id?: string
  action?: { label: string; onClick: () => void }
}

/** Thin wrapper so screens do not depend on the toast library directly. */
export function notify(message: string, { id, action }: Options = {}): void {
  toast(message, { id, action, duration: 5000 })
}

export function dismissRouteToasts(): void {
  toast.dismiss('bag-added')
}
