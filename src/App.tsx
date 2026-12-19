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
const BagPage = lazy(() => import('./pages/BagPage').then((m) => ({ default: m.BagPage })))
const CouponsPage = lazy(() => import('./pages/CouponsPage').then((m) => ({ default: m.CouponsPage })))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })))
const SuccessPage = lazy(() => import('./pages/SuccessPage').then((m) => ({ default: m.SuccessPage })))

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
