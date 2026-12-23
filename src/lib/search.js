// Tìm kiếm theo TỪ, không theo chuỗi con.
//   - Mỗi từ trong ô tìm kiếm phải khớp với ĐẦU một từ trong tên sản phẩm
//     ("ao" khớp "Áo", nhưng không khớp "cao")
//   - Gõ CÓ dấu thì so khớp có dấu ("áo" không khớp "ao", "ảo"...)
//   - Gõ KHÔNG dấu thì bỏ qua dấu ("ao thun" vẫn ra "Áo thun")

const stripAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
const toWords = (s) => s.normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)

export function matchesQuery(text, query) {
  const nameWords = toWords(text)
  return toWords(query).every((qWord) => {
    const accentSensitive = stripAccents(qWord) !== qWord // từ khóa có dấu?
    return nameWords.some((w) => (accentSensitive ? w : stripAccents(w)).startsWith(qWord))
  })
}
