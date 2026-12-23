import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import Logo from './Logo'

export default function Header() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const urlQuery = params.get('q') || ''
  const [query, setQuery] = useState(urlQuery)
  const [lastUrlQuery, setLastUrlQuery] = useState(urlQuery)
  // URL đổi (vd: bấm logo về trang chủ) thì ô tìm kiếm cũng đổi theo
  if (urlQuery !== lastUrlQuery) {
    setLastUrlQuery(urlQuery)
    setQuery(urlQuery)
  }

  // Tìm kiếm = chuyển về trang chủ với ?q=... (trang chủ tự lọc theo URL)
  function onSearch(e) {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/')
  }

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-b from-brand-dark to-brand text-white shadow">
      {/* Thanh nhỏ phía trên */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 text-xs sm:text-sm">
        <Link to="/seller" className="hover:opacity-80">
          Kênh Người Bán
        </Link>
        <div className="flex items-center gap-3">
          {user ? (
            <div className="group relative">
              <button className="flex items-center gap-1.5 py-1 hover:opacity-80">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-brand">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-32 truncate">{user.name}</span>
              </button>
              {/* Menu thả xuống khi rê chuột / focus */}
              <div className="invisible absolute right-0 top-full z-50 w-44 rounded-sm bg-white py-1 text-gray-700 opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <Link to="/orders" className="block px-4 py-2 hover:bg-gray-50 hover:text-brand">
                  Đơn mua
                </Link>
                <Link to="/seller" className="block px-4 py-2 hover:bg-gray-50 hover:text-brand">
                  Sản phẩm của tôi
                </Link>
                <button
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                  className="block w-full px-4 py-2 text-left hover:bg-gray-50 hover:text-brand"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          ) : (
            <>
              <Link to="/register" className="font-medium hover:opacity-80">
                Đăng Ký
              </Link>
              <span className="opacity-50">|</span>
              <Link to="/login" className="font-medium hover:opacity-80">
                Đăng Nhập
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Logo + tìm kiếm + giỏ hàng */}
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 pb-4 pt-2 sm:gap-8">
        <div className="hidden sm:block">
          <Logo />
        </div>
        <form onSubmit={onSearch} className="flex flex-1 rounded-sm bg-white p-1 shadow-sm">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm sản phẩm, ví dụ: tai nghe, áo thun..."
            className="min-w-0 flex-1 px-3 text-sm text-gray-800 outline-none"
            aria-label="Tìm kiếm"
          />
          <button className="rounded-sm bg-brand px-4 py-2 text-white hover:bg-brand-dark sm:px-6" aria-label="Tìm">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
        </form>
        <Link to="/cart" className="relative shrink-0 p-1 hover:opacity-80" aria-label={`Giỏ hàng, ${count} sản phẩm`}>
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" />
            <circle cx="10" cy="20" r="1.3" />
            <circle cx="17" cy="20" r="1.3" />
          </svg>
          {count > 0 && (
            <span className="absolute -right-2 -top-1 min-w-5 rounded-full border-2 border-brand bg-white px-1 text-center text-xs font-semibold text-brand">
              {count > 99 ? '99+' : count}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}
