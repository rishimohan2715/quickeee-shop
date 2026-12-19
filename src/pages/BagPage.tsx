import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { toneStyle } from '../lib/tone'
import { ProductImage } from '../components/ProductImage'
import { Stepper } from '../components/Stepper'
import { useToast } from '../components/Toasts'
import { PRODUCTS_BY_ID } from '../data/products'
import { discountPercent, formatINR } from '../lib/money'
import { FREE_DELIVERY_ABOVE, lineKey, MAX_QTY } from '../lib/pricing'
import { useShop } from '../store/ShopContext'
import type { BagLine } from '../types'

export function BagPage() {
  const { state, dispatch, totals, coupon } = useShop()
  const toast = useToast()

  const remove = (line: BagLine, index: number) => {
    const name = PRODUCTS_BY_ID[line.productId].name
    const couponCode = state.couponCode
    dispatch({ type: 'remove', key: lineKey(line) })
    toast({
      message: `${name} removed`,
      actionLabel: 'Undo',
      onAction: () => {
        dispatch({ type: 'restore', line, index })
        // Bring back a coupon that the removal knocked out; the reducer re-checks it still qualifies.
        if (couponCode) dispatch({ type: 'apply-coupon', code: couponCode })
      },
    })
  }

  const moveToSaved = (line: BagLine) => {
    const name = PRODUCTS_BY_ID[line.productId].name
    dispatch({ type: 'move-to-wishlist', key: lineKey(line) })
    toast({ message: `${name} moved to saved` })
  }

  if (state.lines.length === 0) {
    return (
      <div className="wrap page">
        <h1 className="page-title">Your bag</h1>
        {state.notice && <Notice text={state.notice} onDismiss={() => dispatch({ type: 'dismiss-notice' })} />}
        <EmptyState
          title="Your bag is empty"
          action={
            <Link to="/" className="btn btn--lg">
              Back to the shop
            </Link>
          }
        >
          Nothing in orbit yet. Pick something from the catalogue and it will land here.
        </EmptyState>
      </div>
    )
  }

  const progress = Math.min(100, Math.round((totals.subtotal / (FREE_DELIVERY_ABOVE + 1)) * 100))

  return (
    <div className="wrap page">
      <h1 className="page-title">
        Your bag <span className="page-title__count">{totals.itemCount}</span>
      </h1>
      {state.notice && <Notice text={state.notice} onDismiss={() => dispatch({ type: 'dismiss-notice' })} />}

      <div className="split">
        <div className="split__main">
          <section className="delivery-meter" aria-label="Free delivery progress">
            <p>
              {totals.toFreeDelivery > 0 ? (
                <>
                  Add <strong>{formatINR(totals.toFreeDelivery)}</strong> more for free delivery
                </>
              ) : (
                <strong>You&apos;ve unlocked free delivery</strong>
              )}
            </p>
            <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Progress to free delivery">
              <span style={{ width: `${progress}%` }} />
            </div>
          </section>

          <ul className="lines">
            {state.lines.map((line, index) => {
              const p = PRODUCTS_BY_ID[line.productId]
              const key = lineKey(line)
              return (
                <li className="line" key={key}>
                  <div className="line__art" style={toneStyle(p.tone)}>
                    <ProductImage src={p.image} />
                  </div>
                  <div className="line__info">
                    <p className="brand">{p.brand}</p>
                    <h2 className="line__name">{p.name}</h2>
                    <div className="field field--inline">
                      <label htmlFor={`variant-${key}`}>{p.variantLabel}</label>
                      <select
                        id={`variant-${key}`}
                        value={line.variant}
                        onChange={(e) => dispatch({ type: 'change-variant', key, variant: e.target.value })}
                      >
                        {p.variants.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="price">
                      <strong>{formatINR(p.price * line.qty)}</strong>
                      <s>{formatINR(p.mrp * line.qty)}</s>
                      <span className="price__off">{discountPercent(p.price, p.mrp)}% off</span>
                    </p>
                    {line.qty > 1 && <p className="muted">{formatINR(p.price)} each</p>}
                  </div>
                  <div className="line__actions">
                    <Stepper
                      value={line.qty}
                      max={MAX_QTY}
                      label={`${p.name}, ${line.variant}`}
                      onChange={(qty) => dispatch({ type: 'set-qty', key, qty })}
                    />
                    <div className="line__links">
                      <button type="button" className="link" onClick={() => moveToSaved(line)}>
                        Move to saved
                      </button>
                      <button
                        type="button"
                        className="link link--danger"
                        onClick={() => remove(line, index)}
                        aria-label={`Remove ${p.name}, ${line.variant}`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <aside className="split__side">
          <section className="coupon-row" aria-label="Coupon">
            {coupon ? (
              <>
                <div>
                  <p className="eyebrow">Coupon applied</p>
                  <p className="coupon-row__code">
                    {coupon.code} <span className="muted">saves {formatINR(totals.couponDiscount)}</span>
                  </p>
                </div>
                <div className="coupon-row__btns">
                  <Link to="/coupons" className="link">
                    Change
                  </Link>
                  <button type="button" className="link link--danger" onClick={() => dispatch({ type: 'remove-coupon' })}>
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="eyebrow">Offers</p>
                  <p className="coupon-row__code">Have a coupon?</p>
                </div>
                <Link to="/coupons" className="btn btn--ghost">
                  View offers
                </Link>
              </>
            )}
          </section>

          <PriceBreakdown totals={totals} couponCode={coupon?.code} />

          <Link to="/checkout" className="btn btn--block btn--lg btn--desktop-only">
            Checkout · {formatINR(totals.payable)}
          </Link>
        </aside>
      </div>

      <div className="stickybar">
        <div>
          <p className="stickybar__label">Amount payable</p>
          <p className="stickybar__amount">{formatINR(totals.payable)}</p>
        </div>
        <Link to="/checkout" className="btn btn--lg">
          Checkout
        </Link>
      </div>
    </div>
  )
}

function Notice({ text, onDismiss }: { text: string; onDismiss: () => void }) {
  return (
    <div className="notice" role="status">
      <p>{text}</p>
      <button type="button" className="icon-btn" aria-label="Dismiss message" onClick={onDismiss}>
        ✕
      </button>
    </div>
  )
}
