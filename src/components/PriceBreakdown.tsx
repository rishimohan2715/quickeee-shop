import type { Totals } from '../lib/pricing'
import { formatINR } from '../lib/money'
import { AnimatedNumber } from './craft/AnimatedNumber'

interface Props {
  totals: Totals
  couponCode?: string | null
  title?: string
}

/** Single source of truth for the money table, used on every screen that shows totals. */
export function PriceBreakdown({ totals, couponCode, title = 'Price details' }: Props) {
  return (
    <section className="breakdown" aria-label={title}>
      <p className="eyebrow">{title}</p>
      <dl>
        <div className="breakdown__row">
          <dt>Total MRP ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</dt>
          <dd>
            <AnimatedNumber value={totals.totalMRP} />
          </dd>
        </div>
        <div className="breakdown__row">
          <dt>Discount on MRP</dt>
          <dd className="is-save">
            <AnimatedNumber value={totals.productDiscount} prefix="−" />
          </dd>
        </div>
        <div className="breakdown__row">
          <dt>{couponCode ? `Coupon ${couponCode}` : 'Coupon'}</dt>
          <dd className={totals.couponDiscount > 0 ? 'is-save' : undefined}>
            {totals.couponDiscount > 0 ? <AnimatedNumber value={totals.couponDiscount} prefix="−" /> : formatINR(0)}
          </dd>
        </div>
        <div className="breakdown__row">
          <dt>Delivery</dt>
          <dd className={totals.delivery === 0 ? 'is-free' : undefined}>
            {totals.delivery === 0 ? 'Free' : <AnimatedNumber value={totals.delivery} />}
          </dd>
        </div>
        <div className="breakdown__row breakdown__total">
          <dt>Amount payable</dt>
          <dd>
            <AnimatedNumber value={totals.payable} />
          </dd>
        </div>
      </dl>
      {totals.totalSavings > 0 && (
        <p className="saving-note">You&apos;re saving {formatINR(totals.totalSavings)} on this order</p>
      )}
    </section>
  )
}
