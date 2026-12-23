import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Bọc các trang cần đăng nhập. Chưa đăng nhập -> chuyển tới /login,
// kèm "from" để đăng nhập xong quay lại đúng trang đang định vào.
export default function RequireAuth({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}
