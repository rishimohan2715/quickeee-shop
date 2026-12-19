import { useCallback, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AddressSection } from '../components/checkout/AddressSection'
import { PaymentMethods, type PaymentStatus } from '../components/checkout/PaymentMethods'
import { EmptyState } from '../components/EmptyState'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { SEED_ADDRESSES, formatAddress, type Address } from '../data/addresses'
import { PRODUCTS_BY_ID } from '../data/products'
import { addDays } from '../lib/dates'
import { formatINR } from '../lib/money'
import { mockPay } from '../lib/payments'
import { useShop } from '../store/ShopContext'
import type { Order } from '../types'

const SLOTS = [
  { id: 'morning', label: 'Morning, 9 AM to 1 PM' },
  { id: 'afternoon', label: 'Afternoon, 1 PM to 5 PM' },
  { id: 'evening', label: 'Evening, 5 PM to 9 PM' },
]

const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function makeOrderId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return `DBR-${Array.from(bytes, (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join('')}`
}

export function CheckoutPage() {
  const { state, dispatch, totals, coupon } = useShop()
  const navigate = useNavigate()

  const [addresses, setAddresses] = useState<Address[]>(SEED_ADDRESSES)
  const [addressId, setAddressId] = useState(SEED_ADDRESSES[0].id)
  const [slotId, setSlotId] = useState(SLOTS[0].id)
  const [status, setStatus] = useState<PaymentStatus | null>(null)
  const [processing, setProcessing] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const paying = useRef(false)

  const onStatus = useCallback((next: PaymentStatus) => setStatus(next), [])

  if (state.lines.length === 0) {
    return (
      <div className="wrap page">
        <h1 className="page-title">Checkout</h1>
        <EmptyState
          title="Nothing to pay for"
          action={
            <Link to="/" className="btn btn--lg">
              Back to the shop
            </Link>
          }
        >
          Your bag is empty. Add something first.
        </EmptyState>
      </div>
    )
  }

  const address = addresses.find((a) => a.id === addressId) ?? addresses[0]
  const slot = SLOTS.find((s) => s.id === slotId) ?? SLOTS[0]
  const canPay = Boolean(status?.valid) && !processing
  const payLabel = status?.method === 'cod' ? 'Place order' : 'Pay'
  const amountLabel = `${payLabel} ${formatINR(totals.payable)}`

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    // The ref blocks a second tap in the same tick, before React has re-rendered the disabled button.
    if (paying.current || !status?.valid) return
    paying.current = true
    setProcessing(true)
    setFailure(null)
    try {
      await mockPay(status.attempt)
      const placedAt = new Date()
      const order: Order = {
        id: makeOrderId(),
        placedAt: placedAt.toISOString(),
        amount: totals.payable,
        methodLabel: status.label,
        slotLabel: slot.label,
        deliveryBy: addDays(placedAt, 4).toISOString(),
        address: formatAddress(address),
        items: state.lines.map((l) => {
          const p = PRODUCTS_BY_ID[l.productId]
          return {
            productId: p.id,
            name: p.name,
            brand: p.brand,
            variant: l.variant,
            variantLabel: p.variantLabel,
            qty: l.qty,
            price: p.price,
          }
        }),
      }
      dispatch({ type: 'set-last-method', method: status.method })
      dispatch({ type: 'place-order', order })
      navigate('/success', { replace: true })
    } catch (err) {
      setFailure(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      paying.current = false
      setProcessing(false)
    }
  }

  const payButton = (className: string) => (
    <button type="submit" form="pay-form" className={className} disabled={!canPay}>
      {processing ? 'Processing…' : amountLabel}
    </button>
  )

  return (
    <div className="wrap page">
      <h1 className="page-title">Checkout</h1>

      <form id="pay-form" className="split" onSubmit={onSubmit} noValidate>
        <div className="split__main">
          <AddressSection
            addresses={addresses}
            selectedId={addressId}
            onSelect={setAddressId}
            onAdd={(a) => {
              setAddresses((all) => [...all, a])
              setAddressId(a.id)
            }}
          />

          <section className="block">
            <fieldset className="slots">
              <legend className="section-title">Delivery slot</legend>
              <div className="chips">
                {SLOTS.map((s) => (
                  <label className="chip" key={s.id}>
                    <input type="radio" name="slot" checked={slotId === s.id} onChange={() => setSlotId(s.id)} />
                    <span>{s.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <section className="block">
            <PaymentMethods payable={totals.payable} initialMethod={state.lastMethod} onStatus={onStatus} />
          </section>

          {failure && (
            <div className="failure" role="alert">
              <p className="failure__title">Payment didn&apos;t go through</p>
              <p>{failure}</p>
              <p className="muted">You haven&apos;t been charged. Fix the details above or pick another method, then retry.</p>
              <button type="submit" className="btn" disabled={!canPay}>
                Retry {formatINR(totals.payable)}
              </button>
            </div>
          )}
        </div>

        <aside className="split__side" aria-label="Order summary">
          <PriceBreakdown totals={totals} couponCode={coupon?.code} title="Order summary" />
          <p className="secure">
            <span aria-hidden="true">🔒</span> Demo checkout. No real payment is taken and no card data is stored.
          </p>
          {payButton('btn btn--block btn--lg btn--desktop-only')}
          {!canPay && status?.hint && <p className="hint pay-hint">{status.hint}</p>}
        </aside>
      </form>

      <div className="stickybar stickybar--stack">
        {summaryOpen && (
          <div id="mobile-summary" className="stickybar__panel">
            <PriceBreakdown totals={totals} couponCode={coupon?.code} title="Order summary" />
          </div>
        )}
        <div className="stickybar__row">
          <div>
            <button
              type="button"
              className="link stickybar__toggle"
              aria-expanded={summaryOpen}
              aria-controls="mobile-summary"
              onClick={() => setSummaryOpen((v) => !v)}
            >
              {summaryOpen ? 'Hide' : 'View'} summary
            </button>
            <p className="stickybar__amount">{formatINR(totals.payable)}</p>
          </div>
          {payButton('btn btn--lg')}
        </div>
        {!canPay && status?.hint && <p className="hint pay-hint">{status.hint}</p>}
      </div>

      {processing && (
        <div className="overlay" role="status" aria-live="assertive">
          <div className="overlay__card">
            <span className="spinner" aria-hidden="true" />
            <p className="overlay__title">Processing payment</p>
            <p className="muted">Please don&apos;t close or refresh this page.</p>
          </div>
        </div>
      )}
    </div>
  )
}
