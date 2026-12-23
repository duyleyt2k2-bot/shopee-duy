import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import ProductImage from '../components/ProductImage'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { countByStatus, getNextStatusChange, getOrderStatus, ORDER_STATUS } from '../lib/orderStatus'
import { useToast } from '../context/ToastContext'
import { formatDate, formatPrice } from '../lib/format'

const TABS = [{ id: 'all', label: 'Tất cả' }, ...Object.entries(ORDER_STATUS).map(([id, s]) => ({ id, label: s.label }))]
const PAYMENT_LABEL = { cod: 'Thanh toán khi nhận hàng', bank: 'Chuyển khoản', wallet: 'Ví điện tử' }

export default function Orders() {
  const { user } = useAuth()
  const { orders, cancelOrder } = useShop()
  const toast = useToast()
  const { state } = useLocation()
  const [tab, setTab] = useState('all')
  const [tick, setTick] = useState(0)

  const mine = orders.filter((o) => o.userId === user.id)
  const shown = mine.filter((o) => tab === 'all' || getOrderStatus(o) === tab)
  const counts = countByStatus(mine) // số nhỏ trên từng tab, tự cập nhật khi đơn đổi trạng thái

  // Trạng thái đơn đổi theo thời gian -> hẹn giờ vẽ lại đúng lúc đơn gần nhất đổi trạng thái
  // (vd: Chờ xác nhận -1, Đang giao +1). Vẽ lại xong effect chạy lại và hẹn mốc tiếp theo.
  useEffect(() => {
    const next = getNextStatusChange(orders.filter((o) => o.userId === user.id))
    if (next === null) return
    const timer = setTimeout(() => setTick((t) => t + 1), next - Date.now() + 50)
    return () => clearTimeout(timer) // dọn dẹp khi rời trang / danh sách đơn đổi
  }, [orders, user.id, tick])

  async function onCancel(id) {
    if (!confirm('Bạn chắc chắn muốn hủy đơn này?')) return
    try {
      await cancelOrder(id) // database quyết định có hủy được không (còn "Chờ xác nhận" mới hủy được)
      toast('Đã hủy đơn hàng')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-5">
      <div className="flex overflow-x-auto rounded-sm bg-white shadow-sm">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 whitespace-nowrap border-b-2 px-4 py-3 text-sm ${tab === t.id ? 'border-brand text-brand' : 'border-transparent hover:text-brand'}`}
          >
            <span className="relative inline-block">
              {t.label}
              {counts[t.id] > 0 && (
                <span
                  className="absolute -right-4 -top-2.5 min-w-[18px] rounded-full bg-brand px-1 text-center text-[11px] font-medium leading-[18px] text-white"
                  aria-label={`${counts[t.id]} đơn`}
                >
                  {counts[t.id] > 99 ? '99+' : counts[t.id]}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="mt-3 rounded-sm bg-white py-20 text-center text-gray-500 shadow-sm">
          <div className="text-6xl">📦</div>
          <p className="mt-3">Chưa có đơn hàng</p>
          <Link to="/" className="mt-3 inline-block text-brand hover:underline">Mua sắm ngay</Link>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {shown.map((order) => {
            const status = getOrderStatus(order)
            const isNew = state?.newOrderId === order.id
            return (
              <article key={order.id} className={`rounded-sm bg-white shadow-sm ${isNew ? 'ring-2 ring-brand' : ''}`}>
                <header className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 text-sm">
                  <span className="text-gray-500">
                    Mã đơn <b className="text-gray-800">{order.id}</b> · {formatDate(order.createdAt)}
                    {isNew && <span className="ml-2 rounded-sm bg-brand px-1.5 py-0.5 text-xs text-white">Mới</span>}
                  </span>
                  <span className={`font-medium uppercase ${ORDER_STATUS[status].className}`}>{ORDER_STATUS[status].label}</span>
                </header>
                <ul className="divide-y px-5">
                  {order.items.map((it) => (
                    <li key={it.productId} className="flex items-center gap-3 py-3 text-sm">
                      <ProductImage product={it} size="sm" className="h-16 w-16 shrink-0 border" />
                      <Link to={`/product/${it.productId}`} className="flex-1 hover:text-brand">
                        <span className="line-clamp-2">{it.name}</span>
                        <span className="text-gray-500">x{it.quantity}</span>
                      </Link>
                      <span className="text-brand">{formatPrice(it.price * it.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <footer className="flex flex-wrap items-end justify-between gap-3 border-t bg-orange-50/40 px-5 py-4 text-sm">
                  <div className="text-xs text-gray-500">
                    <p>Giao tới: {order.address.fullName} · {order.address.phone} · {order.address.street}</p>
                    <p>
                      {PAYMENT_LABEL[order.payment]}
                      {order.voucherCode && ` · Mã ${order.voucherCode} (-${formatPrice(order.discount)})`}
                      {` · Ship ${order.shipping ? formatPrice(order.shipping) : 'miễn phí'}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span>
                      Thành tiền: <b className="text-xl font-medium text-brand">{formatPrice(order.total)}</b>
                    </span>
                    {status === 'pending' && (
                      <button onClick={() => onCancel(order.id)} className="rounded-sm border border-gray-300 px-4 py-2 hover:bg-gray-50">
                        Hủy đơn
                      </button>
                    )}
                  </div>
                </footer>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
