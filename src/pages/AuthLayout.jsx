import Logo from '../components/Logo'

// Khung chung cho trang Đăng nhập / Đăng ký
export default function AuthLayout({ title, children }) {
  return (
    <div className="bg-brand">
      <div className="mx-auto grid min-h-[600px] max-w-6xl items-center gap-10 px-4 py-10 md:grid-cols-2">
        <div className="hidden flex-col items-center text-center text-white md:flex">
          <span className="text-[10rem] leading-none">🛍️</span>
          <div className="mt-4 scale-150">
            <Logo />
          </div>
          <p className="mt-8 text-xl">Nền tảng mua bán online demo</p>
        </div>
        <div className="mx-auto w-full max-w-md rounded bg-white p-8 shadow-xl">
          <h1 className="mb-6 text-xl">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  )
}

export const inputClass =
  'w-full rounded-sm border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 aria-invalid:border-red-500'
