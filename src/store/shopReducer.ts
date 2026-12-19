import { findCoupon } from '../data/coupons'
import { PRODUCTS_BY_ID } from '../data/products'
import { checkCoupon, lineKey, MAX_QTY } from '../lib/pricing'
import type { BagLine, Order, PaymentMethod } from '../types'

export interface ShopState {
  lines: BagLine[]
  couponCode: string | null
  wishlist: string[]
  lastMethod: PaymentMethod | null
  order: Order | null
  /** Transient message, e.g. why a coupon was dropped. Never persisted. */
  notice: string | null
}

export type ShopAction =
  | { type: 'add'; productId: string; variant: string; qty?: number }
  | { type: 'set-qty'; key: string; qty: number }
  | { type: 'change-variant'; key: string; variant: string }
  | { type: 'remove'; key: string }
  | { type: 'restore'; line: BagLine; index: number }
  | { type: 'move-to-wishlist'; key: string }
  | { type: 'apply-coupon'; code: string }
  | { type: 'remove-coupon' }
  | { type: 'dismiss-notice' }
  | { type: 'toggle-wish'; id: string }
  | { type: 'set-last-method'; method: PaymentMethod }
  | { type: 'place-order'; order: Order }
  | { type: 'finish' }

export const EMPTY_STATE: ShopState = {
  lines: [],
  couponCode: null,
  wishlist: [],
  lastMethod: null,
  order: null,
  notice: null,
}

const clampQty = (qty: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(qty)))

function subtotalOf(lines: BagLine[]): number {
  return lines.reduce((sum, l) => sum + (PRODUCTS_BY_ID[l.productId]?.price ?? 0) * l.qty, 0)
}

/** Drops the coupon when the bag no longer qualifies, and says why. */
function reconcile(state: ShopState, now: Date = new Date()): ShopState {
  if (!state.couponCode) return state
  const coupon = findCoupon(state.couponCode)
  const subtotal = subtotalOf(state.lines)
  const check = coupon ? checkCoupon(coupon, subtotal, now) : null
  if (check && check.ok) return state
  const why = check && !check.ok ? check.message : 'It is no longer valid.'
  return {
    ...state,
    couponCode: null,
    notice: `${state.couponCode} was removed from your bag. ${why}`,
  }
}

function mergeLines(lines: BagLine[]): BagLine[] {
  const merged: BagLine[] = []
  for (const line of lines) {
    const existing = merged.find((l) => lineKey(l) === lineKey(line))
    if (existing) existing.qty = clampQty(existing.qty + line.qty)
    else merged.push({ ...line })
  }
  return merged
}

export function shopReducer(state: ShopState, action: ShopAction): ShopState {
  switch (action.type) {
    case 'add': {
      // Adding after an order was placed starts a fresh bag: the old lines were already bought.
      const base: ShopState = state.order
        ? { ...state, lines: [], couponCode: null, order: null }
        : state
      const lines = mergeLines([
        ...base.lines,
        { productId: action.productId, variant: action.variant, qty: clampQty(action.qty ?? 1) },
      ])
      return reconcile({ ...base, lines, notice: null })
    }
    case 'set-qty': {
      const lines = state.lines.map((l) =>
        lineKey(l) === action.key ? { ...l, qty: clampQty(action.qty) } : l,
      )
      return reconcile({ ...state, lines, notice: null })
    }
    case 'change-variant': {
      const lines = mergeLines(
        state.lines.map((l) => (lineKey(l) === action.key ? { ...l, variant: action.variant } : l)),
      )
      return { ...state, lines, notice: null }
    }
    case 'remove': {
      const lines = state.lines.filter((l) => lineKey(l) !== action.key)
      return reconcile({ ...state, lines, notice: null })
    }
    case 'restore': {
      const lines = [...state.lines]
      lines.splice(Math.min(action.index, lines.length), 0, action.line)
      return { ...state, lines: mergeLines(lines), notice: null }
    }
    case 'move-to-wishlist': {
      const line = state.lines.find((l) => lineKey(l) === action.key)
      if (!line) return state
      const lines = state.lines.filter((l) => lineKey(l) !== action.key)
      const wishlist = state.wishlist.includes(line.productId)
        ? state.wishlist
        : [...state.wishlist, line.productId]
      return reconcile({ ...state, lines, wishlist, notice: null })
    }
    case 'apply-coupon':
      return reconcile({ ...state, couponCode: action.code.trim().toUpperCase(), notice: null })
    case 'remove-coupon':
      return { ...state, couponCode: null, notice: null }
    case 'dismiss-notice':
      return { ...state, notice: null }
    case 'toggle-wish':
      return {
        ...state,
        wishlist: state.wishlist.includes(action.id)
          ? state.wishlist.filter((id) => id !== action.id)
          : [...state.wishlist, action.id],
      }
    case 'set-last-method':
      return { ...state, lastMethod: action.method }
    case 'place-order':
      return { ...state, order: action.order }
    case 'finish':
      return { ...state, lines: [], couponCode: null, order: null, notice: null }
  }
}

const STORAGE_KEY = 'debris:v1'

function isValidOrder(value: unknown): value is Order {
  if (!value || typeof value !== 'object') return false
  const o = value as Partial<Order>
  return (
    typeof o.id === 'string' &&
    typeof o.amount === 'number' &&
    typeof o.placedAt === 'string' &&
    typeof o.deliveryBy === 'string' &&
    typeof o.methodLabel === 'string' &&
    typeof o.slotLabel === 'string' &&
    typeof o.address === 'string' &&
    Array.isArray(o.items) &&
    o.items.every(
      (i) =>
        i && typeof i.productId === 'string' && typeof i.name === 'string' &&
        typeof i.qty === 'number' && typeof i.price === 'number',
    )
  )
}

/** Reads persisted state defensively: anything malformed is dropped, never thrown. */
export function loadState(): ShopState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_STATE
    const parsed = JSON.parse(raw) as Partial<ShopState>
    const lines = mergeLines(
      (Array.isArray(parsed.lines) ? parsed.lines : []).filter((l): l is BagLine => {
        const product = l && PRODUCTS_BY_ID[l.productId]
        return Boolean(product && product.variants.includes(l.variant) && Number.isFinite(l.qty) && l.qty > 0)
      }).map((l) => ({ ...l, qty: clampQty(l.qty) })),
    )
    const wishlist = (Array.isArray(parsed.wishlist) ? parsed.wishlist : []).filter(
      (id): id is string => typeof id === 'string' && id in PRODUCTS_BY_ID,
    )
    const methods: PaymentMethod[] = ['upi', 'card', 'netbanking', 'cod']
    const lastMethod = methods.includes(parsed.lastMethod as PaymentMethod)
      ? (parsed.lastMethod as PaymentMethod)
      : null
    const order = isValidOrder(parsed.order) ? parsed.order : null
    return reconcile({
      lines,
      couponCode: typeof parsed.couponCode === 'string' ? parsed.couponCode : null,
      wishlist,
      lastMethod,
      order,
      notice: null,
    })
  } catch {
    return EMPTY_STATE
  }
}

export function saveState(state: ShopState): void {
  try {
    const { notice: _notice, ...persisted } = state
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted))
  } catch {
    // Storage may be full or blocked (private mode). The app still works in memory.
  }
}
