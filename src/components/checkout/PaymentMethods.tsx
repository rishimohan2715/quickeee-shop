import { useEffect, useId, useMemo, useState } from 'react'
import { formatINR } from '../../lib/money'
import { codAllowed } from '../../lib/pricing'
import {
  ALL_BANKS,
  CARD_BRAND_LABEL,
  POPULAR_BANKS,
  UPI_APPS,
  detectCardBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  validateCard,
  validateUpiId,
  type CardInput,
  type PaymentAttempt,
} from '../../lib/payments'
import type { PaymentMethod } from '../../types'

export interface PaymentStatus {
  method: PaymentMethod
  valid: boolean
  /** What is missing, shown under a disabled Pay button. */
  hint: string | null
  /** Safe-to-store description of what the shopper chose. Never holds full card data. */
  label: string
  attempt: PaymentAttempt
}

interface Props {
  payable: number
  initialMethod: PaymentMethod | null
  onStatus: (status: PaymentStatus) => void
}

const SAVED_CARD = { brand: 'Visa', last4: '4242' }

const maskUpi = (id: string) => {
  const [name, host] = id.trim().split('@')
  return `${name.slice(0, 2)}***@${host}`
}

export function PaymentMethods({ payable, initialMethod, onStatus }: Props) {
  const uid = useId()
  const codOk = codAllowed(payable)

  const [method, setMethod] = useState<PaymentMethod>(
    initialMethod && (initialMethod !== 'cod' || codOk) ? initialMethod : 'upi',
  )
  const [upiChoice, setUpiChoice] = useState<string>('')
  const [upiId, setUpiId] = useState('')
  const [cardMode, setCardMode] = useState<'saved' | 'new'>('saved')
  const [savedCvv, setSavedCvv] = useState('')
  const [card, setCard] = useState<CardInput>({ number: '', expiry: '', cvv: '', name: '' })
  const [bank, setBank] = useState('')
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }))

  const cardErrors = useMemo(() => validateCard(card), [card])
  const upiError = upiChoice === 'id' ? validateUpiId(upiId) : null
  const savedCvvValid = /^\d{3}$/.test(savedCvv)
  const brand = detectCardBrand(card.number)

  const status = useMemo<PaymentStatus>(() => {
    switch (method) {
      case 'upi': {
        if (!upiChoice) {
          return { method, valid: false, hint: 'Choose a UPI app or enter a UPI ID', label: 'UPI', attempt: { method } }
        }
        if (upiChoice === 'id') {
          return {
            method,
            valid: upiError === null,
            hint: upiError ?? null,
            label: upiError === null ? `UPI · ${maskUpi(upiId)}` : 'UPI',
            attempt: { method, upiId },
          }
        }
        return { method, valid: true, hint: null, label: `UPI · ${upiChoice}`, attempt: { method, upiId: '' } }
      }
      case 'card': {
        if (cardMode === 'saved') {
          return {
            method,
            valid: savedCvvValid,
            hint: savedCvvValid ? null : 'Enter the 3-digit CVV for your saved card',
            label: `${SAVED_CARD.brand} •••• ${SAVED_CARD.last4}`,
            attempt: { method, cardNumber: `4242424242424242` },
          }
        }
        const valid = Object.keys(cardErrors).length === 0
        const digits = digitsOnly(card.number)
        return {
          method,
          valid,
          hint: valid ? null : 'Complete your card details',
          label: `${CARD_BRAND_LABEL[brand]} •••• ${digits.slice(-4)}`,
          attempt: { method, cardNumber: card.number },
        }
      }
      case 'netbanking':
        return {
          method,
          valid: bank !== '',
          hint: bank ? null : 'Choose your bank',
          label: bank ? `Net banking · ${bank}` : 'Net banking',
          attempt: { method },
        }
      case 'cod':
        return {
          method,
          valid: codOk,
          hint: codOk ? null : 'Cash on delivery is only for orders under ₹5,000',
          label: 'Cash on delivery',
          attempt: { method },
        }
    }
  }, [method, upiChoice, upiId, upiError, cardMode, savedCvvValid, cardErrors, card.number, brand, bank, codOk])

  useEffect(() => onStatus(status), [status, onStatus])

  const methods: { id: PaymentMethod; title: string; sub: string; disabled?: boolean }[] = [
    { id: 'upi', title: 'UPI', sub: 'Google Pay, PhonePe, Paytm or any UPI ID' },
    { id: 'card', title: 'Credit or debit card', sub: 'Visa, Mastercard, RuPay' },
    { id: 'netbanking', title: 'Net banking', sub: 'All major Indian banks' },
    {
      id: 'cod',
      title: 'Cash on delivery',
      sub: codOk ? 'Pay when your order arrives' : 'Only for orders under ₹5,000',
      disabled: !codOk,
    },
  ]

  const fieldError = (name: string, message?: string | null) =>
    touched[name] && message ? (
      <p id={`${uid}-${name}-err`} className="field-error" role="alert">
        {message}
      </p>
    ) : null
  const describedBy = (name: string, message?: string | null) =>
    touched[name] && message ? `${uid}-${name}-err` : undefined

  return (
    <fieldset className="methods">
      <legend className="section-title">Payment</legend>
      {methods.map((m) => (
        <div className={`method${method === m.id ? ' is-open' : ''}${m.disabled ? ' is-disabled' : ''}`} key={m.id}>
          <label className="method__head">
            <input
              type="radio"
              name="payment-method"
              value={m.id}
              checked={method === m.id}
              disabled={m.disabled}
              onChange={() => setMethod(m.id)}
            />
            <span className="method__title">{m.title}</span>
            <span className="method__sub">{m.sub}</span>
          </label>

          {method === m.id && m.id === 'upi' && (
            <div className="method__panel">
              <fieldset className="chips">
                <legend>Pay with</legend>
                {UPI_APPS.map((app) => (
                  <label className="chip" key={app}>
                    <input type="radio" name={`${uid}-upi`} value={app} checked={upiChoice === app} onChange={() => setUpiChoice(app)} />
                    <span>{app}</span>
                  </label>
                ))}
                <label className="chip">
                  <input type="radio" name={`${uid}-upi`} value="id" checked={upiChoice === 'id'} onChange={() => setUpiChoice('id')} />
                  <span>Enter UPI ID</span>
                </label>
              </fieldset>
              {upiChoice === 'id' && (
                <div className="field">
                  <label htmlFor={`${uid}-upi-id`}>UPI ID</label>
                  <input
                    id={`${uid}-upi-id`}
                    type="text"
                    inputMode="email"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    placeholder="name@bank"
                    value={upiId}
                    aria-invalid={touched.upi && upiError ? true : undefined}
                    aria-describedby={describedBy('upi', upiError)}
                    onChange={(e) => setUpiId(e.target.value)}
                    onBlur={() => touch('upi')}
                  />
                  {fieldError('upi', upiError)}
                  <p className="hint">Testing: fail@upi simulates a declined payment.</p>
                </div>
              )}
            </div>
          )}

          {method === m.id && m.id === 'card' && (
            <div className="method__panel">
              <fieldset className="chips">
                <legend>Card</legend>
                <label className="chip">
                  <input type="radio" name={`${uid}-cardmode`} checked={cardMode === 'saved'} onChange={() => setCardMode('saved')} />
                  <span>
                    {SAVED_CARD.brand} •••• {SAVED_CARD.last4}
                  </span>
                </label>
                <label className="chip">
                  <input type="radio" name={`${uid}-cardmode`} checked={cardMode === 'new'} onChange={() => setCardMode('new')} />
                  <span>New card</span>
                </label>
              </fieldset>

              {cardMode === 'saved' ? (
                <div className="field field--narrow">
                  <label htmlFor={`${uid}-saved-cvv`}>CVV</label>
                  <input
                    id={`${uid}-saved-cvv`}
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={3}
                    placeholder="•••"
                    value={savedCvv}
                    aria-invalid={touched.savedCvv && !savedCvvValid ? true : undefined}
                    aria-describedby={describedBy('savedCvv', savedCvvValid ? null : 'CVV is 3 digits')}
                    onChange={(e) => setSavedCvv(digitsOnly(e.target.value).slice(0, 3))}
                    onBlur={() => touch('savedCvv')}
                  />
                  {fieldError('savedCvv', savedCvvValid ? null : 'CVV is 3 digits')}
                </div>
              ) : (
                <div className="card-form">
                  <div className="field card-form__number">
                    <label htmlFor={`${uid}-number`}>
                      Card number{' '}
                      {brand !== 'unknown' && <span className="brand-badge">{CARD_BRAND_LABEL[brand]}</span>}
                    </label>
                    <input
                      id={`${uid}-number`}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      value={card.number}
                      aria-invalid={touched.number && cardErrors.number ? true : undefined}
                      aria-describedby={describedBy('number', cardErrors.number)}
                      onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                      onBlur={() => touch('number')}
                    />
                    {fieldError('number', cardErrors.number)}
                  </div>
                  <div className="field">
                    <label htmlFor={`${uid}-expiry`}>Expiry</label>
                    <input
                      id={`${uid}-expiry`}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="MM/YY"
                      maxLength={5}
                      value={card.expiry}
                      aria-invalid={touched.expiry && cardErrors.expiry ? true : undefined}
                      aria-describedby={describedBy('expiry', cardErrors.expiry)}
                      onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                      onBlur={() => touch('expiry')}
                    />
                    {fieldError('expiry', cardErrors.expiry)}
                  </div>
                  <div className="field">
                    <label htmlFor={`${uid}-cvv`}>CVV</label>
                    <input
                      id={`${uid}-cvv`}
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="•••"
                      maxLength={3}
                      value={card.cvv}
                      aria-invalid={touched.cvv && cardErrors.cvv ? true : undefined}
                      aria-describedby={describedBy('cvv', cardErrors.cvv)}
                      onChange={(e) => setCard({ ...card, cvv: digitsOnly(e.target.value).slice(0, 3) })}
                      onBlur={() => touch('cvv')}
                    />
                    {fieldError('cvv', cardErrors.cvv)}
                  </div>
                  <div className="field card-form__name">
                    <label htmlFor={`${uid}-name`}>Name on card</label>
                    <input
                      id={`${uid}-name`}
                      type="text"
                      autoComplete="off"
                      placeholder="As printed on the card"
                      value={card.name}
                      aria-invalid={touched.name && cardErrors.name ? true : undefined}
                      aria-describedby={describedBy('name', cardErrors.name)}
                      onChange={(e) => setCard({ ...card, name: e.target.value })}
                      onBlur={() => touch('name')}
                    />
                    {fieldError('name', cardErrors.name)}
                  </div>
                  <p className="hint card-form__hint">
                    Demo only: nothing is stored or sent. Use 4111 1111 1111 1111 with any future expiry, or 4000
                    0000 0000 0002 to simulate a decline.
                  </p>
                </div>
              )}
            </div>
          )}

          {method === m.id && m.id === 'netbanking' && (
            <div className="method__panel">
              <fieldset className="chips">
                <legend>Popular banks</legend>
                {POPULAR_BANKS.map((b) => (
                  <label className="chip" key={b}>
                    <input type="radio" name={`${uid}-bank`} value={b} checked={bank === b} onChange={() => setBank(b)} />
                    <span>{b}</span>
                  </label>
                ))}
              </fieldset>
              <div className="field">
                <label htmlFor={`${uid}-all-banks`}>All banks</label>
                <select
                  id={`${uid}-all-banks`}
                  value={(POPULAR_BANKS as readonly string[]).includes(bank) ? '' : bank}
                  onChange={(e) => setBank(e.target.value)}
                >
                  <option value="">Choose another bank</option>
                  {ALL_BANKS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {method === m.id && m.id === 'cod' && (
            <div className="method__panel">
              {codOk ? (
                <p>You&apos;ll pay {formatINR(payable)} when your order is delivered.</p>
              ) : (
                <p className="field-error">Cash on delivery is only available for orders under ₹5,000.</p>
              )}
            </div>
          )}
        </div>
      ))}
    </fieldset>
  )
}
