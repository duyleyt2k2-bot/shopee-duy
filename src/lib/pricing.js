// Mọi quy tắc tính tiền và mã giảm giá nằm ở đây, để giao diện và logic đặt hàng dùng chung một chỗ.
import { SHIPPING_FEE, VOUCHERS } from '../data/products'
import { formatPrice } from './format'

export const FREESHIP_THRESHOLD = 500000 // đơn từ 500k được miễn phí vận chuyển

export const findVoucher = (code) => VOUCHERS[code.trim().toUpperCase()] || null

// Mã đã dùng = mã gắn với đơn CHƯA HỦY của người này (hủy đơn thì được dùng lại)
export const getUsedVoucherCodes = (userId, orders) =>
  orders.filter((o) => o.userId === userId && !o.cancelled && o.voucherCode).map((o) => o.voucherCode)

// Trả về '' nếu mã dùng được, ngược lại trả về lý do không dùng được
export function checkVoucher(voucher, subtotal, usedCodes) {
  if (usedCodes.includes(voucher.code)) return 'Bạn đã dùng mã này cho một đơn hàng trước đó'
  if (voucher.type === 'fixed' && subtotal < voucher.minOrder) {
    return `Đơn tối thiểu ${formatPrice(voucher.minOrder)} để dùng mã này`
  }
  if (voucher.type === 'freeship' && subtotal >= FREESHIP_THRESHOLD) {
    return 'Đơn này đã được miễn phí vận chuyển, mã không có tác dụng'
  }
  return ''
}

// Tính tiền. Chỉ truyền voucher vào khi checkVoucher đã cho phép.
export function calcTotals(subtotal, voucher) {
  let shipping = subtotal >= FREESHIP_THRESHOLD ? 0 : SHIPPING_FEE
  let discount = 0
  if (voucher?.type === 'percent') discount = Math.min(Math.round((subtotal * voucher.value) / 100), voucher.max)
  if (voucher?.type === 'fixed') discount = voucher.value
  if (voucher?.type === 'freeship') shipping = 0
  return { subtotal, shipping, discount, total: Math.max(0, subtotal + shipping - discount) }
}
