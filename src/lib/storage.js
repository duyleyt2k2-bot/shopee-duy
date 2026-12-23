// Lớp lưu trữ: mọi thao tác với localStorage đều đi qua file này.
// Muốn đổi sang API/backend thật sau này thì chỉ cần sửa ở đây.

import { SEED_PRODUCTS } from '../data/products'

export const KEYS = {
  users: 'sd_users', // danh sách tài khoản
  session: 'sd_session', // id người đang đăng nhập
  cart: (userId) => `sd_cart_${userId}`, // giỏ hàng riêng từng người
  orders: 'sd_orders', // tất cả đơn hàng
  products: 'sd_products', // sản phẩm do người dùng đăng bán
  stats: 'sd_product_stats', // số đã bán / tồn kho thay đổi sau khi mua
}

// localStorage chỉ lưu được chuỗi nên phải đổi qua lại bằng JSON
function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback // dữ liệu hỏng thì dùng giá trị mặc định
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// Lắng nghe localStorage bị thay đổi từ MỘT TAB KHÁC.
// (Sự kiện 'storage' chỉ bắn ở các tab khác, không bắn ở chính tab vừa ghi.)
// Trả về hàm hủy đăng ký để dùng làm hàm dọn dẹp của useEffect.
export function onStorageChange(callback) {
  const handler = (e) => {
    if (e.key === null || e.key.startsWith('sd_')) callback(e.key) // key null = localStorage.clear()
  }
  window.addEventListener('storage', handler)
  return () => window.removeEventListener('storage', handler)
}

export const uid = (prefix = '') =>
  prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

// ---------- Người dùng ----------

// Băm mật khẩu bằng SHA-256 để không lưu mật khẩu dạng chữ thường.
// (Đây vẫn chỉ là demo: dữ liệu nằm trên máy người dùng, không an toàn như backend thật.)
export async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const getUsers = () => read(KEYS.users, [])
export const saveUsers = (users) => write(KEYS.users, users)

export const getSessionUserId = () => read(KEYS.session, null)
export const setSessionUserId = (id) =>
  id ? write(KEYS.session, id) : localStorage.removeItem(KEYS.session)

// ---------- Giỏ hàng ----------
// Mỗi phần tử: { productId, quantity }
export const getCart = (userId) => read(KEYS.cart(userId), [])
export const saveCart = (userId, items) => write(KEYS.cart(userId), items)

// ---------- Sản phẩm ----------
export const getUserProducts = () => read(KEYS.products, [])
export const saveUserProducts = (list) => write(KEYS.products, list)

const getStats = () => read(KEYS.stats, {})

// Gộp sản phẩm mẫu + sản phẩm người dùng đăng, kèm số liệu đã bán/tồn kho mới nhất
export function getAllProducts() {
  const stats = getStats()
  return [...getUserProducts(), ...SEED_PRODUCTS].map((prod) => {
    const s = stats[prod.id]
    return s ? { ...prod, sold: prod.sold + s.sold, stock: Math.max(0, prod.stock - s.sold) } : prod
  })
}

export const getProduct = (id) => getAllProducts().find((prod) => prod.id === id)

// Cập nhật số đã bán khi đặt hàng (số âm = hoàn lại khi hủy đơn)
export function recordSales(items, direction = 1) {
  const stats = getStats()
  for (const { productId, quantity } of items) {
    const current = stats[productId] || { sold: 0 }
    stats[productId] = { sold: Math.max(0, current.sold + quantity * direction) }
  }
  write(KEYS.stats, stats)
}

// ---------- Đơn hàng ----------
export const getOrders = () => read(KEYS.orders, [])
export const saveOrders = (orders) => write(KEYS.orders, orders)

// ---------- Địa chỉ giao hàng gần nhất (cho tiện lần sau) ----------
export const getLastAddress = (userId) => read(`sd_last_address_${userId}`, null)
export const saveLastAddress = (userId, address) => write(`sd_last_address_${userId}`, address)
