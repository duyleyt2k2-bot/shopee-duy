import { createContext, useContext, useEffect, useState } from 'react'
import { getOrderStatus } from '../lib/orderStatus'
import { calcTotals, checkVoucher, getUsedVoucherCodes } from '../lib/pricing'
import { checkStock } from '../lib/stock'
import {
  getAllProducts,
  getOrders,
  getUserProducts,
  KEYS,
  onStorageChange,
  recordSales,
  saveOrders,
  saveUserProducts,
  uid,
} from '../lib/storage'

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(getAllProducts)
  const [orders, setOrders] = useState(getOrders)

  const refreshProducts = () => setProducts(getAllProducts())

  // Tab khác đăng bán / mua hàng / hủy đơn -> tab này cập nhật theo
  useEffect(() => {
    return onStorageChange((key) => {
      if (key === null || key === KEYS.products || key === KEYS.stats) setProducts(getAllProducts())
      if (key === null || key === KEYS.orders) setOrders(getOrders())
    })
  }, [])

  // ----- Bán hàng -----
  function addProduct(data, sellerId) {
    const product = { ...data, id: uid('sp_'), sellerId, sold: 0, rating: 5, createdAt: Date.now() }
    saveUserProducts([product, ...getUserProducts()])
    refreshProducts()
    return product
  }

  function deleteProduct(id) {
    saveUserProducts(getUserProducts().filter((prod) => prod.id !== id))
    refreshProducts()
  }

  // ----- Mua hàng -----
  // items: [{ productId, quantity }]. Hàm này là "cửa cuối": kiểm tra lại MỌI điều kiện
  // bằng dữ liệu mới nhất trong storage, không tin vào những gì giao diện đang hiển thị.
  function placeOrder({ userId, items, address, payment, voucher }) {
    const latestProducts = getAllProducts()
    const latestOrders = getOrders()

    const lines = items.map(({ productId, quantity }) => ({
      product: latestProducts.find((prod) => prod.id === productId),
      quantity,
    }))
    for (const { product, quantity } of lines) {
      if (!product) throw new Error('Có sản phẩm không còn tồn tại')
      if (product.sellerId === userId) throw new Error('Bạn không thể mua sản phẩm của chính mình')
      const stockError = checkStock(product, quantity)
      if (stockError) throw new Error(stockError)
    }

    const subtotal = lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0)
    if (voucher) {
      const voucherError = checkVoucher(voucher, subtotal, getUsedVoucherCodes(userId, latestOrders))
      if (voucherError) throw new Error(voucherError)
    }

    const order = {
      id: uid('DH').toUpperCase(),
      userId,
      // Lưu bản chụp tên/giá lúc mua, để sau này sản phẩm đổi giá thì đơn cũ vẫn đúng
      items: lines.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        emoji: product.emoji,
        color: product.color,
        price: product.price,
        quantity,
      })),
      address,
      payment,
      voucherCode: voucher?.code || null,
      ...calcTotals(subtotal, voucher),
      createdAt: Date.now(),
      cancelled: false,
    }
    const next = [order, ...latestOrders]
    saveOrders(next)
    setOrders(next)
    recordSales(order.items) // tăng "đã bán", giảm tồn kho
    refreshProducts()
    return order
  }

  function cancelOrder(orderId) {
    const all = getOrders()
    const order = all.find((o) => o.id === orderId)
    if (!order || getOrderStatus(order) !== 'pending') return false
    const next = all.map((o) => (o.id === orderId ? { ...o, cancelled: true } : o))
    saveOrders(next)
    setOrders(next)
    recordSales(order.items, -1) // hoàn lại tồn kho (mã giảm giá cũng tự được dùng lại)
    refreshProducts()
    return true
  }

  return (
    <ShopContext.Provider value={{ products, orders, addProduct, deleteProduct, placeOrder, cancelOrder }}>
      {children}
    </ShopContext.Provider>
  )
}

export const useShop = () => useContext(ShopContext)
