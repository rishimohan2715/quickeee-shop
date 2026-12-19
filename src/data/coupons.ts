import type { Coupon } from '../types'

export const COUPONS: Coupon[] = [
  {
    code: 'FIRSTFLIGHT',
    title: '₹100 off your first haul',
    description: 'Flat ₹100 off on any order of ₹499 or more.',
    kind: 'flat',
    value: 100,
    minOrder: 499,
    expires: '2027-01-31',
    terms: ['Valid once per order.', 'Cannot be combined with another coupon.', 'Delivery fee is not discounted.'],
  },
  {
    code: 'ORBIT15',
    title: '15% off, up to ₹300',
    description: 'Get 15% off on orders of ₹999 or more, capped at ₹300.',
    kind: 'percent',
    value: 15,
    cap: 300,
    minOrder: 999,
    expires: '2027-02-28',
    terms: ['Discount is calculated on the price after product discounts.', 'Maximum saving ₹300.', 'Cannot be combined with another coupon.'],
  },
  {
    code: 'LAUNCH200',
    title: '₹200 off',
    description: 'Flat ₹200 off on orders of ₹1,199 or more.',
    kind: 'flat',
    value: 200,
    minOrder: 1199,
    expires: '2027-03-31',
    terms: ['Valid once per order.', 'Cannot be combined with another coupon.'],
  },
  {
    code: 'COSMIC25',
    title: '25% off, up to ₹600',
    description: 'Get 25% off on orders of ₹2,999 or more, capped at ₹600.',
    kind: 'percent',
    value: 25,
    cap: 600,
    minOrder: 2999,
    expires: '2027-01-15',
    terms: ['Discount is calculated on the price after product discounts.', 'Maximum saving ₹600.', 'Ends 15 Jan 2027.'],
  },
  {
    code: 'NOVA500',
    title: '₹500 off big hauls',
    description: 'Flat ₹500 off on orders of ₹4,999 or more.',
    kind: 'flat',
    value: 500,
    minOrder: 4999,
    expires: '2027-03-31',
    terms: ['Valid once per order.', 'Cannot be combined with another coupon.'],
  },
  {
    code: 'SOLSTICE10',
    title: '10% off, up to ₹100',
    description: 'Get 10% off on orders of ₹299 or more, capped at ₹100.',
    kind: 'percent',
    value: 10,
    cap: 100,
    minOrder: 299,
    expires: '2026-12-01',
    terms: ['This was a seasonal offer.', 'Maximum saving ₹100.'],
  },
]

export function findCoupon(code: string): Coupon | undefined {
  const needle = code.trim().toUpperCase()
  return COUPONS.find((c) => c.code === needle)
}
