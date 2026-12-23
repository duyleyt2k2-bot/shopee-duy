import { formatNumber } from './format'

// Kiểm tra có đủ hàng để mua `quantity` sản phẩm không. Trả về '' nếu được, ngược lại là lý do.
// inCart: số lượng sản phẩm này đã có sẵn trong giỏ (khi "Thêm vào giỏ" phải cộng cả phần đó).
// Dùng chung cho trang sản phẩm, giỏ hàng, CartContext và placeOrder để mọi nơi báo cùng một kiểu.
export function checkStock(product, quantity, inCart = 0) {
  if (!Number.isInteger(quantity) || quantity < 1) return 'Số lượng không hợp lệ'
  if (product.stock <= 0) return `"${product.name}" đã hết hàng`
  if (inCart + quantity <= product.stock) return ''
  const left = formatNumber(product.stock)
  return inCart > 0
    ? `Bạn đã có ${formatNumber(inCart)} sản phẩm này trong giỏ. Không thể thêm ${formatNumber(quantity)} nữa vì kho chỉ còn ${left}`
    : `Không đủ hàng tồn kho: "${product.name}" chỉ còn ${left} sản phẩm`
}
