import { createContext, useContext, useEffect, useState } from 'react'
import { getSessionUserId, getUsers, hashPassword, KEYS, onStorageChange, saveUsers, setSessionUserId, uid } from '../lib/storage'
import { validatePassword } from '../lib/validation'

const AuthContext = createContext(null)

// Không bao giờ đưa passwordHash ra ngoài giao diện
const publicUser = ({ passwordHash: _hash, ...rest }) => rest

// Đọc người đang đăng nhập từ localStorage (nguồn sự thật duy nhất)
function loadUser() {
  const id = getSessionUserId()
  const found = getUsers().find((u) => u.id === id)
  return found ? publicUser(found) : null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)

  // Tab khác đăng nhập / đăng xuất -> tab này cập nhật theo ngay
  useEffect(() => {
    return onStorageChange((key) => {
      if (key === null || key === KEYS.session || key === KEYS.users) setUser(loadUser())
    })
  }, [])

  async function register({ name, email, password }) {
    // Kiểm tra lại ở tầng logic, không chỉ tin vào form
    const passwordError = validatePassword(password)
    if (passwordError) throw new Error(passwordError)

    const users = getUsers()
    const normalized = email.trim().toLowerCase()
    if (users.some((u) => u.email === normalized)) throw new Error('Email này đã được đăng ký')

    const newUser = {
      id: uid('u_'),
      name: name.trim(),
      email: normalized,
      passwordHash: await hashPassword(password),
      createdAt: Date.now(),
    }
    saveUsers([...users, newUser])
    setSessionUserId(newUser.id) // đăng ký xong thì đăng nhập luôn
    setUser(publicUser(newUser))
  }

  async function login({ email, password }) {
    const normalized = email.trim().toLowerCase()
    const found = getUsers().find((u) => u.email === normalized)
    // Thông báo chung chung để không lộ email nào đã tồn tại
    if (!found || found.passwordHash !== (await hashPassword(password))) {
      throw new Error('Email hoặc mật khẩu không đúng')
    }
    setSessionUserId(found.id)
    setUser(publicUser(found))
  }

  function logout() {
    setSessionUserId(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, register, login, logout }}>{children}</AuthContext.Provider>
}

// Hook dùng ở các component: const { user, login } = useAuth()
export const useAuth = () => useContext(AuthContext)
