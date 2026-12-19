import { Lock } from '@phosphor-icons/react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Drawer } from 'vaul'
import { Navigate, useNavigate } from 'react-router-dom'
import { AddressSection } from '../components/checkout/AddressSection'
import { PaymentMethods, type PaymentStatus } from '../components/checkout/PaymentMethods'
import { MagneticButton } from '../components/craft/MagneticButton'
import { MaskedReveal } from '../components/craft/MaskedReveal'
import { EmptyState } from '../components/EmptyState'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { SEED_ADDRESSES, formatAddress, type Address } from '../data/addresses'
import { PRODUCTS_BY_ID } from '../data/products'
import { addDays } from '../lib/dates'
import { formatINR } from '../lib/money'
import { mockPay } from '../lib/payments'
import { tick } from '../lib/sound'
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
  const paying = useRef(false)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const onStatus = useCallback((next: PaymentStatus) => setStatus(next), [])

  // Back-navigating from the receipt must not offer a second payment for the same bag.
  if (state.order) return <Navigate to="/success" replace />

  if (state.lines.length === 0) {
    return (
      <div className="wrap page">
        <MaskedReveal className="page-title" lines={['Checkout']} />
        <EmptyState
          title="Nothing to pay for"
          action={
            <MagneticButton to="/" size="lg">
              Back to the shop
            </MagneticButton>
          }
        >
          The bag is empty.
        </EmptyState>
      </div>
    )
  }

  const address = addresses.find((a) => a.id === addressId) ?? addresses[0]
  const slot = SLOTS.find((s) => s.id === slotId) ?? SLOTS[0]
  const canPay = Boolean(status?.valid) && !processing
  const payLabel = status?.method === 'cod' ? 'Place order' : 'Pay'

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    // The ref blocks a second tap in the same tick, before React has re-rendered the disabled button.
    if (paying.current || !status?.valid) return
    paying.current = true
    setProcessing(true)
    setFailure(null)
    try {
      await mockPay(status.attempt)
      // Left the page while the (mock) gateway was working: treat it as cancelled, not as a surprise order.
      if (!mounted.current) return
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
      tick('confirm')
      dispatch({ type: 'set-last-method', method: status.method })
      dispatch({ type: 'place-order', order })
      navigate('/success', { replace: true })
    } catch (err) {
      if (mounted.current) setFailure(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      paying.current = false
      if (mounted.current) setProcessing(false)
    }
  }

  const payButton = (size?: 'lg') => (
    <MagneticButton type="submit" form="pay-form" size={size} block disabled={!canPay}>
      {processing ? (
        'Processing'
      ) : (
        <>
          {payLabel} <span className="num">{formatINR(totals.payable)}</span>
        </>
      )}
    </MagneticButton>
  )

  return (
    <div className="wrap page">
      <MaskedReveal className="page-title" lines={['Checkout']} />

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
              <p className="failure__title">Payment failed</p>
              <p>{failure}</p>
              <p className="muted">Nothing was charged. Fix the details or pick another method, then retry.</p>
              <MagneticButton type="submit" disabled={!canPay}>
                Retry <span className="num">{formatINR(totals.payable)}</span>
              </MagneticButton>
            </div>
          )}
        </div>

        <aside className="split__side" aria-label="Order summary">
          <PriceBreakdown totals={totals} couponCode={coupon?.code} title="Order summary" />
          <p className="secure">
            <Lock size={14} weight="light" aria-hidden="true" /> Demo checkout. No payment is taken and no card
            details are stored.
          </p>
          <div className="desktop-only">{payButton('lg')}</div>
          {!canPay && status?.hint && <p className="hint pay-hint desktop-only">{status.hint}</p>}
        </aside>
      </form>

      <div className="stickybar stickybar--stack">
        <div className="stickybar__row">
          <div>
            <Drawer.Root>
              <Drawer.Trigger className="link stickybar__toggle">View summary</Drawer.Trigger>
              <Drawer.Portal>
                <Drawer.Overlay className="drawer__overlay" />
                <Drawer.Content className="drawer drawer--summary" data-lenis-prevent aria-describedby={undefined}>
                  <Drawer.Title className="sr-only">Order summary</Drawer.Title>
                  <div className="drawer__body">
                    <PriceBreakdown totals={totals} couponCode={coupon?.code} title="Order summary" />
                    <Drawer.Close className="link">Close</Drawer.Close>
                  </div>
                </Drawer.Content>
              </Drawer.Portal>
            </Drawer.Root>
            <p className="stickybar__amount num">{formatINR(totals.payable)}</p>
          </div>
          {payButton('lg')}
        </div>
        {!canPay && status?.hint && <p className="hint pay-hint">{status.hint}</p>}
      </div>

      {processing && (
        <div className="overlay" role="status" aria-live="assertive">
          <div className="overlay__card">
            <span className="spinner" aria-hidden="true" />
            <p className="overlay__title">Processing payment</p>
            <p className="muted">Stay on this page until it finishes.</p>
          </div>
        </div>
      )}
    </div>
  )
}
