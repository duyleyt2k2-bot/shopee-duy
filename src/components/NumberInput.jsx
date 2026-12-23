import { useLayoutEffect, useRef } from 'react'
import { formatNumber } from '../lib/format'

// Ô nhập số có dấu chấm ngăn cách hàng nghìn: gõ 1250000 -> hiện "1.250.000".
// - value / onChange dùng CHUỖI CHỮ SỐ thô ("1250000" hoặc ""), để form tự đổi sang số khi lưu.
// - Gõ chữ, dấu trừ, dấu phẩy, "e"... đều bị bỏ, chỉ giữ chữ số.
// - Giữ đúng vị trí con trỏ khi sửa ở giữa (nếu không, mỗi lần định dạng lại con trỏ sẽ nhảy về cuối).
export default function NumberInput({ value, onChange, maxDigits = 10, suffix, className = '', ...rest }) {
  const ref = useRef(null)
  const caretDigits = useRef(null) // số chữ số đứng TRƯỚC con trỏ, để đặt lại con trỏ sau khi vẽ
  const shown = value === '' ? '' : formatNumber(Number(value))

  // Chạy ngay sau khi React cập nhật ô nhập, trước khi trình duyệt vẽ -> không thấy con trỏ bị giật
  useLayoutEffect(() => {
    const el = ref.current
    if (caretDigits.current === null || el !== document.activeElement) return
    let pos = 0
    for (let seen = 0; pos < shown.length && seen < caretDigits.current; pos++) {
      if (/\d/.test(shown[pos])) seen++
    }
    el.setSelectionRange(pos, pos)
    caretDigits.current = null
  })

  function handleChange(e) {
    const raw = e.target.value
    const caret = e.target.selectionStart ?? raw.length
    let before = raw.slice(0, caret).replace(/\D/g, '').length
    let digits = raw.replace(/\D/g, '')

    // Xóa lùi đúng vào dấu chấm: chữ số không đổi -> xóa luôn chữ số đứng trước dấu chấm đó
    if (digits === value && e.nativeEvent.inputType === 'deleteContentBackward' && before > 0) {
      digits = digits.slice(0, before - 1) + digits.slice(before)
      before -= 1
    }

    const stripped = digits.replace(/^0+(?=\d)/, '') // bỏ số 0 ở đầu: "05" -> "5"
    const leadingZeros = digits.length - stripped.length
    if (stripped.length > maxDigits) {
      // Quá số chữ số cho phép -> bỏ qua phím vừa gõ, giữ nguyên giá trị cũ
      caretDigits.current = Math.max(0, before - 1 - leadingZeros)
      onChange(value)
      return
    }
    caretDigits.current = Math.max(0, Math.min(stripped.length, before - leadingZeros))
    onChange(stripped)
  }

  return (
    <div className="relative">
      <input
        {...rest}
        ref={ref}
        className={`${className} ${suffix ? 'pr-8' : ''}`}
        inputMode="numeric"
        autoComplete="off"
        value={shown}
        onChange={handleChange}
      />
      {suffix && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-gray-400">{suffix}</span>}
    </div>
  )
}
