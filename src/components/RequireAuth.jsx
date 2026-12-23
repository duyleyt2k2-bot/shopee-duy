import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Loading from './Loading'

// Bọc các trang cần đăng nhập. Chưa đăng nhập -> chuyển tới /login,
// kèm "from" để đăng nhập xong quay lại đúng trang đang định vào.
export default function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading /> // chưa biết đã đăng nhập hay chưa thì chưa đá ra /login
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}
