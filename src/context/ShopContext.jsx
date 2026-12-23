import { createContext, useContext, useEffect, useState } from 'react'
import { fetchOrders, fetchProducts, toOrder, unwrap } from '../lib/db'
import { friendlyError, supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const ShopContext = createContext(null)

// Đăng ký nghe thay đổi của 1 bảng: có ai đó (kể cả máy khác) mua / đăng bán -> gọi onChange
function subscribeTable(table, onChange, filter) {
  const channel = supabase
    .channel(`${table}-${Math.random().toString(36).slice(2)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table, ...(filter ? { filter } : {}) }, onChange)
    .subscribe()
  return () => supabase.removeChannel(channel)
}

export function ShopProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true) // đang tải sản phẩm lần đầu
  const [loadError, setLoadError] = useState('')
  const [orders, setOrders] = useState([])
  const [ordersOwner, setOrdersOwner] = useState(userId)

  // Đổi tài khoản thì bỏ ngay đơn hàng của người trước, không đợi tải xong
  if (userId !== ordersOwner) {
    setOrdersOwner(userId)
    setOrders([])
  }

  const refreshProducts = async () => {
    try {
      setProducts(await fetchProducts())
      setLoadError('')
    } catch (err) {
      setLoadError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Sản phẩm: tải lúc mở web, rồi tự cập nhật khi ai đó mua / đăng bán / xóa hàng
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const list = await fetchProducts()
        if (!cancelled) {
          setProducts(list)
          setLoadError('')
        }
      } catch (err) {
        if (!cancelled) setLoadError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    const unsubscribe = subscribeTable('products', load)
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  // Đơn hàng của người đang đăng nhập
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    const load = async () => {
      const list = await fetchOrders().catch(() => null)
      if (!cancelled && list) setOrders(list)
    }
    load()
    const unsubscribe = subscribeTable('orders', load, `user_id=eq.${userId}`)
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [userId])

  // ----- Bán hàng -----
  // data: { name, category, price, originalPrice, stock, location, description, emoji, color }
  async function addProduct(data) {
    const row = {
      name: data.name,
      category: data.category,
      emoji: data.emoji,
      color: data.color,
      price: data.price,
      original_price: data.originalPrice,
      stock: data.stock,
      location: data.location,
      description: data.description,
    }
    // seller_id, id, sold, rating do database tự điền (người dùng không tự gán được)
    unwrap(await supabase.from('products').insert(row).select().single())
    await refreshProducts()
  }

  async function deleteProduct(id) {
    unwrap(await supabase.from('products').delete().eq('id', id))
    await refreshProducts()
  }

  // ----- Mua hàng -----
  // items: [{ productId, quantity }]. Toàn bộ kiểm tra (tồn kho, voucher, tự mua hàng, số điện thoại...)
  // và việc trừ kho do hàm place_order TRONG DATABASE làm trong một giao dịch, nên không thể bị qua mặt.
  async function placeOrder({ items, address, payment, voucher, fromCart }) {
    const { data, error } = await supabase.rpc('place_order', {
      p_items: items,
      p_address: address,
      p_payment: payment,
      p_voucher_code: voucher?.code ?? null,
      p_from_cart: !!fromCart,
    })
    if (error) {
      refreshProducts() // thường là do hết hàng: tải lại để giao diện hiện đúng tồn kho mới
      throw new Error(friendlyError(error))
    }
    const order = toOrder(data)
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)])
    await refreshProducts()
    return order
  }

  async function cancelOrder(orderId) {
    const { data, error } = await supabase.rpc('cancel_order', { p_order_id: orderId })
    if (error) throw new Error(friendlyError(error))
    const updated = toOrder(data)
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
    await refreshProducts() // tồn kho được hoàn lại
  }

  return (
    <ShopContext.Provider
      value={{ products, orders, loading, loadError, addProduct, deleteProduct, placeOrder, cancelOrder }}
    >
      {children}
    </ShopContext.Provider>
  )
}

export const useShop = () => useContext(ShopContext)
