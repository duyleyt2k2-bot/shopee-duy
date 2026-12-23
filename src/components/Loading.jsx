// Hiện khi đang chờ dữ liệu từ máy chủ
export default function Loading({ text = 'Đang tải...' }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20 text-center text-gray-500" role="status">
      <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-brand" />
      {text}
    </div>
  )
}
