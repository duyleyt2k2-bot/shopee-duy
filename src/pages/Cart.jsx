import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Loading from '../components/Loading'
import ProductImage from '../components/ProductImage'
import QuantityInput from '../components/QuantityInput'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/format'
import { checkStock } from '../lib/stock'
import { useToast } from '../context/ToastContext'

export default function Cart() {
  const { items, loading, updateQuantity, removeItems } = useCart()
  const navigate = useNavigate()
  const toast = useToast()
  // Lưu những món người dùng BỎ chọn (thay vì những món đã chọn): giỏ tải từ mạng về sau,
  // món nào mới có mặc định vẫn được chọn.
  const [unchecked, setUnchecked] = useState([])

  const buyable = items.filter((it) => it.product.stock > 0)
  const chosen = buyable.filter((it) => !unchecked.includes(it.productId))
  const total = chosen.reduce((sum, it) => sum + it.product.price * it.quantity, 0)
  const allChecked = buyable.length > 0 && chosen.length === buyable.length

  const toggle = (id) => setUnchecked((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const toggleAll = () => setUnchecked(allChecked ? buyable.map((it) => it.productId) : [])

  function checkout() {
    // Có món vượt tồn kho (gõ quá số lượng, hoặc người khác vừa mua bớt) -> báo và dừng lại
    const stockError = chosen.map((it) => checkStock(it.product, it.quantity)).find(Boolean)
    if (stockError) return toast(stockError, 'error')
    navigate('/checkout', { state: { items: chosen.map(({ productId, quantity }) => ({ productId, quantity })), fromCart: true } })
  }

  if (loading) return <Loading text="Đang tải giỏ hàng..." />

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <div className="text-7xl">🛒</div>
        <p className="mt-4 text-gray-500">Giỏ hàng của bạn còn trống</p>
        <Link to="/" className="mt-5 inline-block rounded-sm bg-brand px-8 py-2.5 text-white hover:bg-brand-dark">
          Mua sắm ngay
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <h1 className="mb-4 text-xl font-medium text-brand">Giỏ hàng</h1>

      <div className="hidden grid-cols-[40px_1fr_130px_140px_130px_70px] items-center rounded-sm bg-white px-5 py-4 text-sm text-gray-500 shadow-sm md:grid">
        <input type="checkbox" checked={allChecked} onChange={toggleAll} className="h-4 w-4 accent-brand" aria-label="Chọn tất cả" />
        <span className="text-gray-800">Sản phẩm</span>
        <span className="text-center">Đơn giá</span>
        <span className="text-center">Số lượng</span>
        <span className="text-center">Số tiền</span>
        <span className="text-center">Thao tác</span>
      </div>

      <div className="mt-3 space-y-3">
        {items.map(({ productId, quantity, product }) => {
          const out = product.stock === 0
          return (
            <div
              key={productId}
              className={`grid grid-cols-[40px_1fr] items-center gap-y-3 rounded-sm bg-white px-5 py-4 shadow-sm md:grid-cols-[40px_1fr_130px_140px_130px_70px] ${out ? 'opacity-60' : ''}`}
            >
              <input
                type="checkbox"
                checked={!unchecked.includes(productId) && !out}
                disabled={out}
                onChange={() => toggle(productId)}
                className="h-4 w-4 accent-brand"
                aria-label={`Chọn ${product.name}`}
              />
              <Link to={`/product/${productId}`} className="flex items-center gap-3">
                <ProductImage product={product} size="sm" className="h-20 w-20 shrink-0 border" />
                <span className="line-clamp-2 text-sm">
                  {product.name}
                  {out && <span className="ml-2 text-xs text-red-600">(Hết hàng)</span>}
                </span>
              </Link>
              <span className="col-start-2 text-sm md:col-start-auto md:text-center">
                {product.originalPrice > product.price && (
                  <span className="mr-2 text-gray-400 line-through md:mr-0 md:block">{formatPrice(product.originalPrice)}</span>
                )}
                {formatPrice(product.price)}
              </span>
              <div className="col-start-2 md:col-start-auto md:text-center">
                <QuantityInput value={quantity} max={out ? Math.max(1, quantity) : product.stock} onChange={(q) => updateQuantity(productId, q)} />
              </div>
              <span className="col-start-2 font-medium text-brand md:col-start-auto md:text-center">{formatPrice(product.price * quantity)}</span>
              <button onClick={() => removeItems([productId])} className="col-start-2 w-fit text-sm hover:text-brand md:col-start-auto md:mx-auto">
                Xóa
              </button>
            </div>
          )
        })}
      </div>

      {/* Thanh tổng tiền dính ở dưới màn hình */}
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-4 rounded-sm bg-white px-5 py-4 shadow-[0_-4px_12px_rgba(0,0,0,.06)]">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={allChecked} onChange={toggleAll} className="h-4 w-4 accent-brand" />
          Chọn tất cả ({buyable.length})
        </label>
        <button onClick={() => removeItems(chosen.map((it) => it.productId))} disabled={!chosen.length} className="text-sm hover:text-brand disabled:opacity-40">
          Xóa mục đã chọn
        </button>
        <div className="ml-auto flex items-center gap-4">
          <span className="text-sm">
            Tổng thanh toán ({chosen.length} sản phẩm): <b className="text-xl font-medium text-brand">{formatPrice(total)}</b>
          </span>
          <button onClick={checkout} disabled={!chosen.length} className="whitespace-nowrap rounded-sm bg-brand px-6 py-2.5 sm:px-10 text-white hover:bg-brand-dark disabled:opacity-50">
            Mua hàng
          </button>
        </div>
      </div>
    </div>
  )
}
