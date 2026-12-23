import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { checkStock } from '../lib/stock'
import { getCart, getSessionUserId, KEYS, onStorageChange, saveCart } from '../lib/storage'
import { useAuth } from './AuthContext'
import { useShop } from './ShopContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const { products } = useShop()
  const userId = user?.id ?? null
  const [items, setItems] = useState(() => (userId ? getCart(userId) : []))
  const [cartOwner, setCartOwner] = useState(userId)

  // Đổi tài khoản thì nạp giỏ hàng của tài khoản đó
  if (userId !== cartOwner) {
    setCartOwner(userId)
    setItems(userId ? getCart(userId) : [])
  }

  // Tab khác sửa giỏ của tài khoản này -> cập nhật theo
  useEffect(() => {
    if (!userId) return
    return onStorageChange((key) => {
      if (key === null || key === KEYS.cart(userId)) setItems(getCart(userId))
    })
  }, [userId])

  // Mọi thay đổi giỏ đi qua đây: đọc bản MỚI NHẤT trong storage -> sửa -> lưu -> cập nhật state.
  // Chốt an toàn: nếu phiên đăng nhập đã đổi (vd: tab khác vừa đổi tài khoản) thì không ghi.
  function updateCart(change) {
    if (!userId || getSessionUserId() !== userId) return false
    const next = change(getCart(userId))
    saveCart(userId, next)
    setItems(next)
    return true
  }

  // Ghép thông tin sản phẩm đầy đủ vào từng dòng giỏ hàng, bỏ sản phẩm đã bị xóa
  const detailed = useMemo(
    () =>
      items
        .map((it) => ({ ...it, product: products.find((prod) => prod.id === it.productId) }))
        .filter((it) => it.product),
    [items, products],
  )

  // Trả về '' nếu thêm được, ngược lại trả về lý do
  function addToCart(productId, quantity = 1) {
    const product = products.find((prod) => prod.id === productId)
    if (!product) return 'Sản phẩm không tồn tại'
    if (product.sellerId === userId) return 'Bạn không thể mua sản phẩm của chính mình'
    // Không âm thầm cắt bớt số lượng: thiếu hàng thì báo lỗi, giỏ giữ nguyên
    const inCart = (userId ? getCart(userId) : []).find((it) => it.productId === productId)?.quantity || 0
    const stockError = checkStock(product, quantity, inCart)
    if (stockError) return stockError
    const ok = updateCart((list) => {
      const existing = list.find((it) => it.productId === productId)
      if (existing) {
        return list.map((it) => (it.productId === productId ? { ...it, quantity: it.quantity + quantity } : it))
      }
      return [...list, { productId, quantity }]
    })
    return ok ? '' : 'Phiên đăng nhập đã thay đổi, vui lòng tải lại trang'
  }

  // Cho phép lưu số lớn hơn tồn kho để giỏ hàng hiện cảnh báo (tồn kho cũng có thể tự giảm do người khác mua),
  // nút "Mua hàng" sẽ chặn. Chỉ từ chối số không hợp lệ.
  const updateQuantity = (productId, quantity) =>
    Number.isInteger(quantity) && quantity >= 1 &&
    updateCart((list) => list.map((it) => (it.productId === productId ? { ...it, quantity } : it)))

  const removeItems = (productIds) => updateCart((list) => list.filter((it) => !productIds.includes(it.productId)))

  const count = detailed.reduce((sum, it) => sum + it.quantity, 0)

  return (
    <CartContext.Provider value={{ items: detailed, count, addToCart, updateQuantity, removeItems }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
