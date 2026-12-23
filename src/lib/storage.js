// Dữ liệu chính (tài khoản, sản phẩm, giỏ hàng, đơn hàng) giờ nằm trên Supabase.
// localStorage chỉ còn dùng để nhớ địa chỉ giao hàng gần nhất cho tiện (không quan trọng nếu mất).

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null // dữ liệu hỏng thì coi như chưa có
  }
}

export const getLastAddress = (userId) => read(`sd_last_address_${userId}`)
export const saveLastAddress = (userId, address) => localStorage.setItem(`sd_last_address_${userId}`, JSON.stringify(address))
