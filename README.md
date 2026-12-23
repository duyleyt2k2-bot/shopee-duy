# Shopee Duy

Web mua bán hàng mô phỏng Shopee, làm bằng **React + Tailwind CSS**. Dữ liệu là dữ liệu giả, lưu trong `localStorage` của trình duyệt (không có backend).

**Bản chạy thật:** https://shopee-duy.vercel.app

## Chức năng

- Đăng ký / đăng nhập (mật khẩu băm SHA-256, phải có chữ và số, không chứa dấu cách)
- Trang chủ: danh mục, sắp xếp, tìm kiếm theo đầu từ (gõ có dấu hoặc không dấu)
- Trang sản phẩm, giỏ hàng, thanh toán, mã giảm giá (`DUY10`, `GIAM50K`, `FREESHIP`, mỗi mã dùng 1 lần / tài khoản)
- Đơn mua: trạng thái tự chạy theo thời gian (Chờ xác nhận → Đang giao → Hoàn thành), số đếm trên từng tab, hủy đơn khi còn chờ xác nhận
- Kênh Người Bán: đăng bán sản phẩm (giá có dấu ngăn cách hàng nghìn, chọn 1 trong 34 tỉnh/thành), xóa sản phẩm
- Chặn: mua vượt tồn kho, tự mua hàng của mình, bấm đặt hàng 2 lần, đổi tài khoản ở tab khác

## Chạy trên máy

```bash
npm install
npm run dev      # mở http://localhost:5173
npm run build    # build ra thư mục dist/
npm run lint     # kiểm tra code bằng oxlint
```

## Cấu trúc thư mục

```
src/
  components/   các khối giao diện dùng lại (Header, ProductCard, QuantityInput, NumberInput...)
  context/      state dùng chung: Auth (đăng nhập), Shop (sản phẩm, đơn hàng), Cart (giỏ hàng), Toast
  data/         dữ liệu giả: sản phẩm, mã giảm giá, 34 tỉnh/thành
  lib/          logic thuần: lưu trữ, định dạng tiền, tính tiền/voucher, kiểm tra tồn kho, tìm kiếm
  pages/        từng trang theo đường dẫn (/, /product/:id, /cart, /checkout, /orders, /seller...)
```

Mọi thao tác với `localStorage` đều đi qua `src/lib/storage.js`, sau này muốn đổi sang backend thật chỉ cần sửa file này.

## Deploy

Deploy lên Vercel. File `vercel.json` chuyển mọi đường dẫn về `index.html` để React Router xử lý (tải lại trang `/cart` không bị lỗi 404).
