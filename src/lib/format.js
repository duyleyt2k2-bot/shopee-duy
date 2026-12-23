const vnd = new Intl.NumberFormat('vi-VN')

// 1250000 -> "1.250.000" (kiểu Việt Nam: dấu chấm ngăn cách hàng nghìn, dấu phẩy cho phần thập phân)
export const formatNumber = (n) => vnd.format(n)

// 159000 -> "159.000₫"
export const formatPrice = (n) => `${vnd.format(Math.round(n))}₫`

// 12500 -> "12,5k"
export const formatSold = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '').replace('.', ',')}k` : String(n))

export const discountPercent = (price, original) =>
  original > price ? Math.round((1 - price / original) * 100) : 0

export const formatDate = (ts) =>
  new Date(ts).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
