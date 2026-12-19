import { formatINR } from '../lib/money'
import type { Totals } from '../lib/pricing'

interface Props {
  totals: Totals
  couponCode?: string | null
  /** Heading level is the caller's choice; this is just the visual title. */
  title?: string
}

/** Single source of truth for the money table, used on every screen that shows totals. */
export function PriceBreakdown({ totals, couponCode, title = 'Price details' }: Props) {
  const rows: { label: string; value: string; tone?: 'save' | 'free' }[] = [
    { label: `Total MRP (${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'})`, value: formatINR(totals.totalMRP) },
    { label: 'Discount on MRP', value: `−${formatINR(totals.productDiscount)}`, tone: 'save' },
    {
      label: couponCode ? `Coupon (${couponCode})` : 'Coupon discount',
      value: totals.couponDiscount > 0 ? `−${formatINR(totals.couponDiscount)}` : formatINR(0),
      tone: totals.couponDiscount > 0 ? 'save' : undefined,
    },
    {
      label: 'Delivery fee',
      value: totals.delivery === 0 ? 'Free' : formatINR(totals.delivery),
      tone: totals.delivery === 0 ? 'free' : undefined,
    },
  ]
  return (
    <section className="breakdown" aria-label={title}>
      <p className="eyebrow">{title}</p>
      <dl>
        {rows.map((r) => (
          <div className="breakdown__row" key={r.label}>
            <dt>{r.label}</dt>
            <dd className={r.tone ? `is-${r.tone}` : undefined}>{r.value}</dd>
          </div>
        ))}
        <div className="breakdown__row breakdown__total">
          <dt>Amount payable</dt>
          <dd>{formatINR(totals.payable)}</dd>
        </div>
      </dl>
      {totals.totalSavings > 0 && (
        <p className="saving-note">You&apos;re saving {formatINR(totals.totalSavings)} on this order</p>
      )}
    </section>
  )
}
