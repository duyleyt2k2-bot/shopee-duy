// Hiển thị số sao, ví dụ 4.7 -> ★★★★☆ (sao lẻ tô theo phần trăm)
export default function Stars({ rating, className = '' }) {
  return (
    <span className={`inline-flex text-brand ${className}`} aria-label={`${rating} sao`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - (i - 1))) * 100
        return (
          <span key={i} className="relative">
            <span className="text-gray-300">★</span>
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
              ★
            </span>
          </span>
        )
      })}
    </span>
  )
}
