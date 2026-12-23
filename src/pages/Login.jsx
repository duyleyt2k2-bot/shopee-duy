import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import AuthLayout, { inputClass } from './AuthLayout'

export default function Login() {
  const { user, login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/' // trang muốn quay lại sau khi đăng nhập

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={from} replace />

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form)
      toast('Đăng nhập thành công')
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Đăng nhập">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={onChange} className={inputClass} autoComplete="email" required />
        <input name="password" type="password" placeholder="Mật khẩu" value={form.password} onChange={onChange} className={inputClass} autoComplete="current-password" required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading || !form.email || !form.password} className="w-full rounded-sm bg-brand py-2.5 text-sm uppercase text-white hover:bg-brand-dark disabled:opacity-60">
          {loading ? 'Đang xử lý...' : 'Đăng nhập'}
        </button>
      </form>
      <p className="mt-8 text-center text-sm text-gray-500">
        Bạn mới biết đến Shopee Duy?{' '}
        <Link to="/register" state={location.state} className="font-medium text-brand">
          Đăng ký
        </Link>
      </p>
    </AuthLayout>
  )
}
