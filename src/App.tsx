import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/Toasts'
import { BagPage } from './pages/BagPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { CouponsPage } from './pages/CouponsPage'
import { ListingPage } from './pages/ListingPage'
import { SuccessPage } from './pages/SuccessPage'
import { ShopProvider } from './store/ShopContext'

export default function App() {
  return (
    <ShopProvider>
      <BrowserRouter>
        <ToastProvider>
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
        </ToastProvider>
      </BrowserRouter>
    </ShopProvider>
  )
}
