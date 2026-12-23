// Trạng thái đơn "giả lập" theo thời gian để demo cho sinh động:
// dưới 1 phút: chờ xác nhận, dưới 3 phút: đang giao, sau đó: hoàn thành
const TO_SHIPPING = 1 * 60000 // sau 1 phút: shop giao cho đơn vị vận chuyển
const TO_COMPLETED = 3 * 60000 // sau 3 phút: giao thành công

export function getOrderStatus(order) {
  if (order.cancelled) return 'cancelled'
  const age = Date.now() - order.createdAt
  if (age < TO_SHIPPING) return 'pending'
  if (age < TO_COMPLETED) return 'shipping'
  return 'completed'
}

// Thời điểm (ms) sớm nhất mà một trong các đơn sẽ đổi trạng thái, hoặc null nếu không đơn nào đổi nữa.
// Trang Đơn mua dùng để hẹn giờ vẽ lại ĐÚNG lúc đổi, thay vì cứ vài giây kiểm tra một lần.
export function getNextStatusChange(orders) {
  const now = Date.now()
  const times = orders
    .filter((o) => !o.cancelled)
    .flatMap((o) => [o.createdAt + TO_SHIPPING, o.createdAt + TO_COMPLETED])
    .filter((t) => t > now)
  return times.length ? Math.min(...times) : null
}

// Đếm số đơn theo từng trạng thái: { all: 5, pending: 1, shipping: 2, completed: 1, cancelled: 1 }
export function countByStatus(orders) {
  const counts = { all: orders.length, pending: 0, shipping: 0, completed: 0, cancelled: 0 }
  for (const o of orders) counts[getOrderStatus(o)]++
  return counts
}

export const ORDER_STATUS = {
  pending: { label: 'Chờ xác nhận', className: 'text-amber-600' },
  shipping: { label: 'Đang giao', className: 'text-blue-600' },
  completed: { label: 'Hoàn thành', className: 'text-green-600' },
  cancelled: { label: 'Đã hủy', className: 'text-gray-500' },
}
