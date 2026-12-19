import { describe, expect, it } from 'vitest'
import { COUPONS, findCoupon } from '../data/coupons'
import { PRODUCTS_BY_ID } from '../data/products'
import type { BagLine } from '../types'
import { discountPercent, formatINR } from './money'
import {
  bestCoupon,
  checkCoupon,
  codAllowed,
  computeTotals,
  couponDiscount,
} from './pricing'

const NOW = new Date('2026-12-19T12:00:00')
const coupon = (code: string) => {
  const c = findCoupon(code)
  if (!c) throw new Error(`missing coupon ${code}`)
  return c
}
const line = (productId: string, qty = 1): BagLine => ({
  productId,
  variant: PRODUCTS_BY_ID[productId].variants[0],
  qty,
})

describe('formatINR', () => {
  it('uses Indian digit grouping', () => {
    expect(formatINR(1299)).toBe('₹1,299')
    expect(formatINR(12499)).toBe('₹12,499')
    expect(formatINR(1250000)).toBe('₹12,50,000')
    expect(formatINR(0)).toBe('₹0')
  })
})

describe('discountPercent', () => {
  it('rounds the discount off MRP', () => {
    expect(discountPercent(8499, 12499)).toBe(32)
    expect(discountPercent(100, 100)).toBe(0)
  })
})

describe('computeTotals', () => {
  it('adds up MRP, discount and payable', () => {
    // 349 * 2 = 698 (< 999 so delivery applies)
    const t = computeTotals([line('dust-vial', 2)], PRODUCTS_BY_ID, null, NOW)
    expect(t.totalMRP).toBe(998)
    expect(t.subtotal).toBe(698)
    expect(t.productDiscount).toBe(300)
    expect(t.delivery).toBe(49)
    expect(t.toFreeDelivery).toBe(302)
    expect(t.payable).toBe(747)
    expect(t.totalMRP - t.productDiscount - t.couponDiscount + t.delivery).toBe(t.payable)
  })

  it('charges delivery below the threshold and waives it above', () => {
    const above = computeTotals([line('shield-coasters', 1), line('dust-vial', 1)], PRODUCTS_BY_ID, null, NOW)
    expect(above.subtotal).toBe(1048)
    expect(above.delivery).toBe(0)
    const small = computeTotals([line('capsule-mug', 1)], PRODUCTS_BY_ID, null, NOW)
    expect(small.subtotal).toBe(899)
    expect(small.delivery).toBe(49)
    expect(small.toFreeDelivery).toBe(101)
  })

  it('applies a flat coupon and keeps the identity intact', () => {
    const lines = [line('cockpit-clock'), line('tether-line')]
    const t = computeTotals(lines, PRODUCTS_BY_ID, coupon('LAUNCH200'), NOW)
    expect(t.subtotal).toBe(3098)
    expect(t.couponDiscount).toBe(200)
    expect(t.delivery).toBe(0)
    expect(t.payable).toBe(2898)
    expect(t.totalSavings).toBe(t.productDiscount + 200)
  })

  it('ignores a coupon whose minimum is not met', () => {
    const t = computeTotals([line('dust-vial')], PRODUCTS_BY_ID, coupon('LAUNCH200'), NOW)
    expect(t.couponDiscount).toBe(0)
  })

  it('returns zeros for an empty bag', () => {
    const t = computeTotals([], PRODUCTS_BY_ID, coupon('ORBIT15'), NOW)
    expect(t.payable).toBe(0)
    expect(t.delivery).toBe(0)
    expect(t.itemCount).toBe(0)
  })
})

describe('coupons', () => {
  it('caps percentage coupons', () => {
    expect(couponDiscount(coupon('ORBIT15'), 1000)).toBe(150)
    expect(couponDiscount(coupon('ORBIT15'), 5000)).toBe(300)
    expect(couponDiscount(coupon('COSMIC25'), 10000)).toBe(600)
  })

  it('explains why a coupon is locked', () => {
    const r = checkCoupon(coupon('LAUNCH200'), 959, NOW)
    expect(r).toMatchObject({ ok: false, reason: 'min-order', shortBy: 240 })
    if (!r.ok) expect(r.message).toBe('Add ₹240 more to unlock')
  })

  it('rejects expired coupons', () => {
    const r = checkCoupon(coupon('SOLSTICE10'), 5000, NOW)
    expect(r).toMatchObject({ ok: false, reason: 'expired' })
  })

  it('accepts a coupon on its last valid day', () => {
    const r = checkCoupon(coupon('COSMIC25'), 3000, new Date('2027-01-15T18:00:00'))
    expect(r.ok).toBe(true)
    const late = checkCoupon(coupon('COSMIC25'), 3000, new Date('2027-01-16T00:00:01'))
    expect(late.ok).toBe(false)
  })

  it('picks the best available coupon', () => {
    expect(bestCoupon(COUPONS, 600, NOW)?.code).toBe('FIRSTFLIGHT')
    expect(bestCoupon(COUPONS, 1200, NOW)?.code).toBe('LAUNCH200')
    expect(bestCoupon(COUPONS, 1500, NOW)?.code).toBe('ORBIT15')
    expect(bestCoupon(COUPONS, 3000, NOW)?.code).toBe('COSMIC25')
    expect(bestCoupon(COUPONS, 200, NOW)).toBeNull()
  })

  it('looks codes up case-insensitively', () => {
    expect(findCoupon('  orbit15 ')?.code).toBe('ORBIT15')
    expect(findCoupon('nope')).toBeUndefined()
  })
})

describe('cash on delivery', () => {
  it('is only for orders under ₹5,000', () => {
    expect(codAllowed(4999)).toBe(true)
    expect(codAllowed(5000)).toBe(false)
  })
})
