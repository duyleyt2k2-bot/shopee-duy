// Kết nối tới Supabase (database + đăng nhập trên mạng).
// URL và publishable key được phép nằm công khai trong code web: người dùng nào cũng thấy được chúng.
// An toàn nhờ các luật phân quyền (Row Level Security) cài trong database, xem supabase/schema.sql.
// TUYỆT ĐỐI không đưa "secret key" / "service_role" vào đây.
import { createClient } from '@supabase/supabase-js'

const URL = import.meta.env.VITE_SUPABASE_URL || 'https://zadluuknqlmucjorhpxp.supabase.co'
const KEY = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_DZocnFr9qUqKl6XegvJcmg_s5QVCWOy'

export const supabase = createClient(URL, KEY)

// Đổi lỗi của Supabase thành câu tiếng Việt dễ hiểu.
// Lỗi do mình viết trong database (raise exception '...') đã là tiếng Việt, giữ nguyên.
export function friendlyError(error) {
  const msg = error?.message || ''
  if (/failed to fetch|networkerror|load failed/i.test(msg)) return 'Không kết nối được máy chủ, vui lòng kiểm tra mạng'
  if (error?.status === 429 || /rate limit/i.test(msg)) return 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút'
  if (/permission denied|row-level security/i.test(msg)) return 'Bạn không có quyền thực hiện thao tác này'
  if (/violates check constraint/i.test(msg)) return 'Dữ liệu không hợp lệ'
  if (/[À-ỹ]/.test(msg)) return msg // câu báo lỗi tiếng Việt do database trả về
  return 'Có lỗi xảy ra, vui lòng thử lại'
}
