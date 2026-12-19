import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/Toasts'
import { BagPage } from './pages/BagPage'
import { ListingPage } from './pages/ListingPage'
import { ShopProvider } from './store/ShopContext'

export default function App() {
  return (
    <ShopProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<ListingPage />} />
              <Route path="bag" element={<BagPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </ShopProvider>
  )
}
