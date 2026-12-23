import { createContext, useContext, useEffect, useState } from 'react'
import { friendlyError, supabase } from '../lib/supabase'
import { validatePassword } from '../lib/validation'

const AuthContext = createContext(null)

// Chỉ lấy những gì giao diện cần từ tài khoản Supabase (tên được lưu trong user_metadata lúc đăng ký)
const toUser = (u) => (u ? { id: u.id, email: u.email, name: u.user_metadata?.name || u.email.split('@')[0] } : null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // loading: đang hỏi Supabase xem trình duyệt này đã đăng nhập chưa. Chưa biết thì chưa được đá người dùng ra /login.
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Supabase tự báo khi: tải trang (INITIAL_SESSION), đăng nhập, đăng xuất, làm mới token,
    // và cả khi TAB KHÁC đăng nhập / đăng xuất -> các tab luôn khớp nhau.
    // Lưu ý: trong callback này chỉ cập nhật state, không gọi tiếp lệnh nào của supabase (dễ bị treo).
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = toUser(session?.user)
      // Giữ nguyên object cũ nếu không có gì đổi, để không làm cả web vẽ lại mỗi lần token được làm mới
      setUser((prev) => (prev?.id === next?.id && prev?.name === next?.name && prev?.email === next?.email ? prev : next))
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function register({ name, email, password }) {
    // Kiểm tra lại ở tầng logic, không chỉ tin vào form
    const passwordError = validatePassword(password)
    if (passwordError) throw new Error(passwordError)

    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { name: name.trim() } },
    })
    if (error) {
      throw new Error(/already registered/i.test(error.message) ? 'Email này đã được đăng ký' : friendlyError(error))
    }
    // Có tài khoản nhưng chưa có phiên = Supabase đang bắt xác nhận email (cài đặt Confirm email chưa tắt)
    if (!data.session) throw new Error('Tài khoản cần xác nhận email trước khi đăng nhập')
  }

  async function login({ email, password }) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
    if (error) {
      // Thông báo chung chung để không lộ email nào đã tồn tại
      throw new Error(/invalid login credentials/i.test(error.message) ? 'Email hoặc mật khẩu không đúng' : friendlyError(error))
    }
  }

  async function logout() {
    await supabase.auth.signOut()
  }

  return <AuthContext.Provider value={{ user, loading, register, login, logout }}>{children}</AuthContext.Provider>
}

// Hook dùng ở các component: const { user, login } = useAuth()
export const useAuth = () => useContext(AuthContext)
