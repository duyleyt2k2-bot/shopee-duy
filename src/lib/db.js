// Đọc dữ liệu từ Supabase và đổi sang đúng dạng mà giao diện đang dùng.
// Database dùng snake_case (original_price), giao diện dùng camelCase (originalPrice).
import { friendlyError, supabase } from './supabase'

export const toProduct = (r) => ({
  id: r.id,
  name: r.name,
  category: r.category,
  emoji: r.emoji,
  color: r.color,
  price: Number(r.price),
  originalPrice: Number(r.original_price),
  rating: Number(r.rating),
  sold: r.sold,
  stock: r.stock,
  location: r.location,
  description: r.description,
  sellerId: r.seller_id ?? 'system', // hàng mẫu không thuộc người dùng nào
  createdAt: Date.parse(r.created_at),
})

export const toOrder = (r) => ({
  id: r.id,
  userId: r.user_id,
  items: r.items,
  address: r.address,
  payment: r.payment,
  voucherCode: r.voucher_code,
  subtotal: Number(r.subtotal),
  shipping: Number(r.shipping),
  discount: Number(r.discount),
  total: Number(r.total),
  cancelled: r.cancelled,
  createdAt: Date.parse(r.created_at),
})

function unwrap({ data, error }) {
  if (error) throw new Error(friendlyError(error))
  return data
}

// Mới đăng bán xếp trước, hàng mẫu xếp sau (đúng thứ tự p1, p2...)
export const fetchProducts = async () =>
  unwrap(await supabase.from('products').select('*').order('created_at', { ascending: false })).map(toProduct)

// RLS trong database chỉ trả về đơn của chính người đang đăng nhập
export const fetchOrders = async () =>
  unwrap(await supabase.from('orders').select('*').order('created_at', { ascending: false })).map(toOrder)

export const fetchCart = async () =>
  unwrap(await supabase.from('cart_items').select('product_id, quantity').order('added_at')).map((r) => ({
    productId: r.product_id,
    quantity: r.quantity,
  }))

export { unwrap }
