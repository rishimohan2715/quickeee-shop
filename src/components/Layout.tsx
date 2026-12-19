import { Heart, ShoppingBagOpen, SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { Suspense, useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { SPRING } from '../lib/motion'
import { RouteBoundary } from './RouteBoundary'
import { scrollToTop } from '../lib/scroll'
import { dismissRouteToasts } from '../lib/notify'
import { setSoundEnabled, tick, useSoundEnabled } from '../lib/sound'
import { useShop } from '../store/ShopContext'

const TICKER =
  'FREE DELIVERY ABOVE ₹999  ✺  CASH ON DELIVERY UNDER ₹5,000  ✺  EVERY PIECE TAGGED AND SERIALISED  ✺  NOTHING HERE HAS BEEN TO MARS (PROBABLY)  ✺  '

const STEPS = [
  { path: '/bag', label: 'Bag' },
  { path: '/coupons', label: 'Offers' },
  { path: '/checkout', label: 'Pay' },
  { path: '/success', label: 'Done' },
]

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="DEBRIS, home">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
        <circle cx="16" cy="16" r="9" fill="none" stroke="currentColor" strokeWidth="4" />
        <circle cx="26" cy="7" r="3.5" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1.5" />
      </svg>
      <span>DEBRIS</span>
    </Link>
  )
}

function Steps({ pathname }: { pathname: string }) {
  const current = STEPS.findIndex((s) => s.path === pathname)
  if (current === -1) return null
  return (
    <ol className="steps" aria-label="Checkout progress">
      {STEPS.map((step, i) => (
        <li
          key={step.path}
          className={i === current ? 'is-current' : i < current ? 'is-done' : undefined}
          aria-current={i === current ? 'step' : undefined}
        >
          {i === current && <motion.span layoutId="step-bg" className="steps__bg" transition={SPRING} />}
          <span className="steps__label">
            <span className="steps__n">{String(i + 1).padStart(2, '0')}</span> {step.label}
          </span>
        </li>
      ))}
    </ol>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  const { totals } = useShop()
  const sound = useSoundEnabled()

  useEffect(() => {
    scrollToTop()
    dismissRouteToasts()
  }, [pathname])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          <span>{TICKER.repeat(4)}</span>
          <span>{TICKER.repeat(4)}</span>
        </div>
      </div>
      <header className="header">
        <div className="wrap header__row">
          <Logo />
          <nav className="header__nav" aria-label="Primary">
            <NavLink to="/" end>
              Shop
            </NavLink>
            <NavLink to="/coupons">Offers</NavLink>
          </nav>
          <button
            type="button"
            className="icon-btn sound-btn"
            aria-pressed={sound}
            aria-label={sound ? 'Mute interface sounds' : 'Turn on interface sounds'}
            onClick={() => {
              setSoundEnabled(!sound)
              if (!sound) setTimeout(() => tick('tap'), 0)
            }}
          >
            {sound ? <SpeakerHigh size={20} weight="bold" /> : <SpeakerSlash size={20} weight="bold" />}
          </button>
          <Link
            to="/bag"
            className="bag-btn"
            aria-label={`Bag, ${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`}
          >
            <ShoppingBagOpen size={22} weight="bold" aria-hidden="true" />
            <motion.span
              key={totals.itemCount}
              className="bag-btn__count"
              aria-live="polite"
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={SPRING}
            >
              {totals.itemCount}
            </motion.span>
          </Link>
        </div>
      </header>
      <Steps pathname={pathname} />
      <main id="main" className="main" tabIndex={-1}>
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING}
        >
          {/* Header and footer stay put while a lazily loaded page arrives. */}
          <RouteBoundary>
            <Suspense fallback={<p className="wrap page muted" role="status">Loading…</p>}>
              <Outlet />
            </Suspense>
          </RouteBoundary>
        </motion.div>
      </main>
      <footer className="footer">
        Made with <Heart className="footer__heart" size={14} weight="fill" role="img" aria-label="love" /> by Rishi
        Mohan
      </footer>
    </>
  )
}
