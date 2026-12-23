// Dữ liệu giả. Mỗi sản phẩm dùng emoji + màu nền thay cho ảnh thật.

export const CATEGORIES = [
  { id: 'thoi-trang-nam', name: 'Thời trang nam', emoji: '👔' },
  { id: 'thoi-trang-nu', name: 'Thời trang nữ', emoji: '👗' },
  { id: 'dien-thoai', name: 'Điện thoại', emoji: '📱' },
  { id: 'may-tinh', name: 'Máy tính & Laptop', emoji: '💻' },
  { id: 'nha-cua', name: 'Nhà cửa & Đời sống', emoji: '🏠' },
  { id: 'sac-dep', name: 'Sắc đẹp', emoji: '💄' },
  { id: 'the-thao', name: 'Thể thao', emoji: '⚽' },
  { id: 'sach', name: 'Sách', emoji: '📚' },
  { id: 'dong-ho', name: 'Đồng hồ', emoji: '⌚' },
  { id: 'me-be', name: 'Mẹ & Bé', emoji: '🍼' },
]

// Hàm nhỏ giúp khai báo sản phẩm gọn hơn
const p = (id, name, category, emoji, color, price, originalPrice, rating, sold, stock, location, description) => ({
  id, name, category, emoji, color, price, originalPrice, rating, sold, stock, location, description,
  sellerId: 'system', // sản phẩm của hệ thống, không phải do người dùng đăng
  createdAt: 0,
})

export const SEED_PRODUCTS = [
  p('p1', 'Áo sơ mi nam dài tay vải lụa chống nhăn', 'thoi-trang-nam', '👔', '#dbeafe', 159000, 250000, 4.8, 12500, 320, 'TP. Hồ Chí Minh', 'Áo sơ mi nam chất lụa mềm mát, chống nhăn, phù hợp đi làm và đi chơi. Size M - XXL.'),
  p('p2', 'Quần jean nam ống đứng co giãn', 'thoi-trang-nam', '👖', '#e0e7ff', 219000, 350000, 4.7, 8300, 210, 'Hà Nội', 'Quần jean co giãn 4 chiều, form đứng trẻ trung, không phai màu.'),
  p('p3', 'Áo thun nam cổ tròn cotton 100%', 'thoi-trang-nam', '👕', '#fef3c7', 89000, 150000, 4.9, 25100, 999, 'TP. Hồ Chí Minh', 'Áo thun basic cotton 100%, thấm hút mồ hôi, nhiều màu.'),
  p('p4', 'Đầm maxi đi biển họa tiết hoa', 'thoi-trang-nu', '👗', '#fce7f3', 199000, 320000, 4.8, 6400, 150, 'Đà Nẵng', 'Đầm maxi voan nhẹ, họa tiết hoa nhí, cực hợp đi biển.'),
  p('p5', 'Túi xách nữ da PU thời trang', 'thoi-trang-nu', '👜', '#ffe4e6', 275000, 450000, 4.6, 3900, 80, 'Hà Nội', 'Túi da PU cao cấp, nhiều ngăn, quai đeo chéo tháo rời.'),
  p('p6', 'Giày cao gót mũi nhọn 7cm', 'thoi-trang-nu', '👠', '#fae8ff', 245000, 390000, 4.5, 2100, 60, 'TP. Hồ Chí Minh', 'Giày cao gót da mềm, đế chống trơn, êm chân cả ngày.'),
  p('p7', 'Điện thoại Galaxy A55 8GB/128GB', 'dien-thoai', '📱', '#e0f2fe', 8490000, 9990000, 4.9, 1500, 40, 'TP. Hồ Chí Minh', 'Màn hình 6.6 inch, camera 50MP, pin 5000mAh, chính hãng bảo hành 12 tháng.'),
  p('p8', 'Tai nghe Bluetooth chống ồn ANC', 'dien-thoai', '🎧', '#ede9fe', 590000, 990000, 4.7, 9800, 300, 'Hà Nội', 'Chống ồn chủ động, pin 30 giờ, kết nối Bluetooth 5.3.'),
  p('p9', 'Sạc dự phòng 20000mAh sạc nhanh 22.5W', 'dien-thoai', '🔋', '#dcfce7', 329000, 500000, 4.8, 15600, 500, 'TP. Hồ Chí Minh', 'Dung lượng 20000mAh, 2 cổng USB + 1 Type-C, sạc nhanh PD.'),
  p('p10', 'Ốp lưng điện thoại trong suốt chống sốc', 'dien-thoai', '📲', '#f1f5f9', 35000, 70000, 4.6, 40200, 2000, 'Hà Nội', 'Ốp dẻo trong suốt, 4 góc chống sốc, không ố vàng.'),
  p('p11', 'Laptop văn phòng 14 inch Core i5 16GB', 'may-tinh', '💻', '#e2e8f0', 14990000, 17990000, 4.8, 720, 25, 'TP. Hồ Chí Minh', 'Chip Core i5 thế hệ mới, RAM 16GB, SSD 512GB, nặng 1.3kg.'),
  p('p12', 'Chuột không dây yên tĩnh', 'may-tinh', '🖱️', '#f5f5f4', 129000, 200000, 4.7, 18700, 800, 'Hà Nội', 'Chuột không dây click êm, pin 12 tháng, DPI 1600.'),
  p('p13', 'Bàn phím cơ RGB switch đỏ', 'may-tinh', '⌨️', '#fee2e2', 690000, 1100000, 4.8, 4300, 120, 'TP. Hồ Chí Minh', 'Bàn phím cơ 87 phím, switch đỏ êm, đèn LED RGB nhiều chế độ.'),
  p('p14', 'Màn hình 24 inch IPS 75Hz', 'may-tinh', '🖥️', '#cffafe', 2390000, 3200000, 4.7, 980, 35, 'Đà Nẵng', 'Tấm nền IPS, Full HD, viền mỏng, bảo vệ mắt.'),
  p('p15', 'Nồi chiên không dầu 5L', 'nha-cua', '🍳', '#ffedd5', 990000, 1590000, 4.8, 7600, 90, 'Hà Nội', 'Dung tích 5L, 8 chế độ nấu cài sẵn, lòng nồi chống dính.'),
  p('p16', 'Bộ chăn ga gối cotton 4 món', 'nha-cua', '🛏️', '#e0f2fe', 450000, 700000, 4.7, 3200, 140, 'TP. Hồ Chí Minh', 'Cotton thoáng mát, không xù lông, đủ size 1m6 - 1m8.'),
  p('p17', 'Đèn bàn LED chống cận', 'nha-cua', '💡', '#fef9c3', 189000, 300000, 4.6, 5100, 260, 'Hà Nội', 'Ánh sáng không nhấp nháy, 3 chế độ màu, cảm ứng chạm.'),
  p('p18', 'Bình giữ nhiệt inox 750ml', 'nha-cua', '🧴', '#d1fae5', 149000, 250000, 4.9, 21000, 700, 'TP. Hồ Chí Minh', 'Giữ nóng 12h, giữ lạnh 24h, inox 304 an toàn.'),
  p('p19', 'Son kem lì mịn môi lâu trôi', 'sac-dep', '💄', '#ffe4e6', 99000, 180000, 4.8, 33000, 900, 'Hà Nội', 'Chất son kem lì nhẹ môi, lâu trôi 8 giờ, nhiều màu hot.'),
  p('p20', 'Kem chống nắng SPF50+ PA++++', 'sac-dep', '🧴', '#fef3c7', 185000, 290000, 4.9, 27500, 600, 'TP. Hồ Chí Minh', 'Chống nắng phổ rộng, kiềm dầu, không bết dính.'),
  p('p21', 'Nước hoa nữ hương hoa cỏ 50ml', 'sac-dep', '🌸', '#fce7f3', 350000, 590000, 4.7, 4100, 110, 'Hà Nội', 'Hương hoa cỏ nhẹ nhàng, lưu hương 6 - 8 giờ.'),
  p('p22', 'Giày chạy bộ nam nữ siêu nhẹ', 'the-thao', '👟', '#dbeafe', 399000, 650000, 4.8, 11200, 230, 'TP. Hồ Chí Minh', 'Đế êm đàn hồi, thoáng khí, trọng lượng chỉ 220g.'),
  p('p23', 'Thảm tập yoga TPE 6mm', 'the-thao', '🧘', '#ede9fe', 169000, 280000, 4.7, 6700, 340, 'Hà Nội', 'Chất liệu TPE chống trơn, dày 6mm, kèm túi đựng.'),
  p('p24', 'Bóng đá size 5 tiêu chuẩn', 'the-thao', '⚽', '#dcfce7', 220000, 350000, 4.6, 2900, 150, 'Đà Nẵng', 'Bóng khâu máy, da PU bền, đúng tiêu chuẩn thi đấu.'),
  p('p25', 'Sách "Đắc Nhân Tâm" bìa mềm', 'sach', '📗', '#ecfccb', 76000, 108000, 4.9, 52000, 1500, 'TP. Hồ Chí Minh', 'Cuốn sách kinh điển về nghệ thuật giao tiếp và ứng xử.'),
  p('p26', 'Sách lập trình JavaScript cơ bản', 'sach', '📘', '#dbeafe', 135000, 180000, 4.8, 3400, 200, 'Hà Nội', 'Học JavaScript từ con số 0, có bài tập thực hành.'),
  p('p27', 'Truyện tranh thiếu nhi (bộ 5 cuốn)', 'sach', '📚', '#fef3c7', 120000, 175000, 4.9, 8800, 300, 'TP. Hồ Chí Minh', 'Bộ truyện tranh màu dành cho bé 4 - 10 tuổi.'),
  p('p28', 'Đồng hồ thông minh đo nhịp tim', 'dong-ho', '⌚', '#e2e8f0', 790000, 1290000, 4.7, 5600, 130, 'Hà Nội', 'Đo nhịp tim, SpO2, theo dõi giấc ngủ, chống nước IP68.'),
  p('p29', 'Đồng hồ nam dây da cổ điển', 'dong-ho', '🕰️', '#f5f5f4', 459000, 750000, 4.6, 1900, 70, 'TP. Hồ Chí Minh', 'Mặt kính sapphire, dây da thật, máy Nhật bền bỉ.'),
  p('p30', 'Bỉm tã dán sơ sinh size S (60 miếng)', 'me-be', '👶', '#e0f2fe', 259000, 330000, 4.9, 14300, 400, 'Hà Nội', 'Mềm mại, thấm hút nhanh, chống hăm cho bé.'),
  p('p31', 'Bình sữa cổ rộng chống sặc 240ml', 'me-be', '🍼', '#fce7f3', 175000, 260000, 4.8, 6900, 250, 'TP. Hồ Chí Minh', 'Nhựa PPSU an toàn, núm ti silicon mềm, chống đầy hơi.'),
  p('p32', 'Gấu bông cho bé 40cm', 'me-be', '🧸', '#ffedd5', 135000, 220000, 4.9, 9300, 180, 'Đà Nẵng', 'Bông gòn cao cấp, vải mềm mịn, an toàn cho bé.'),
]

// Mã giảm giá giả
export const VOUCHERS = {
  DUY10: { code: 'DUY10', label: 'Giảm 10% (tối đa 100.000₫)', type: 'percent', value: 10, max: 100000 },
  GIAM50K: { code: 'GIAM50K', label: 'Giảm 50.000₫ cho đơn từ 300.000₫', type: 'fixed', value: 50000, minOrder: 300000 },
  FREESHIP: { code: 'FREESHIP', label: 'Miễn phí vận chuyển', type: 'freeship' },
}

export const SHIPPING_FEE = 30000
