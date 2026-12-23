import { useEffect } from 'react'
import { Route, Routes, useLocation, useParams } from 'react-router-dom'
import Footer from './components/Footer'
import Header from './components/Header'
import RequireAuth from './components/RequireAuth'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Home from './pages/Home'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Orders from './pages/Orders'
import ProductDetail from './pages/ProductDetail'
import Register from './pages/Register'
import Seller from './pages/Seller'

// Chuyển trang thì cuộn lên đầu (SPA không tự làm việc này)
function ScrollToTop() {
  const { pathname } = useLocation()
  // Dùng {} để effect không trả về gì: trình duyệt mới cho scrollTo() trả về Promise,
  // mà React chỉ chấp nhận effect trả về hàm dọn dẹp hoặc undefined
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// key={id}: sang sản phẩm khác thì tạo lại trang, reset số lượng về 1
function ProductRoute() {
  const { id } = useParams()
  return <ProductDetail key={id} />
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductRoute />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          {/* Các trang dưới đây bắt buộc đăng nhập */}
          <Route path="/cart" element={<RequireAuth><Cart /></RequireAuth>} />
          <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
          <Route path="/orders" element={<RequireAuth><Orders /></RequireAuth>} />
          <Route path="/seller" element={<RequireAuth><Seller /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
