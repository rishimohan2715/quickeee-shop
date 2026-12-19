import { afterEach, describe, expect, it, vi } from 'vitest'
import { lineKey } from '../lib/pricing'
import type { Order } from '../types'
import { EMPTY_STATE, loadState, shopReducer, type ShopAction, type ShopState } from './shopReducer'

const run = (actions: ShopAction[], from: ShopState = EMPTY_STATE) =>
  actions.reduce(shopReducer, from)

const order: Order = {
  id: 'DBR-TEST0001',
  placedAt: '2026-12-19T12:00:00.000Z',
  amount: 100,
  methodLabel: 'Cash on delivery',
  slotLabel: 'Morning',
  deliveryBy: '2026-12-23T12:00:00.000Z',
  address: 'Somewhere',
  items: [{ productId: 'dust-vial', name: 'Vial', brand: 'B', variant: 'A', variantLabel: 'Grade', qty: 1, price: 349 }],
}

describe('bag reducer', () => {
  it('merges identical product and variant, and caps quantity at 10', () => {
    const s = run([
      { type: 'add', productId: 'dust-vial', variant: 'A', qty: 6 },
      { type: 'add', productId: 'dust-vial', variant: 'A', qty: 6 },
      { type: 'add', productId: 'dust-vial', variant: 'B' },
    ])
    expect(s.lines).toHaveLength(2)
    expect(s.lines[0].qty).toBe(10)
  })

  it('merges lines when a variant change makes them identical', () => {
    const s = run([
      { type: 'add', productId: 'dust-vial', variant: 'A' },
      { type: 'add', productId: 'dust-vial', variant: 'B' },
      { type: 'change-variant', key: lineKey({ productId: 'dust-vial', variant: 'B' }), variant: 'A' },
    ])
    expect(s.lines).toEqual([{ productId: 'dust-vial', variant: 'A', qty: 2 }])
  })

  it('drops a coupon the bag no longer qualifies for, and says why', () => {
    const s = run([
      { type: 'add', productId: 'dust-vial', variant: 'A', qty: 4 },
      { type: 'apply-coupon', code: 'launch200' },
      { type: 'set-qty', key: lineKey({ productId: 'dust-vial', variant: 'A' }), qty: 1 },
    ])
    expect(s.couponCode).toBeNull()
    expect(s.notice).toMatch(/LAUNCH200 was removed/)
  })

  it('refuses to apply a coupon the bag does not qualify for', () => {
    const s = run([
      { type: 'add', productId: 'dust-vial', variant: 'A' },
      { type: 'apply-coupon', code: 'NOVA500' },
    ])
    expect(s.couponCode).toBeNull()
  })

  it('restores a removed line at its old position', () => {
    const base = run([
      { type: 'add', productId: 'dust-vial', variant: 'A' },
      { type: 'add', productId: 'capsule-mug', variant: 'Ash' },
    ])
    const key = lineKey(base.lines[0])
    const removed = shopReducer(base, { type: 'remove', key })
    const back = shopReducer(removed, { type: 'restore', line: base.lines[0], index: 0 })
    expect(back.lines.map((l) => l.productId)).toEqual(['dust-vial', 'capsule-mug'])
  })

  it('starts a fresh bag when adding after an order was placed', () => {
    const placed = run(
      [{ type: 'add', productId: 'dust-vial', variant: 'A' }, { type: 'place-order', order }],
    )
    const next = shopReducer(placed, { type: 'add', productId: 'capsule-mug', variant: 'Ash' })
    expect(next.order).toBeNull()
    expect(next.lines.map((l) => l.productId)).toEqual(['capsule-mug'])
  })

  it('finish clears bag, coupon and order but keeps the wishlist', () => {
    const s = run([
      { type: 'toggle-wish', id: 'dust-vial' },
      { type: 'add', productId: 'dust-vial', variant: 'A' },
      { type: 'place-order', order },
      { type: 'finish' },
    ])
    expect(s.lines).toEqual([])
    expect(s.order).toBeNull()
    expect(s.wishlist).toEqual(['dust-vial'])
  })
})

describe('loadState', () => {
  afterEach(() => vi.unstubAllGlobals())
  const stub = (value: string | null) =>
    vi.stubGlobal('localStorage', { getItem: () => value, setItem: () => {} })

  it('survives garbage', () => {
    stub('{not json')
    expect(loadState()).toEqual(EMPTY_STATE)
  })

  it('drops unknown products, bad variants and nonsense quantities', () => {
    stub(
      JSON.stringify({
        lines: [
          { productId: 'ghost', variant: 'x', qty: 1 },
          { productId: 'dust-vial', variant: 'Z', qty: 1 },
          { productId: 'dust-vial', variant: 'A', qty: -3 },
          { productId: 'dust-vial', variant: 'A', qty: 99 },
        ],
      }),
    )
    expect(loadState().lines).toEqual([{ productId: 'dust-vial', variant: 'A', qty: 10 }])
  })

  it('ignores an order with a malformed items list instead of crashing later', () => {
    stub(JSON.stringify({ order: { id: 'x', items: 'nope' } }))
    expect(loadState().order).toBeNull()
  })

  it('keeps a well-formed order', () => {
    stub(JSON.stringify({ order }))
    expect(loadState().order?.id).toBe('DBR-TEST0001')
  })
})
