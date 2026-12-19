import { MotionConfig } from 'motion/react'
import { lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { SmoothScrollProvider } from './components/craft/SmoothScrollProvider'
import { Layout } from './components/Layout'
import { SPRING } from './lib/motion'
import { ListingPage } from './pages/ListingPage'
import { ShopProvider } from './store/ShopContext'

// The listing is the landing page; everything after it loads on demand.
const loadBag = () => import('./pages/BagPage').then((m) => ({ default: m.BagPage }))
const loadCoupons = () => import('./pages/CouponsPage').then((m) => ({ default: m.CouponsPage }))
const loadCheckout = () => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
const loadSuccess = () => import('./pages/SuccessPage').then((m) => ({ default: m.SuccessPage }))
const BagPage = lazy(loadBag)
const CouponsPage = lazy(loadCoupons)
const CheckoutPage = lazy(loadCheckout)
const SuccessPage = lazy(loadSuccess)

// A stale tab can point at chunks a newer deploy removed: reload once to pick up the new build.
window.addEventListener('vite:preloadError', () => {
  if (!sessionStorage.getItem('debris:reloaded')) {
    sessionStorage.setItem('debris:reloaded', '1')
    window.location.reload()
  }
})

// Fetch the other pages once the listing is idle so moving between steps never waits on the network.
const warm = () => [loadBag, loadCoupons, loadCheckout, loadSuccess].forEach((load) => void load().catch(() => {}))
if (typeof window !== 'undefined') {
  const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1500))
  idle(warm)
}

export default function App() {
  return (
    <MotionConfig transition={SPRING} reducedMotion="user">
      <SmoothScrollProvider>
        <ShopProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<ListingPage />} />
                <Route path="bag" element={<BagPage />} />
                <Route path="coupons" element={<CouponsPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="success" element={<SuccessPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
          <Toaster
            position="bottom-center"
            offset={{ bottom: 56 }}
            mobileOffset={{ bottom: 150, left: 12, right: 12 }}
            toastOptions={{ unstyled: true, classNames: { toast: 'toast', actionButton: 'toast__action', title: 'toast__title' } }}
          />
        </ShopProvider>
      </SmoothScrollProvider>
    </MotionConfig>
  )
}
