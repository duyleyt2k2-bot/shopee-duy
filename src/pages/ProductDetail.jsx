import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Loading from '../components/Loading'
import ProductCard from '../components/ProductCard'
import ProductImage from '../components/ProductImage'
import QuantityInput from '../components/QuantityInput'
import Stars from '../components/Stars'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import { CATEGORIES } from '../data/products'
import { discountPercent, formatNumber, formatPrice, formatSold } from '../lib/format'
import { checkStock } from '../lib/stock'

export default function ProductDetail() {
  const { id } = useParams() // lấy :id từ URL /product/:id
  const { products, loading } = useShop()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false) // đang thêm vào giỏ: khóa nút, tránh bấm liên tục

  const product = products.find((prod) => prod.id === id)
  if (!product && loading) return <Loading text="Đang tải sản phẩm..." />
  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <div className="text-6xl">😕</div>
        <p className="mt-3 text-gray-600">Sản phẩm không tồn tại hoặc đã bị xóa.</p>
        <Link to="/" className="mt-4 inline-block text-brand hover:underline">← Về trang chủ</Link>
      </div>
    )
  }

  const off = discountPercent(product.price, product.originalPrice)
  const category = CATEGORIES.find((c) => c.id === product.category)
  const related = products.filter((prod) => prod.category === product.category && prod.id !== product.id).slice(0, 6)
  const outOfStock = product.stock === 0
  const isOwner = user && product.sellerId === user.id // người bán đang xem hàng của chính mình

  // Chưa đăng nhập thì đưa sang trang login, đăng nhập xong quay lại trang này
  function requireLogin() {
    if (user) return true
    toast('Vui lòng đăng nhập để mua hàng', 'error')
    navigate('/login', { state: { from: { pathname: `/product/${product.id}` } } })
    return false
  }

  async function onAddToCart() {
    if (adding || !requireLogin()) return
    setAdding(true)
    // Database tự kiểm tra tồn kho (cộng cả số đã có trong giỏ) và việc tự mua hàng của mình
    const error = await addToCart(product.id, quantity)
    setAdding(false)
    toast(error || 'Đã thêm vào giỏ hàng', error ? 'error' : 'success')
  }

  // Mua ngay: đi thẳng tới thanh toán với đúng sản phẩm này
  function onBuyNow() {
    if (!requireLogin()) return
    const stockError = checkStock(product, quantity)
    if (stockError) return toast(stockError, 'error')
    navigate('/checkout', { state: { items: [{ productId: product.id, quantity }] } })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <nav className="mb-3 text-sm text-gray-500">
        <Link to="/" className="text-blue-700 hover:underline">Trang chủ</Link>
        {' › '}
        <Link to={`/?cat=${product.category}`} className="text-blue-700 hover:underline">{category?.name}</Link>
        {' › '}
        <span className="line-clamp-1 inline">{product.name}</span>
      </nav>

      <div className="grid gap-6 rounded-sm bg-white p-4 shadow-sm md:grid-cols-[2fr_3fr]">
        <ProductImage product={product} size="lg" className="rounded-sm" />

        <div className="flex flex-col">
          <h1 className="text-xl font-medium leading-snug">{product.name}</h1>
          <div className="mt-2 flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1">
              <span className="border-b border-brand text-brand">{product.rating.toFixed(1)}</span>
              <Stars rating={product.rating} />
            </span>
            <span className="border-l pl-4 text-gray-500">
              <b className="text-gray-800">{formatSold(product.sold)}</b> đã bán
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3 bg-gray-50 px-5 py-4">
            {off > 0 && <span className="text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>}
            <span className="text-3xl font-medium text-brand">{formatPrice(product.price)}</span>
            {off > 0 && <span className="rounded-sm bg-brand px-1.5 py-0.5 text-xs font-semibold text-white">{off}% GIẢM</span>}
          </div>

          <dl className="mt-5 grid grid-cols-[110px_1fr] gap-y-4 text-sm">
            <dt className="text-gray-500">Vận chuyển</dt>
            <dd>🚚 Từ {product.location} · Miễn phí cho đơn từ 500.000₫</dd>
            <dt className="leading-8 text-gray-500">Số lượng</dt>
            <dd className="flex items-start gap-3">
              <QuantityInput value={quantity} onChange={setQuantity} max={Math.max(1, product.stock)} />
              <span className="leading-8 text-gray-500">{outOfStock ? 'Hết hàng' : `${formatNumber(product.stock)} sản phẩm có sẵn`}</span>
            </dd>
          </dl>

          {isOwner ? (
            <div className="mt-6 rounded-sm border border-dashed border-brand bg-brand-light p-4 text-sm">
              <p className="font-medium text-brand">🏪 Đây là sản phẩm của bạn</p>
              <p className="mt-1 text-gray-600">Người bán không thể tự mua hàng của mình (tránh tạo lượt bán ảo).</p>
              <Link to="/seller" className="mt-2 inline-block text-brand hover:underline">Quản lý ở Kênh Người Bán →</Link>
            </div>
          ) : (
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={onAddToCart}
              disabled={outOfStock || adding}
              className="flex items-center gap-2 rounded-sm border border-brand bg-brand-light px-5 py-3 text-brand hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              🛒 Thêm vào giỏ hàng
            </button>
            <button
              onClick={onBuyNow}
              disabled={outOfStock}
              className="rounded-sm bg-brand px-10 py-3 text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              Mua ngay
            </button>
          </div>
          )}
        </div>
      </div>

      <section className="mt-4 rounded-sm bg-white p-5 shadow-sm">
        <h2 className="mb-3 bg-gray-50 px-3 py-2 font-medium uppercase">Mô tả sản phẩm</h2>
        <p className="whitespace-pre-line px-3 text-sm leading-7">{product.description}</p>
      </section>

      {related.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 font-medium uppercase text-gray-500">Sản phẩm tương tự</h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {related.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
