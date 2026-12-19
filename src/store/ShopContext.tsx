import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { findCoupon } from '../data/coupons'
import { PRODUCTS_BY_ID } from '../data/products'
import { computeTotals, type Totals } from '../lib/pricing'
import type { Coupon } from '../types'
import { loadState, saveState, shopReducer, type ShopAction, type ShopState } from './shopReducer'

interface ShopValue {
  state: ShopState
  dispatch: (action: ShopAction) => void
  totals: Totals
  coupon: Coupon | null
}

const ShopContext = createContext<ShopValue | null>(null)

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(shopReducer, undefined, loadState)

  useEffect(() => saveState(state), [state])

  const value = useMemo<ShopValue>(() => {
    const coupon = state.couponCode ? (findCoupon(state.couponCode) ?? null) : null
    return {
      state,
      dispatch,
      coupon,
      totals: computeTotals(state.lines, PRODUCTS_BY_ID, coupon),
    }
  }, [state])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop(): ShopValue {
  const value = useContext(ShopContext)
  if (!value) throw new Error('useShop must be used inside <ShopProvider>')
  return value
}
