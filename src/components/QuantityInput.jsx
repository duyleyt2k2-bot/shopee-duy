import { useState } from 'react'
import { formatNumber } from '../lib/format'

// Ô chọn số lượng [-] 1 [+]
// Trong lúc gõ: hiển thị đúng những gì người dùng gõ (lưu ở "draft").
// Khi rời ô / nhấn Enter: mới sửa về số nguyên >= 1 rồi báo ra ngoài.
// Số lớn hơn tồn kho (max) KHÔNG bị âm thầm sửa thành max: vẫn giữ để báo
// "không đủ hàng" cho người dùng biết, và trang cha sẽ chặn không cho mua.
export default function QuantityInput({ value, onChange, max }) {
  const [draft, setDraft] = useState(String(value))
  const [lastValue, setLastValue] = useState(value)
  // Giá trị bên ngoài đổi (bấm +/-, giỏ hàng cập nhật) thì ô hiển thị theo
  if (value !== lastValue) {
    setLastValue(value)
    setDraft(String(value))
  }

  const overStock = value > max

  function commit() {
    const n = Math.floor(Number(draft.trim() || '1')) // "2.7" -> 2, "-5" -> -5, "" -> 1, "abc" -> NaN
    const next = Number.isFinite(n) ? Math.max(1, n) : value // gõ linh tinh thì giữ số cũ
    setDraft(String(next))
    if (next !== value) onChange(next)
  }

  const btn = 'h-8 w-8 border border-gray-300 text-lg leading-none hover:bg-gray-50 disabled:opacity-40'
  return (
    <div className="inline-flex flex-col">
      <div className="inline-flex items-center">
        {/* Đang vượt tồn kho mà bấm "−" thì về thẳng mức tối đa còn mua được */}
        <button type="button" className={`${btn} rounded-l`} onClick={() => onChange(Math.max(1, Math.min(max, value - 1)))} disabled={value <= 1} aria-label="Giảm">
          −
        </button>
        <input
          className={`h-8 w-14 border-y text-center text-sm outline-none ${overStock ? 'border-red-500 bg-red-50 text-red-600' : 'border-gray-300'}`}
          value={draft}
          inputMode="numeric"
          maxLength={6}
          aria-label="Số lượng"
          aria-invalid={overStock}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <button type="button" className={`${btn} rounded-r`} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Tăng">
          +
        </button>
      </div>
      {overStock && (
        <span className="mt-1 text-xs text-red-600" role="alert">
          {max > 0 ? `Không đủ hàng, chỉ còn ${formatNumber(max)} sản phẩm` : 'Sản phẩm đã hết hàng'}
        </span>
      )}
    </div>
  )
}
