import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-24 text-center">
      <p className="text-7xl font-bold text-brand">404</p>
      <p className="mt-3 text-gray-600">Trang bạn tìm không tồn tại.</p>
      <Link to="/" className="mt-6 inline-block rounded-sm bg-brand px-8 py-2.5 text-white hover:bg-brand-dark">
        Về trang chủ
      </Link>
    </div>
  )
}
