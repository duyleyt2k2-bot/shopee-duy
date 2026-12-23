import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Loading from '../components/Loading'
import ProductImage from '../components/ProductImage'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import { formatPrice } from '../lib/format'
import { calcTotals, checkVoucher, findVoucher, getUsedVoucherCodes } from '../lib/pricing'
import { getLastAddress, saveLastAddress } from '../lib/storage'

const PAYMENTS = [
  { id: 'cod', label: 'Thanh toán khi nhận hàng', icon: '💵' },
  { id: 'bank', label: 'Chuyển khoản ngân hàng (giả lập)', icon: '🏦' },
  { id: 'wallet', label: 'Ví điện tử (giả lập)', icon: '📲' },
]

export default function Checkout() {
  const { user } = useAuth()
  const { products, orders, loading, placeOrder } = useShop()
  const { reload: reloadCart } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const { state } = useLocation()

  // Danh sách cần mua được "chốt" 1 lần khi mở trang (truyền qua state từ Giỏ hàng / Mua ngay)
  const [requested] = useState(() => state?.items || [])
  // Lấy lại địa chỉ đã dùng lần trước (nếu có)
  const [address, setAddress] = useState(() => getLastAddress(user.id) || { fullName: user.name, phone: '', street: '' })
  const [payment, setPayment] = useState('cod')
  const [voucherInput, setVoucherInput] = useState('')
  const [voucher, setVoucher] = useState(null)
  const [voucherMsg, setVoucherMsg] = useState('')
  const [errors, setErrors] = useState({})
  // placing: đang đặt hàng -> khóa nút + không chạy lệnh "giỏ trống thì quay về /cart"
  const [placing, setPlacing] = useState(false)
  // Khóa bằng ref: đổi giá trị NGAY LẬP TỨC, không phải chờ React vẽ lại như state
  const placingLock = useRef(false)

  const items = requested
    .map((it) => ({ ...it, product: products.find((prod) => prod.id === it.productId) }))
    .filter((it) => it.product)

  if (loading) return <Loading text="Đang tải đơn hàng..." /> // sản phẩm chưa tải xong thì chưa kết luận "giỏ trống"

  // Chỉ quay về giỏ khi THẬT SỰ không có gì để mua, không phải ngay sau khi vừa đặt hàng xong
  if (!placing && items.length === 0) return <Navigate to="/cart" replace />

  // Sản phẩm không đủ hàng (có thể tab khác / người khác vừa mua hết)
  const shortages = placing ? [] : items.filter((it) => it.quantity > it.product.stock)
  const subtotal = items.reduce((sum, it) => sum + it.product.price * it.quantity, 0)
  const usedCodes = getUsedVoucherCodes(user.id, orders)
  const voucherProblem = voucher ? checkVoucher(voucher, subtotal, usedCodes) : ''
  const totals = calcTotals(subtotal, voucherProblem ? null : voucher)

  function applyVoucher() {
    const found = findVoucher(voucherInput)
    const problem = found ? checkVoucher(found, subtotal, usedCodes) : 'Mã giảm giá không hợp lệ'
    if (problem) {
      setVoucherMsg(problem) // giữ nguyên mã đang áp dụng (nếu có), chỉ báo lỗi mã mới
      return
    }
    setVoucher(found)
    setVoucherMsg('')
    toast(`Đã áp dụng mã ${found.code}`)
  }

  async function onPlaceOrder() {
    if (placingLock.current) return // bấm lần 2 khi lần 1 chưa xong -> bỏ qua

    // Cho phép gõ "090 123 4567" hay "090.123.4567": bỏ dấu cách / dấu chấm trước khi kiểm tra và lưu
    const cleanAddress = { fullName: address.fullName.trim(), phone: address.phone.replace(/[\s.]/g, ''), street: address.street.trim() }
    const e = {}
    if (address.fullName.trim().length < 2) e.fullName = 'Nhập họ tên người nhận'
    if (!/^0[35789]\d{8}$/.test(cleanAddress.phone)) e.phone = 'Số điện thoại không hợp lệ (10 số, đầu 03, 05, 07, 08, 09)'
    if (address.street.trim().length < 5) e.street = 'Nhập địa chỉ nhận hàng'
    setErrors(e)
    if (Object.keys(e).length) {
      toast('Vui lòng kiểm tra lại địa chỉ nhận hàng', 'error')
      return
    }

    placingLock.current = true
    setPlacing(true)
    try {
      // Hàm place_order trong database kiểm tra lại tồn kho, voucher, người bán, rồi trừ kho và tạo đơn.
      // fromCart: database cũng xóa các món vừa mua khỏi giỏ (mua ngay thì không đụng tới giỏ).
      const order = await placeOrder({
        items: items.map(({ productId, quantity }) => ({ productId, quantity })),
        address: cleanAddress,
        payment,
        voucher: voucherProblem ? null : voucher,
        fromCart: !!state?.fromCart,
      })
      saveLastAddress(user.id, cleanAddress)
      if (state?.fromCart) await reloadCart()
      toast('Đặt hàng thành công! 🎉')
      navigate('/orders', { replace: true, state: { newOrderId: order.id } })
    } catch (err) {
      placingLock.current = false // lỗi thì mở khóa để người dùng sửa và đặt lại
      setPlacing(false)
      toast(err.message, 'error')
    }
  }

  const inputCls = (name) =>
    `w-full rounded-sm border px-3 py-2 text-sm outline-none focus:border-gray-500 ${errors[name] ? 'border-red-500' : 'border-gray-300'}`

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <h1 className="mb-4 text-xl font-medium text-brand">Thanh toán</h1>

      {/* Địa chỉ */}
      <section className="rounded-sm bg-white p-5 shadow-sm" style={{ borderTop: '3px dashed #ee4d2d' }}>
        <h2 className="mb-4 flex items-center gap-2 text-brand">📍 Địa chỉ nhận hàng</h2>
        <div className="grid gap-3 md:grid-cols-[1fr_1fr_2fr]">
          {[
            ['fullName', 'Họ và tên'],
            ['phone', 'Số điện thoại'],
            ['street', 'Địa chỉ (số nhà, đường, phường, quận, tỉnh)'],
          ].map(([name, placeholder]) => (
            <div key={name}>
              <input
                className={inputCls(name)}
                placeholder={placeholder}
                value={address[name]}
                inputMode={name === 'phone' ? 'tel' : undefined}
                onChange={(e) => {
                  setAddress({ ...address, [name]: e.target.value })
                  setErrors({ ...errors, [name]: undefined }) // đang sửa thì ẩn lỗi
                }}
              />
              {errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name]}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Sản phẩm */}
      <section className="mt-3 rounded-sm bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-medium">Sản phẩm ({items.length})</h2>
        <ul className="divide-y">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="flex items-center gap-3 py-3 text-sm">
              <ProductImage product={product} size="sm" className="h-14 w-14 shrink-0 border" />
              <Link to={`/product/${product.id}`} className="line-clamp-2 flex-1 hover:text-brand">{product.name}</Link>
              <span className="w-28 text-right text-gray-500">{formatPrice(product.price)}</span>
              <span className="w-12 text-center text-gray-500">×{quantity}</span>
              <span className="w-28 text-right font-medium">{formatPrice(product.price * quantity)}</span>
            </li>
          ))}
        </ul>
        {shortages.map(({ product }) => (
          <p key={product.id} className="mt-2 rounded-sm bg-red-50 px-3 py-2 text-sm text-red-600">
            ⚠️ "{product.name}" {product.stock === 0 ? 'đã hết hàng' : `chỉ còn ${product.stock} sản phẩm`}. Vui lòng quay lại giỏ hàng để điều chỉnh.
          </p>
        ))}
      </section>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {/* Voucher */}
        <section className="rounded-sm bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-medium">🎟️ Mã giảm giá</h2>
          <div className="flex gap-2">
            <input
              value={voucherInput}
              onChange={(e) => setVoucherInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applyVoucher()}
              placeholder="Nhập mã: DUY10, GIAM50K, FREESHIP"
              className="min-w-0 flex-1 rounded-sm border border-gray-300 px-3 py-2 text-sm uppercase outline-none focus:border-gray-500"
            />
            <button onClick={applyVoucher} className="rounded-sm border border-brand px-4 text-sm text-brand hover:bg-brand-light">
              Áp dụng
            </button>
          </div>
          {voucherMsg && <p className="mt-2 text-xs text-red-600">{voucherMsg}</p>}
          {voucher && (
            <div className="mt-3 flex items-center justify-between rounded-sm border border-dashed border-brand bg-brand-light px-3 py-2 text-sm">
              <span>
                <b className="text-brand">{voucher.code}</b> · {voucher.label}
                {voucherProblem && <span className="block text-xs text-red-600">{voucherProblem} (không được tính)</span>}
              </span>
              <button onClick={() => setVoucher(null)} className="text-xs text-gray-500 hover:text-brand">Bỏ</button>
            </div>
          )}
        </section>

        {/* Phương thức thanh toán */}
        <section className="rounded-sm bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-medium">Phương thức thanh toán</h2>
          <div className="space-y-2">
            {PAYMENTS.map((pm) => (
              <label
                key={pm.id}
                className={`flex cursor-pointer items-center gap-3 rounded-sm border px-3 py-2 text-sm ${payment === pm.id ? 'border-brand bg-brand-light' : 'border-gray-200'}`}
              >
                <input type="radio" name="payment" checked={payment === pm.id} onChange={() => setPayment(pm.id)} className="accent-brand" />
                <span>{pm.icon}</span> {pm.label}
              </label>
            ))}
          </div>
        </section>
      </div>

      {/* Tổng tiền */}
      <section className="mt-3 rounded-sm bg-white p-5 shadow-sm">
        <dl className="ml-auto grid max-w-sm grid-cols-2 gap-y-2 text-sm">
          <dt className="text-gray-500">Tổng tiền hàng</dt>
          <dd className="text-right">{formatPrice(totals.subtotal)}</dd>
          <dt className="text-gray-500">Phí vận chuyển</dt>
          <dd className="text-right">{totals.shipping ? formatPrice(totals.shipping) : 'Miễn phí'}</dd>
          {totals.discount > 0 && (
            <>
              <dt className="text-gray-500">Giảm giá voucher</dt>
              <dd className="text-right text-brand">-{formatPrice(totals.discount)}</dd>
            </>
          )}
          <dt className="pt-2 text-gray-500">Tổng thanh toán</dt>
          <dd className="pt-2 text-right text-2xl font-medium text-brand">{formatPrice(totals.total)}</dd>
        </dl>
        <div className="mt-5 flex items-center justify-between border-t pt-5">
          <p className="text-xs text-gray-500">Đây là đơn hàng giả lập, không có giao dịch thật.</p>
          <button
            onClick={onPlaceOrder}
            disabled={placing || shortages.length > 0}
            className="rounded-sm bg-brand px-12 py-3 text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {placing ? 'Đang đặt hàng...' : 'Đặt hàng'}
          </button>
        </div>
      </section>
    </div>
  )
}
