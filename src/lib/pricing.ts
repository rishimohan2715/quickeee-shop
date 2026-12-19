import type { BagLine, Coupon, Product } from '../types'
import { formatINR } from './money'

export const FREE_DELIVERY_ABOVE = 999
export const DELIVERY_FEE = 49
export const COD_LIMIT = 5000
export const MAX_QTY = 10

export interface Totals {
  itemCount: number
  totalMRP: number
  /** MRP minus selling price, summed over every unit. */
  productDiscount: number
  /** Sum of selling prices. Coupon minimums and the delivery threshold use this. */
  subtotal: number
  couponDiscount: number
  delivery: number
  payable: number
  /** Rupees still needed for free delivery, 0 once unlocked. */
  toFreeDelivery: number
  /** Everything saved against MRP, coupon included. */
  totalSavings: number
}

export type CouponCheck =
  | { ok: true; discount: number }
  | { ok: false; reason: 'expired' | 'min-order'; shortBy?: number; message: string }

export function couponDiscount(coupon: Coupon, subtotal: number): number {
  const raw =
    coupon.kind === 'flat'
      ? coupon.value
      : Math.floor((subtotal * coupon.value) / 100)
  const capped = coupon.cap === undefined ? raw : Math.min(raw, coupon.cap)
  return Math.max(0, Math.min(capped, subtotal))
}

function endOfDay(isoDate: string): number {
  return new Date(`${isoDate}T23:59:59`).getTime()
}

export function isExpired(coupon: Coupon, now: Date): boolean {
  return now.getTime() > endOfDay(coupon.expires)
}

export function checkCoupon(coupon: Coupon, subtotal: number, now: Date): CouponCheck {
  if (isExpired(coupon, now)) {
    return { ok: false, reason: 'expired', message: `${coupon.code} has expired.` }
  }
  if (subtotal < coupon.minOrder) {
    const shortBy = coupon.minOrder - subtotal
    return {
      ok: false,
      reason: 'min-order',
      shortBy,
      message: `Add ${formatINR(shortBy)} more to unlock`,
    }
  }
  return { ok: true, discount: couponDiscount(coupon, subtotal) }
}

export function computeTotals(
  lines: BagLine[],
  products: Record<string, Product>,
  coupon: Coupon | null,
  now: Date = new Date(),
): Totals {
  let itemCount = 0
  let totalMRP = 0
  let subtotal = 0
  for (const line of lines) {
    const product = products[line.productId]
    if (!product) continue
    itemCount += line.qty
    totalMRP += product.mrp * line.qty
    subtotal += product.price * line.qty
  }
  const productDiscount = totalMRP - subtotal
  const check = coupon && subtotal > 0 ? checkCoupon(coupon, subtotal, now) : null
  const discount = check && check.ok ? check.discount : 0
  const freeDelivery = subtotal > FREE_DELIVERY_ABOVE
  const delivery = subtotal === 0 || freeDelivery ? 0 : DELIVERY_FEE
  const toFreeDelivery =
    subtotal === 0 || freeDelivery ? 0 : FREE_DELIVERY_ABOVE + 1 - subtotal
  const payable = subtotal - discount + delivery
  return {
    itemCount,
    totalMRP,
    productDiscount,
    subtotal,
    couponDiscount: discount,
    delivery,
    payable,
    toFreeDelivery,
    totalSavings: productDiscount + discount,
  }
}

export function lineKey(line: Pick<BagLine, 'productId' | 'variant'>): string {
  return `${line.productId}::${line.variant}`
}

/** The available coupon that saves the most on this subtotal, if any. */
export function bestCoupon(coupons: Coupon[], subtotal: number, now: Date): Coupon | null {
  let best: Coupon | null = null
  let bestDiscount = 0
  for (const coupon of coupons) {
    const check = checkCoupon(coupon, subtotal, now)
    if (check.ok && check.discount > bestDiscount) {
      best = coupon
      bestDiscount = check.discount
    }
  }
  return best
}

export function codAllowed(payable: number): boolean {
  return payable < COD_LIMIT
}
