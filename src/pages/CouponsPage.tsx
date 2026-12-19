import { useId, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Collapsible } from '@base-ui/react/collapsible'
import { CaretDown, Copy } from '@phosphor-icons/react'
import { MagneticButton } from '../components/craft/MagneticButton'
import { MaskedReveal } from '../components/craft/MaskedReveal'
import { notify } from '../lib/notify'
import { tick } from '../lib/sound'
import { COUPONS, findCoupon } from '../data/coupons'
import { formatIsoDate } from '../lib/dates'
import { formatINR } from '../lib/money'
import { bestCoupon, checkCoupon, type CouponCheck } from '../lib/pricing'
import { useShop } from '../store/ShopContext'
import type { Coupon } from '../types'

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

function lockedReason(coupon: Coupon, check: Exclude<CouponCheck, { ok: true }>): string {
  return check.reason === 'expired' ? `Expired on ${formatIsoDate(coupon.expires)}` : check.message
}

export function CouponsPage() {
  const { state, dispatch, totals, coupon: applied } = useShop()
  const navigate = useNavigate()
  const [now] = useState(() => new Date())
  const inputId = useId()
  const errorId = useId()

  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  const subtotal = totals.subtotal
  const evaluated = COUPONS.map((c) => ({ coupon: c, check: checkCoupon(c, subtotal, now) }))
  const available = evaluated.filter((e) => e.check.ok)
  const unavailable = evaluated.filter((e) => !e.check.ok)
  const best = bestCoupon(COUPONS, subtotal, now)

  const apply = (c: Coupon, check: CouponCheck) => {
    if (!check.ok) return
    dispatch({ type: 'apply-coupon', code: c.code })
    tick('confirm')
    notify(`${c.code} applied. You save ${formatINR(check.discount)}`)
    navigate('/bag')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const entered = code.trim()
    if (!entered) return setError('Enter a coupon code')
    const found = findCoupon(entered)
    if (!found) return setError('We could not find that code. Check the spelling and try again.')
    if (state.lines.length === 0) return setError('Your bag is empty. Add something first, then apply the code.')
    const check = checkCoupon(found, subtotal, now)
    if (!check.ok) {
      return setError(
        check.reason === 'expired'
          ? `${found.code} expired on ${formatIsoDate(found.expires)}.`
          : `${found.code} needs an order of ${formatINR(found.minOrder)}. Add ${formatINR(check.shortBy ?? 0)} more to use it.`,
      )
    }
    setError(null)
    apply(found, check)
  }

  const copy = async (c: Coupon) => {
    const ok = await copyText(c.code)
    notify(ok ? `${c.code} copied` : `Copy failed. The code is ${c.code}`)
  }

  const renderCard = (c: Coupon, check: CouponCheck) => {
    const isApplied = applied?.code === c.code
    const locked = !check.ok
    return (
      <li key={c.code} className={`coupon${locked ? ' coupon--locked' : ''}${isApplied ? ' coupon--applied' : ''}`}>
        <div className="coupon__stub">
          <span className="coupon__code">{c.code}</span>
          {!locked && best?.code === c.code && <span className="coupon__best">Best offer</span>}
        </div>
        <div className="coupon__main">
          <h3 className="coupon__title">{c.title}</h3>
          <p>{c.description}</p>
          <p className="coupon__meta">
            Min order {formatINR(c.minOrder)} · Expires {formatIsoDate(c.expires)}
          </p>
          {check.ok ? (
            <p className="coupon__save">Saves {formatINR(check.discount)} on your bag</p>
          ) : (
            <p className="coupon__why">{lockedReason(c, check)}</p>
          )}
          <div className="coupon__actions">
            {isApplied ? (
              <MagneticButton variant="ghost" onClick={() => dispatch({ type: 'remove-coupon' })}>
                Remove
              </MagneticButton>
            ) : (
              <MagneticButton disabled={locked} onClick={() => apply(c, check)} aria-label={`Apply ${c.code}`}>
                Apply
              </MagneticButton>
            )}
            <button type="button" className="link" onClick={() => copy(c)} aria-label={`Copy code ${c.code}`}>
              <Copy size={15} weight="bold" aria-hidden="true" /> Copy code
            </button>
            <Collapsible.Root className="terms">
              <Collapsible.Trigger className="link terms__trigger">
                Terms <CaretDown size={12} weight="bold" aria-hidden="true" />
              </Collapsible.Trigger>
              <Collapsible.Panel className="terms__panel">
                <ul className="coupon__terms">
                  {c.terms.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </Collapsible.Panel>
            </Collapsible.Root>
          </div>
        </div>
      </li>
    )
  }

  return (
    <div className="wrap page">
      <Link to="/bag" className="back">
        ← Back to bag
      </Link>
      <MaskedReveal className="page-title" lines={['Offers']} />

      {applied && totals.couponDiscount > 0 && (
        <p className="savings-banner" role="status">
          You&apos;re saving {formatINR(totals.totalSavings)} on this order, including{' '}
          {formatINR(totals.couponDiscount)} from {applied.code}.
        </p>
      )}
      {state.lines.length === 0 && (
        <p className="notice notice--plain">
          Your bag is empty, so no offer can apply yet. <Link to="/">Go shopping</Link>
        </p>
      )}

      <form className="code-form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor={inputId}>Have a code?</label>
          <div className="code-form__row">
            <input
              id={inputId}
              type="text"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              placeholder="COUPON CODE"
              value={code}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase())
                setError(null)
              }}
            />
            <MagneticButton type="submit">Apply</MagneticButton>
          </div>
          {error && (
            <p id={errorId} className="field-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </form>

      <section aria-labelledby="available-h">
        <h2 id="available-h" className="section-title">
          Available <span>({available.length})</span>
        </h2>
        {available.length === 0 ? (
          <p className="muted">Nothing unlocked yet. Check the locked offers below to see how close you are.</p>
        ) : (
          <ul className="coupons">{available.map((e) => renderCard(e.coupon, e.check))}</ul>
        )}
      </section>

      <section aria-labelledby="unavailable-h">
        <h2 id="unavailable-h" className="section-title">
          Unavailable <span>({unavailable.length})</span>
        </h2>
        <ul className="coupons">{unavailable.map((e) => renderCard(e.coupon, e.check))}</ul>
      </section>
    </div>
  )
}
