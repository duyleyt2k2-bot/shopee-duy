const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-12 border-t-4 border-brand bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-gray-600 sm:grid-cols-3">
        <div>
          <h4 className="mb-2 font-semibold text-gray-800">Shopee Duy</h4>
          <p>Dự án demo học React + Tailwind. Toàn bộ dữ liệu là giả và chỉ lưu trên trình duyệt của bạn.</p>
        </div>
        <div>
          <h4 className="mb-2 font-semibold text-gray-800">Mã giảm giá thử</h4>
          <ul className="space-y-1">
            <li><code className="font-semibold text-brand">DUY10</code> giảm 10%</li>
            <li><code className="font-semibold text-brand">GIAM50K</code> giảm 50k cho đơn từ 300k</li>
            <li><code className="font-semibold text-brand">FREESHIP</code> miễn phí vận chuyển</li>
          </ul>
        </div>
        <div>
          <h4 className="mb-2 font-semibold text-gray-800">Lưu ý</h4>
          <p>Không nhập mật khẩu thật hay thông tin cá nhân thật. Đây không phải trang chính thức của Shopee.</p>
        </div>
      </div>
      <div className="bg-gray-50 py-3 text-center text-xs text-gray-400">© {YEAR} Shopee Duy · Demo project</div>
    </footer>
  )
}
