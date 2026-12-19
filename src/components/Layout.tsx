import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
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
          <span className="steps__n">{String(i + 1).padStart(2, '0')}</span> {step.label}
        </li>
      ))}
    </ol>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  const { totals } = useShop()

  useEffect(() => {
    window.scrollTo(0, 0)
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
          <Link
            to="/bag"
            className="bag-btn"
            aria-label={`Bag, ${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              <path
                d="M5 8h14l-1.2 12H6.2L5 8zM9 8V6a3 3 0 0 1 6 0v2"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
            <span className="bag-btn__count" aria-live="polite">
              {totals.itemCount}
            </span>
          </Link>
        </div>
      </header>
      <Steps pathname={pathname} />
      <main id="main" className="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="footer">
        Made with <span className="footer__heart" role="img" aria-label="love">❤</span> by Rishi Mohan
      </footer>
    </>
  )
}
