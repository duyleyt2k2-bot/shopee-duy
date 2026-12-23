import { useState } from 'react'
import { Link } from 'react-router-dom'
import NumberInput from '../components/NumberInput'
import ProductImage from '../components/ProductImage'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import { CATEGORIES } from '../data/products'
import { ALL_LOCATIONS, CITIES, PROVINCES } from '../data/provinces'
import { formatNumber, formatPrice } from '../lib/format'

const EMOJIS = ['📦', '👕', '👗', '👟', '📱', '💻', '🎧', '⌚', '💄', '🧴', '📚', '🧸', '🍳', '🪴', '🎮', '🎁']
const COLORS = ['#fee2e2', '#ffedd5', '#fef9c3', '#dcfce7', '#cffafe', '#dbeafe', '#ede9fe', '#fce7f3']
const MIN_PRICE = 1000
const MAX_PRICE = 1_000_000_000 // 1 tỷ
const MAX_STOCK = 100_000

const EMPTY = { name: '', category: CATEGORIES[0].id, price: '', originalPrice: '', stock: '10', location: 'TP. Hồ Chí Minh', description: '', emoji: '📦', color: COLORS[0] }

export default function Seller() {
  const { user } = useAuth()
  const { products, addProduct, deleteProduct } = useShop()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const mine = products.filter((prod) => prod.sellerId === user.id)
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const setNumber = (key) => (digits) => setForm({ ...form, [key]: digits }) // ô số trả về chuỗi chữ số

  async function onSubmit(e) {
    e.preventDefault()
    if (saving) return // đang gửi lên máy chủ: bấm thêm cũng không đăng 2 lần
    const price = Number(form.price)
    const originalPrice = Number(form.originalPrice) || price
    const stock = Number(form.stock)
    if (form.name.trim().length < 5) return setError('Tên sản phẩm cần ít nhất 5 ký tự')
    if (!ALL_LOCATIONS.includes(form.location)) return setError('Vui lòng chọn tỉnh/thành nơi bán')
    if (!(price >= MIN_PRICE)) return setError(`Giá bán tối thiểu ${formatPrice(MIN_PRICE)}`)
    if (price > MAX_PRICE) return setError(`Giá bán tối đa ${formatPrice(MAX_PRICE)}`)
    if (originalPrice < price) return setError('Giá gốc phải lớn hơn hoặc bằng giá bán')
    if (originalPrice > MAX_PRICE) return setError(`Giá gốc tối đa ${formatPrice(MAX_PRICE)}`)
    if (!Number.isInteger(stock) || stock < 1) return setError('Tồn kho phải là số nguyên từ 1 trở lên')
    if (stock > MAX_STOCK) return setError(`Tồn kho tối đa ${formatNumber(MAX_STOCK)}`)

    setError('')
    setSaving(true)
    try {
      await addProduct({ ...form, name: form.name.trim(), description: form.description.trim() || 'Chưa có mô tả.', price, originalPrice, stock })
      setForm(EMPTY)
      toast('Đăng bán thành công!')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function onDelete(id) {
    if (!confirm('Xóa sản phẩm này?')) return
    try {
      await deleteProduct(id)
      toast('Đã xóa sản phẩm')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  const input = 'w-full rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500'
  const previewProduct = { ...form, name: form.name || 'Xem trước' }

  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-4 py-5 lg:grid-cols-[3fr_2fr]">
      <section className="rounded-sm bg-white p-5 shadow-sm">
        <h1 className="mb-1 text-lg font-medium">Thêm sản phẩm mới</h1>
        <p className="mb-5 text-sm text-gray-500">Sản phẩm sẽ hiện ngay trên trang chủ để mọi người mua.</p>

        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="mb-1 block text-sm">Tên sản phẩm *</span>
            <input className={input} value={form.name} onChange={set('name')} maxLength={120} placeholder="Ví dụ: Áo hoodie nỉ unisex" />
          </label>
          <label>
            <span className="mb-1 block text-sm">Danh mục</span>
            <select className={input} value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm">Nơi bán</span>
            <select className={input} value={form.location} onChange={set('location')}>
              <optgroup label="Thành phố trực thuộc trung ương">
                {CITIES.map((name) => <option key={name} value={name}>{name}</option>)}
              </optgroup>
              <optgroup label="Tỉnh">
                {PROVINCES.map((name) => <option key={name} value={name}>{name}</option>)}
              </optgroup>
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm">Giá bán (₫) *</span>
            <NumberInput className={input} value={form.price} onChange={setNumber('price')} suffix="₫" placeholder="150.000" />
          </label>
          <label>
            <span className="mb-1 block text-sm">Giá gốc (₫)</span>
            <NumberInput className={input} value={form.originalPrice} onChange={setNumber('originalPrice')} suffix="₫" placeholder="Để trống nếu không giảm giá" />
          </label>
          <label>
            <span className="mb-1 block text-sm">Tồn kho *</span>
            <NumberInput className={input} value={form.stock} onChange={setNumber('stock')} maxDigits={6} />
          </label>
          <div>
            <span className="mb-1 block text-sm">Màu nền ảnh</span>
            <div className="flex flex-wrap gap-1.5">
              {COLORS.map((c) => (
                <button type="button" key={c} onClick={() => setForm({ ...form, color: c })} aria-label={c}
                  className={`h-8 w-8 rounded-full border-2 ${form.color === c ? 'border-brand' : 'border-transparent'}`} style={{ background: c }} />
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <span className="mb-1 block text-sm">Biểu tượng (thay cho ảnh)</span>
            <div className="flex flex-wrap gap-1.5">
              {EMOJIS.map((em) => (
                <button type="button" key={em} onClick={() => setForm({ ...form, emoji: em })}
                  className={`h-10 w-10 rounded-sm border text-xl ${form.emoji === em ? 'border-brand bg-brand-light' : 'border-gray-200'}`}>
                  {em}
                </button>
              ))}
            </div>
          </div>
          <label className="sm:col-span-2">
            <span className="mb-1 block text-sm">Mô tả</span>
            <textarea className={`${input} h-24 resize-y`} value={form.description} onChange={set('description')} maxLength={1000} />
          </label>
          {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
          <div className="flex items-center gap-4 sm:col-span-2">
            <ProductImage product={previewProduct} size="sm" className="h-20 w-20 rounded-sm border" />
            <button disabled={saving} className="rounded-sm bg-brand px-8 py-2.5 text-white hover:bg-brand-dark disabled:opacity-60">
              {saving ? 'Đang đăng...' : 'Đăng bán'}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-sm bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-medium">Sản phẩm của tôi ({mine.length})</h2>
        {mine.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">Bạn chưa đăng bán sản phẩm nào.</p>
        ) : (
          <ul className="divide-y">
            {mine.map((prod) => (
              <li key={prod.id} className="flex items-center gap-3 py-3 text-sm">
                <ProductImage product={prod} size="sm" className="h-14 w-14 shrink-0 border" />
                <Link to={`/product/${prod.id}`} className="min-w-0 flex-1 hover:text-brand">
                  <span className="line-clamp-1">{prod.name}</span>
                  <span className="text-xs text-gray-500">
                    {formatPrice(prod.price)} · Kho {formatNumber(prod.stock)} · Đã bán {formatNumber(prod.sold)}
                  </span>
                </Link>
                <button onClick={() => onDelete(prod.id)} className="text-xs text-gray-500 hover:text-red-600">Xóa</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
