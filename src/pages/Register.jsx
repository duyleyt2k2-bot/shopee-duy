import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { validatePassword } from '../lib/validation'
import AuthLayout, { inputClass } from './AuthLayout'

// Kiểm tra dữ liệu form, trả về object lỗi theo từng ô
function validate({ name, email, password, confirm }) {
  const errors = {}
  if (name.trim().length < 2) errors.name = 'Tên phải có ít nhất 2 ký tự'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Email không hợp lệ'
  const passwordError = validatePassword(password)
  if (passwordError) errors.password = passwordError
  if (confirm !== password) errors.confirm = 'Mật khẩu nhập lại không khớp'
  return errors
}

export default function Register() {
  const { user, register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [touched, setTouched] = useState({}) // chỉ báo lỗi ô nào người dùng đã đụng vào
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={from} replace />

  const errors = validate(form)
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const onBlur = (e) => setTouched({ ...touched, [e.target.name]: true })

  async function onSubmit(e) {
    e.preventDefault()
    setTouched({ name: true, email: true, password: true, confirm: true })
    if (Object.keys(errors).length) return
    setSubmitError('')
    setLoading(true)
    try {
      await register(form)
      toast('Đăng ký thành công! Chào mừng bạn 🎉')
      navigate(from, { replace: true })
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const field = (name, props) => (
    <div>
      <input
        name={name}
        value={form[name]}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={Boolean(touched[name] && errors[name])}
        className={inputClass}
        {...props}
      />
      {touched[name] && errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name]}</p>}
    </div>
  )

  return (
    <AuthLayout title="Đăng ký">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {field('name', { placeholder: 'Họ và tên', autoComplete: 'name' })}
        {field('email', { type: 'email', placeholder: 'Email', autoComplete: 'email' })}
        {field('password', { type: 'password', placeholder: 'Mật khẩu (ít nhất 6 ký tự, có chữ và số)', autoComplete: 'new-password' })}
        {field('confirm', { type: 'password', placeholder: 'Nhập lại mật khẩu', autoComplete: 'new-password' })}
        {submitError && <p className="text-sm text-red-600">{submitError}</p>}
        <button disabled={loading} className="w-full rounded-sm bg-brand py-2.5 text-sm uppercase text-white hover:bg-brand-dark disabled:opacity-60">
          {loading ? 'Đang xử lý...' : 'Đăng ký'}
        </button>
      </form>
      <p className="mt-4 text-center text-xs text-gray-400">Demo: dữ liệu chỉ lưu trên trình duyệt này. Đừng dùng mật khẩu thật.</p>
      <p className="mt-6 text-center text-sm text-gray-500">
        Bạn đã có tài khoản?{' '}
        <Link to="/login" state={location.state} className="font-medium text-brand">
          Đăng nhập
        </Link>
      </p>
    </AuthLayout>
  )
}
