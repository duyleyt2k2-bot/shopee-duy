// 34 đơn vị hành chính cấp tỉnh của Việt Nam từ 01/07/2025
// (Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh): 6 thành phố + 28 tỉnh.

export const CITIES = ['Hà Nội', 'TP. Hồ Chí Minh', 'Hải Phòng', 'Đà Nẵng', 'Huế', 'Cần Thơ']

export const PROVINCES = [
  'An Giang', 'Bắc Ninh', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Điện Biên', 'Đồng Nai',
  'Đồng Tháp', 'Gia Lai', 'Hà Tĩnh', 'Hưng Yên', 'Khánh Hòa', 'Lai Châu', 'Lâm Đồng',
  'Lạng Sơn', 'Lào Cai', 'Nghệ An', 'Ninh Bình', 'Phú Thọ', 'Quảng Ngãi', 'Quảng Ninh',
  'Quảng Trị', 'Sơn La', 'Tây Ninh', 'Thái Nguyên', 'Thanh Hóa', 'Tuyên Quang', 'Vĩnh Long',
].sort((a, b) => a.localeCompare(b, 'vi')) // xếp theo bảng chữ cái tiếng Việt

export const ALL_LOCATIONS = [...CITIES, ...PROVINCES]
