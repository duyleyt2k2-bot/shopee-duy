// Quy tắc mật khẩu dùng chung cho form đăng ký VÀ hàm register (chặn cả khi ai đó gọi thẳng hàm, bỏ qua form)
export function validatePassword(password) {
  if (password.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự'
  if (/\s/.test(password)) return 'Mật khẩu không được chứa dấu cách'
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) return 'Mật khẩu phải có cả chữ và số'
  return ''
}
