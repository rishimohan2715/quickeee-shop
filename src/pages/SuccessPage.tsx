import { motion } from 'motion/react'
import { Navigate, useNavigate } from 'react-router-dom'
import { MagneticButton } from '../components/craft/MagneticButton'
import { PRODUCTS_BY_ID } from '../data/products'
import { formatDateTime, formatDeliveryDate } from '../lib/dates'
import { formatINR } from '../lib/money'
import { SPRING } from '../lib/motion'
import { toneStyle } from '../lib/tone'
import { ProductImage } from '../components/ProductImage'
import { useShop } from '../store/ShopContext'
import type { Order } from '../types'

function receiptText(order: Order): string {
  const lines = order.items.map(
    (i) => `${i.qty} x ${i.name} (${i.variantLabel}: ${i.variant})  ${formatINR(i.price * i.qty)}`,
  )
  return [
    'DEBRIS | Order receipt',
    '----------------------',
    `Order ID:   ${order.id}`,
    `Placed:     ${formatDateTime(new Date(order.placedAt))}`,
    `Paid with:  ${order.methodLabel}`,
    `Amount:     ${formatINR(order.amount)}`,
    `Delivery:   ${formatDeliveryDate(new Date(order.deliveryBy))}, ${order.slotLabel}`,
    `Ship to:    ${order.address}`,
    '',
    ...lines,
    '',
    'Demo order. No real payment was taken.',
  ].join('\n')
}

function downloadReceipt(order: Order) {
  const blob = new Blob([receiptText(order)], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `debris-receipt-${order.id}.txt`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function SuccessPage() {
  const { state, dispatch } = useShop()
  const navigate = useNavigate()
  const order = state.order
  if (!order) return <Navigate to="/" replace />

  const continueShopping = () => {
    dispatch({ type: 'finish' })
    navigate('/')
  }

  return (
    <div className="wrap page">
      <section className="success" aria-labelledby="success-h">
        <svg className="success__mark" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" focusable="false">
          <motion.circle
            cx="60"
            cy="60"
            r="50"
            fill="var(--yellow)"
            stroke="var(--ink)"
            strokeWidth="6"
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={SPRING}
            style={{ transformOrigin: 'center' }}
          />
          <motion.path
            d="M36 62l16 16 32-38"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...SPRING, delay: 0.2 }}
          />
        </svg>
        <p className="eyebrow">Order confirmed (demo)</p>
        <h1 id="success-h" className="success__title">
          Touchdown.
        </h1>
        <p className="success__sub">
          Your haul is being packed. Estimated delivery{' '}
          <strong>{formatDeliveryDate(new Date(order.deliveryBy))}</strong>.
        </p>
        <p className="muted">Delivery slot: {order.slotLabel}</p>
      </section>

      <div className="receipt">
        <dl className="receipt__facts">
          <div>
            <dt>Order ID</dt>
            <dd>{order.id}</dd>
          </div>
          <div>
            <dt>Amount paid</dt>
            <dd>{formatINR(order.amount)}</dd>
          </div>
          <div>
            <dt>Payment method</dt>
            <dd>{order.methodLabel}</dd>
          </div>
          <div>
            <dt>Placed on</dt>
            <dd>{formatDateTime(new Date(order.placedAt))}</dd>
          </div>
        </dl>

        <section aria-labelledby="items-h">
          <h2 id="items-h" className="section-title">
            Items ({order.items.reduce((n, i) => n + i.qty, 0)})
          </h2>
          <ul className="receipt__items">
            {order.items.map((i) => {
              const p = PRODUCTS_BY_ID[i.productId]
              return (
                <li key={`${i.productId}-${i.variant}`}>
                  {p && (
                    <span className="receipt__art" style={toneStyle(p.tone)}>
                      <ProductImage src={p.image} />
                    </span>
                  )}
                  <span className="receipt__name">
                    {i.name}
                    <span className="muted">
                      {i.variantLabel}: {i.variant} · Qty {i.qty}
                    </span>
                  </span>
                  <span className="receipt__price">{formatINR(i.price * i.qty)}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <p className="muted receipt__address">Delivering to: {order.address}</p>

        <div className="receipt__btns">
          <MagneticButton size="lg" onClick={continueShopping}>
            Continue shopping
          </MagneticButton>
          <MagneticButton variant="ghost" size="lg" onClick={() => downloadReceipt(order)}>
            Download receipt
          </MagneticButton>
        </div>
      </div>
    </div>
  )
}
