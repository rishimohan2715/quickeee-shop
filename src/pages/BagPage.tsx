import { Meter } from '@base-ui/react/meter'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { MagneticButton } from '../components/craft/MagneticButton'
import { MaskedReveal } from '../components/craft/MaskedReveal'
import { EmptyState } from '../components/EmptyState'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { ProductImage } from '../components/ProductImage'
import { Stepper } from '../components/Stepper'
import { toneStyle } from '../lib/tone'
import { PRODUCTS_BY_ID } from '../data/products'
import { discountPercent, formatINR } from '../lib/money'
import { SPRING } from '../lib/motion'
import { notify } from '../lib/notify'
import { FREE_DELIVERY_ABOVE, lineKey, MAX_QTY } from '../lib/pricing'
import { useShop } from '../store/ShopContext'
import type { BagLine } from '../types'

export function BagPage() {
  const { state, dispatch, totals, coupon } = useShop()

  const remove = (line: BagLine, index: number) => {
    const name = PRODUCTS_BY_ID[line.productId].name
    const couponCode = state.couponCode
    dispatch({ type: 'remove', key: lineKey(line) })
    notify(`${name} removed`, {
      action: {
        label: 'Undo',
        onClick: () => {
          dispatch({ type: 'restore', line, index })
          // Bring back a coupon that the removal knocked out; the reducer re-checks it still qualifies.
          if (couponCode) dispatch({ type: 'apply-coupon', code: couponCode })
        },
      },
    })
  }

  const moveToSaved = (line: BagLine) => {
    dispatch({ type: 'move-to-wishlist', key: lineKey(line) })
    notify(`${PRODUCTS_BY_ID[line.productId].name} moved to saved`)
  }

  const notice = state.notice && (
    <div className="notice" role="status">
      <p>{state.notice}</p>
      <button type="button" className="link" onClick={() => dispatch({ type: 'dismiss-notice' })}>
        Dismiss
      </button>
    </div>
  )

  if (state.lines.length === 0) {
    return (
      <div className="wrap page">
        <MaskedReveal className="page-title" label="Your bag" lines={['Your bag']} />
        {notice}
        <EmptyState
          title="The bag is empty"
          action={
            <MagneticButton to="/" size="lg">
              Back to the shop
            </MagneticButton>
          }
        >
          Add something from the catalogue and it will show up here.
        </EmptyState>
      </div>
    )
  }

  const progress = Math.min(100, (totals.subtotal / (FREE_DELIVERY_ABOVE + 1)) * 100)

  return (
    <div className="wrap page">
      <MaskedReveal
        className="page-title"
        label={`Your bag, ${totals.itemCount} items`}
        lines={[
          <>
            Your bag <span className="page-title__count">{totals.itemCount}</span>
          </>,
        ]}
      />
      {notice}

      <div className="split">
        <div className="split__main">
          <Meter.Root className="delivery-meter" value={totals.subtotal} min={0} max={FREE_DELIVERY_ABOVE + 1}>
            <Meter.Label className="delivery-meter__label">
              {totals.toFreeDelivery > 0 ? (
                <>
                  Add <span className="num">{formatINR(totals.toFreeDelivery)}</span> more for free delivery
                </>
              ) : (
                "You've unlocked free delivery"
              )}
            </Meter.Label>
            <div className="meter">
              <motion.div
                className="meter__fill"
                initial={false}
                animate={{ width: `${progress}%` }}
                transition={SPRING}
              />
            </div>
          </Meter.Root>

          <ul className="lines">
            {state.lines.map((line, index) => {
              const p = PRODUCTS_BY_ID[line.productId]
              const key = lineKey(line)
              return (
                <motion.li
                  className="line"
                  key={key}
                  layout="position"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={SPRING}
                >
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
                      <strong className="num">{formatINR(p.price * line.qty)}</strong>
                      <s className="num">{formatINR(p.mrp * line.qty)}</s>
                      <span className="price__off">{discountPercent(p.price, p.mrp)}% off</span>
                    </p>
                    {line.qty > 1 && <p className="muted num">{formatINR(p.price)} each</p>}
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
                </motion.li>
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
                  <p className="coupon-row__code num">
                    {coupon.code} <span className="muted">saves {formatINR(totals.couponDiscount)}</span>
                  </p>
                </div>
                <div className="coupon-row__btns">
                  <Link to="/coupons" className="link">
                    Change
                  </Link>
                  <button
                    type="button"
                    className="link link--danger"
                    onClick={() => dispatch({ type: 'remove-coupon' })}
                  >
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="eyebrow">Offers</p>
                  <p className="coupon-row__code">No coupon applied</p>
                </div>
                <Link to="/coupons" className="link">
                  View offers
                </Link>
              </>
            )}
          </section>

          <PriceBreakdown totals={totals} couponCode={coupon?.code} />

          <div className="desktop-only">
            <MagneticButton to="/checkout" size="lg" block>
              Checkout · <span className="num">{formatINR(totals.payable)}</span>
            </MagneticButton>
          </div>
        </aside>
      </div>

      <div className="stickybar">
        <div>
          <p className="stickybar__label">Amount payable</p>
          <p className="stickybar__amount num">{formatINR(totals.payable)}</p>
        </div>
        <MagneticButton to="/checkout" size="lg">
          Checkout
        </MagneticButton>
      </div>
    </div>
  )
}
