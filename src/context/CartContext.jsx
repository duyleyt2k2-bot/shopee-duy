import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { fetchCart } from '../lib/db'
import { friendlyError, supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import { useShop } from './ShopContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const { products } = useShop()
  const userId = user?.id ?? null
  const [items, setItems] = useState([]) // [{ productId, quantity }]
  const [cartOwner, setCartOwner] = useState(userId)
  const [loading, setLoading] = useState(!!userId) // đang tải giỏ hàng lần đầu của tài khoản này

  // Đổi tài khoản thì bỏ ngay giỏ của người trước
  if (userId !== cartOwner) {
    setCartOwner(userId)
    setItems([])
    setLoading(!!userId)
  }

  const reload = async () => {
    if (!userId) return
    const list = await fetchCart().catch(() => null)
    if (list) setItems(list)
  }

  // Tải giỏ hàng, và tự cập nhật khi giỏ đổi ở máy / tab khác
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    const load = async () => {
      const list = await fetchCart().catch(() => null)
      if (!cancelled && list) setItems(list)
      if (!cancelled) setLoading(false)
    }
    load()
    const channel = supabase
      .channel(`cart-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cart_items', filter: `user_id=eq.${userId}` }, load)
      .subscribe()
    return () => {
      cancelled = true
      supabase.removeChannel(channel)
    }
  }, [userId])

  // Ghép thông tin sản phẩm đầy đủ vào từng dòng giỏ hàng, bỏ sản phẩm đã bị xóa
  const detailed = useMemo(
    () =>
      items
        .map((it) => ({ ...it, product: products.find((prod) => prod.id === it.productId) }))
        .filter((it) => it.product),
    [items, products],
  )

  // Trả về '' nếu thêm được, ngược lại trả về lý do.
  // Hàm add_to_cart trong database kiểm tra: đã đăng nhập, không tự mua hàng của mình, còn hàng (cộng cả số đã có trong giỏ).
  async function addToCart(productId, quantity = 1) {
    if (!userId) return 'Vui lòng đăng nhập để mua hàng'
    const { error } = await supabase.rpc('add_to_cart', { p_product_id: productId, p_quantity: quantity })
    if (error) return friendlyError(error)
    await reload()
    return ''
  }

  // Sửa số lượng: giao diện đổi ngay (không đợi mạng), nếu server từ chối thì tải lại cho đúng
  // Cho phép lưu số lớn hơn tồn kho để giỏ hàng hiện cảnh báo, nút "Mua hàng" sẽ chặn.
  async function updateQuantity(productId, quantity) {
    if (!userId || !Number.isInteger(quantity) || quantity < 1) return
    setItems((list) => list.map((it) => (it.productId === productId ? { ...it, quantity } : it)))
    const { error } = await supabase.from('cart_items').update({ quantity }).eq('user_id', userId).eq('product_id', productId)
    if (error) await reload()
  }

  async function removeItems(productIds) {
    if (!userId || productIds.length === 0) return
    setItems((list) => list.filter((it) => !productIds.includes(it.productId)))
    const { error } = await supabase.from('cart_items').delete().eq('user_id', userId).in('product_id', productIds)
    if (error) await reload()
  }

  const count = detailed.reduce((sum, it) => sum + it.quantity, 0)

  return (
    <CartContext.Provider value={{ items: detailed, count, loading, addToCart, updateQuantity, removeItems, reload }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
