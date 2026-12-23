-- =====================================================================
--  Shopee Duy - database trên Supabase (PostgreSQL)
--  Cách chạy: Supabase -> SQL Editor -> New query -> dán TOÀN BỘ file này -> Run
--  Chạy lại file này sẽ XÓA SẠCH dữ liệu cũ (sản phẩm, đơn hàng, giỏ hàng) rồi tạo lại từ đầu.
-- =====================================================================

drop table if exists public.cart_items, public.orders, public.products, public.vouchers cascade;
drop function if exists public.fmt_vnd(bigint);
drop function if exists public.add_to_cart(text, integer);
drop function if exists public.place_order(jsonb, jsonb, text, text, boolean);
drop function if exists public.cancel_order(text);

-- Định dạng số kiểu Việt Nam: 1250000 -> '1.250.000' (dùng trong câu báo lỗi)
create function public.fmt_vnd(n bigint) returns text
language sql immutable as $$ select replace(to_char(n, 'FM999,999,999,999,999'), ',', '.') $$;

-- ---------------------------------------------------------------------
-- 1. BẢNG
-- ---------------------------------------------------------------------

-- Sản phẩm: cả hàng mẫu (seller_id = null) lẫn hàng người dùng đăng bán
create table public.products (
  id             text primary key default ('sp_' || substr(md5(random()::text || clock_timestamp()::text), 1, 12)),
  seller_id      uuid references auth.users (id) on delete cascade default auth.uid(),
  name           text not null check (char_length(btrim(name)) between 5 and 120),
  category       text not null check (category in ('thoi-trang-nam', 'thoi-trang-nu', 'dien-thoai', 'may-tinh', 'nha-cua',
                                                    'sac-dep', 'the-thao', 'sach', 'dong-ho', 'me-be')),
  emoji          text not null default '📦',
  color          text not null default '#fee2e2' check (color ~ '^#[0-9a-fA-F]{6}$'),
  price          bigint not null check (price between 1000 and 1000000000),
  original_price bigint not null check (original_price >= price and original_price <= 1000000000),
  rating         numeric(2, 1) not null default 5,
  sold           integer not null default 0 check (sold >= 0),
  stock          integer not null check (stock between 0 and 100000),
  location       text not null check (location in (
                   'Hà Nội', 'TP. Hồ Chí Minh', 'Hải Phòng', 'Đà Nẵng', 'Huế', 'Cần Thơ',
                   'An Giang', 'Bắc Ninh', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Điện Biên', 'Đồng Nai',
                   'Đồng Tháp', 'Gia Lai', 'Hà Tĩnh', 'Hưng Yên', 'Khánh Hòa', 'Lai Châu', 'Lâm Đồng',
                   'Lạng Sơn', 'Lào Cai', 'Nghệ An', 'Ninh Bình', 'Phú Thọ', 'Quảng Ngãi', 'Quảng Ninh',
                   'Quảng Trị', 'Sơn La', 'Tây Ninh', 'Thái Nguyên', 'Thanh Hóa', 'Tuyên Quang', 'Vĩnh Long')),
  description    text not null default 'Chưa có mô tả.' check (char_length(description) <= 1000),
  created_at     timestamptz not null default now()
);

-- Mã giảm giá (server dùng bảng này để tính tiền thật, không tin số tiền trình duyệt gửi lên)
create table public.vouchers (
  code         text primary key,
  label        text not null,
  type         text not null check (type in ('percent', 'fixed', 'freeship')),
  value        integer not null default 0,
  max_discount integer,
  min_order    integer not null default 0
);

-- Đơn hàng: items là bản chụp tên/giá lúc mua (sản phẩm đổi giá / bị xóa thì đơn cũ vẫn đúng)
create table public.orders (
  id           text primary key,
  user_id      uuid not null references auth.users (id) on delete cascade,
  items        jsonb not null,
  address      jsonb not null,
  payment      text not null check (payment in ('cod', 'bank', 'wallet')),
  voucher_code text references public.vouchers (code),
  subtotal     bigint not null,
  shipping     bigint not null,
  discount     bigint not null,
  total        bigint not null,
  cancelled    boolean not null default false,
  created_at   timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id, created_at desc);

-- Giỏ hàng: mỗi dòng = 1 sản phẩm trong giỏ của 1 người
create table public.cart_items (
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  product_id text not null references public.products (id) on delete cascade,
  quantity   integer not null check (quantity between 1 and 999999),
  added_at   timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------------------------------------------------------------------
-- 2. PHÂN QUYỀN (Row Level Security)
--    Publishable key nằm công khai trong code web, nên MỌI giới hạn phải đặt ở đây.
-- ---------------------------------------------------------------------
alter table public.products   enable row level security;
alter table public.vouchers   enable row level security;
alter table public.orders     enable row level security;
alter table public.cart_items enable row level security;

-- Thu hết quyền mặc định, rồi chỉ cấp đúng những gì cần
revoke all on public.products, public.vouchers, public.orders, public.cart_items from anon, authenticated;

-- Sản phẩm, mã giảm giá: ai cũng xem được (kể cả chưa đăng nhập)
grant select on public.products, public.vouchers to anon, authenticated;
create policy "xem san pham" on public.products for select using (true);
create policy "xem voucher"  on public.vouchers for select using (true);

-- Đăng bán: chỉ được điền các cột này. id, seller_id, sold, rating, created_at do database tự đặt
grant insert (name, category, emoji, color, price, original_price, stock, location, description) on public.products to authenticated;
create policy "dang ban hang cua minh" on public.products for insert to authenticated with check (seller_id = auth.uid());

-- Xóa: chỉ xóa được hàng của chính mình (hàng mẫu seller_id = null thì không ai xóa được)
grant delete on public.products to authenticated;
create policy "xoa hang cua minh" on public.products for delete to authenticated using (seller_id = auth.uid());

-- Đơn hàng: chỉ xem được đơn của mình. Tạo / hủy đơn phải đi qua hàm place_order / cancel_order bên dưới
grant select on public.orders to authenticated;
create policy "xem don cua minh" on public.orders for select to authenticated using (user_id = auth.uid());

-- Giỏ hàng: xem, đổi số lượng, xóa trong giỏ của mình. Thêm vào giỏ phải qua hàm add_to_cart
grant select, delete on public.cart_items to authenticated;
grant update (quantity) on public.cart_items to authenticated;
create policy "xem gio cua minh" on public.cart_items for select to authenticated using (user_id = auth.uid());
create policy "sua gio cua minh" on public.cart_items for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "xoa gio cua minh" on public.cart_items for delete to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- 3. HÀM CHẠY TRÊN SERVER
--    "security definer" = chạy với quyền của database, nên làm được việc mà người dùng không tự làm được
--    (trừ kho, tạo đơn). Bù lại, hàm phải tự kiểm tra MỌI điều kiện.
-- ---------------------------------------------------------------------

-- Thêm vào giỏ: kiểm tra tự mua, hết hàng, vượt tồn kho (cộng cả số đã có trong giỏ)
create function public.add_to_cart(p_product_id text, p_quantity integer)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_product products;
  v_in_cart integer;
begin
  if v_uid is null then raise exception 'Vui lòng đăng nhập để mua hàng'; end if;
  select * into v_product from products where id = p_product_id;
  if not found then raise exception 'Sản phẩm không tồn tại'; end if;
  if v_product.seller_id = v_uid then raise exception 'Bạn không thể mua sản phẩm của chính mình'; end if;
  if p_quantity is null or p_quantity < 1 then raise exception 'Số lượng không hợp lệ'; end if;
  if v_product.stock <= 0 then raise exception '"%" đã hết hàng', v_product.name; end if;

  select quantity into v_in_cart from cart_items where user_id = v_uid and product_id = p_product_id;
  v_in_cart := coalesce(v_in_cart, 0);
  if v_in_cart + p_quantity > v_product.stock then
    if v_in_cart > 0 then
      raise exception 'Bạn đã có % sản phẩm này trong giỏ. Không thể thêm % nữa vì kho chỉ còn %',
        fmt_vnd(v_in_cart), fmt_vnd(p_quantity), fmt_vnd(v_product.stock);
    end if;
    raise exception 'Không đủ hàng tồn kho: "%" chỉ còn % sản phẩm', v_product.name, fmt_vnd(v_product.stock);
  end if;

  insert into cart_items (user_id, product_id, quantity) values (v_uid, p_product_id, p_quantity)
  on conflict (user_id, product_id) do update set quantity = cart_items.quantity + excluded.quantity;
end $$;

-- Đặt hàng: kiểm tra lại tất cả, trừ kho, tạo đơn - trong MỘT giao dịch (lỗi ở đâu thì hủy hết, không trừ kho nửa chừng)
-- p_items: [{ "productId": "p3", "quantity": 2 }, ...]
create function public.place_order(p_items jsonb, p_address jsonb, p_payment text, p_voucher_code text default null, p_from_cart boolean default false)
returns public.orders language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_line record;
  v_product products;
  v_voucher vouchers;
  v_items jsonb := '[]'::jsonb;
  v_subtotal bigint := 0;
  v_shipping bigint;
  v_discount bigint := 0;
  v_phone text;
  v_order orders;
begin
  if v_uid is null then raise exception 'Vui lòng đăng nhập để mua hàng'; end if;
  -- Mỗi người chỉ đặt 1 đơn tại 1 thời điểm (chặn bấm 2 lần / 2 tab cùng dùng 1 mã giảm giá)
  perform pg_advisory_xact_lock(hashtext(v_uid::text));

  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Chưa chọn sản phẩm nào';
  end if;

  -- Địa chỉ
  v_phone := regexp_replace(coalesce(p_address ->> 'phone', ''), '[[:space:].]', '', 'g');
  if char_length(btrim(coalesce(p_address ->> 'fullName', ''))) < 2 then raise exception 'Nhập họ tên người nhận'; end if;
  if v_phone !~ '^0[35789][0-9]{8}$' then raise exception 'Số điện thoại không hợp lệ (10 số, đầu 03, 05, 07, 08, 09)'; end if;
  if char_length(btrim(coalesce(p_address ->> 'street', ''))) < 5 then raise exception 'Nhập địa chỉ nhận hàng'; end if;
  if p_payment is null or p_payment not in ('cod', 'bank', 'wallet') then raise exception 'Phương thức thanh toán không hợp lệ'; end if;

  -- Từng sản phẩm (gộp dòng trùng). "for update" khóa dòng sản phẩm: 2 người tranh món cuối thì người sau phải chờ,
  -- và khi tới lượt sẽ thấy tồn kho đã bị trừ.
  for v_line in
    select x."productId" as product_id, sum(x.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as x ("productId" text, quantity integer)
    group by x."productId" order by x."productId"
  loop
    select * into v_product from products where id = v_line.product_id for update;
    if not found then raise exception 'Có sản phẩm không còn tồn tại'; end if;
    if v_product.seller_id = v_uid then raise exception 'Bạn không thể mua sản phẩm của chính mình'; end if;
    if v_line.quantity is null or v_line.quantity < 1 then raise exception 'Số lượng không hợp lệ'; end if;
    if v_product.stock <= 0 then raise exception '"%" đã hết hàng', v_product.name; end if;
    if v_line.quantity > v_product.stock then
      raise exception 'Không đủ hàng tồn kho: "%" chỉ còn % sản phẩm', v_product.name, fmt_vnd(v_product.stock);
    end if;

    update products set stock = stock - v_line.quantity, sold = sold + v_line.quantity where id = v_product.id;
    v_subtotal := v_subtotal + v_product.price * v_line.quantity;
    v_items := v_items || jsonb_build_object('productId', v_product.id, 'name', v_product.name, 'emoji', v_product.emoji,
                                             'color', v_product.color, 'price', v_product.price, 'quantity', v_line.quantity);
  end loop;

  -- Mã giảm giá
  if nullif(btrim(coalesce(p_voucher_code, '')), '') is not null then
    select * into v_voucher from vouchers where code = upper(btrim(p_voucher_code));
    if not found then raise exception 'Mã giảm giá không hợp lệ'; end if;
    if exists (select 1 from orders where user_id = v_uid and voucher_code = v_voucher.code and not cancelled) then
      raise exception 'Bạn đã dùng mã này cho một đơn hàng trước đó';
    end if;
    if v_voucher.type = 'fixed' and v_subtotal < v_voucher.min_order then
      raise exception 'Đơn tối thiểu %₫ để dùng mã này', fmt_vnd(v_voucher.min_order);
    end if;
    if v_voucher.type = 'freeship' and v_subtotal >= 500000 then
      raise exception 'Đơn này đã được miễn phí vận chuyển, mã không có tác dụng';
    end if;
  end if;

  -- Tính tiền (giống hệt src/lib/pricing.js)
  v_shipping := case when v_subtotal >= 500000 then 0 else 30000 end;
  if v_voucher.type = 'percent' then v_discount := least(round(v_subtotal * v_voucher.value / 100.0), v_voucher.max_discount);
  elsif v_voucher.type = 'fixed' then v_discount := v_voucher.value;
  elsif v_voucher.type = 'freeship' then v_shipping := 0;
  end if;

  insert into orders (id, user_id, items, address, payment, voucher_code, subtotal, shipping, discount, total)
  values (
    'DH' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 13)),
    v_uid, v_items,
    jsonb_build_object('fullName', btrim(p_address ->> 'fullName'), 'phone', v_phone, 'street', btrim(p_address ->> 'street')),
    p_payment, v_voucher.code, v_subtotal, v_shipping, v_discount, greatest(0, v_subtotal + v_shipping - v_discount)
  )
  returning * into v_order;

  if p_from_cart then
    delete from cart_items where user_id = v_uid and product_id in (select x ->> 'productId' from jsonb_array_elements(v_items) x);
  end if;
  return v_order;
end $$;

-- Hủy đơn: chỉ khi còn "Chờ xác nhận" (dưới 1 phút), hoàn lại tồn kho. Mã giảm giá tự được dùng lại.
create function public.cancel_order(p_order_id text)
returns public.orders language plpgsql security definer set search_path = public as $$
declare
  v_order orders;
begin
  select * into v_order from orders where id = p_order_id and user_id = auth.uid() for update;
  if not found then raise exception 'Không tìm thấy đơn hàng'; end if;
  if v_order.cancelled or v_order.created_at < now() - interval '1 minute' then
    raise exception 'Đơn đã được xác nhận, không thể hủy';
  end if;

  update orders set cancelled = true where id = p_order_id returning * into v_order;
  update products p
     set stock = p.stock + (x ->> 'quantity')::integer,
         sold  = greatest(0, p.sold - (x ->> 'quantity')::integer)
    from jsonb_array_elements(v_order.items) x
   where p.id = x ->> 'productId';
  return v_order;
end $$;

revoke execute on function public.fmt_vnd(bigint) from public, anon, authenticated;
revoke execute on function public.add_to_cart(text, integer) from public, anon;
revoke execute on function public.place_order(jsonb, jsonb, text, text, boolean) from public, anon;
revoke execute on function public.cancel_order(text) from public, anon;
grant execute on function public.add_to_cart(text, integer) to authenticated;
grant execute on function public.place_order(jsonb, jsonb, text, text, boolean) to authenticated;
grant execute on function public.cancel_order(text) to authenticated;

-- ---------------------------------------------------------------------
-- 4. REALTIME: có người mua / đăng bán / đổi giỏ ở máy khác -> web tự cập nhật
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['products', 'orders', 'cart_items'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 5. DỮ LIỆU MẪU
-- ---------------------------------------------------------------------
insert into public.vouchers (code, label, type, value, max_discount, min_order) values
  ('DUY10',    'Giảm 10% (tối đa 100.000₫)',      'percent',  10,    100000, 0),
  ('GIAM50K',  'Giảm 50.000₫ cho đơn từ 300.000₫', 'fixed',    50000, null,   300000),
  ('FREESHIP', 'Miễn phí vận chuyển',              'freeship', 0,     null,   0);

insert into public.products (id, name, category, emoji, color, price, original_price, rating, sold, stock, location, description, created_at)
values
  ('p1', 'Áo sơ mi nam dài tay vải lụa chống nhăn', 'thoi-trang-nam', '👔', '#dbeafe', 159000, 250000, 4.8, 12500, 320, 'TP. Hồ Chí Minh', 'Áo sơ mi nam chất lụa mềm mát, chống nhăn, phù hợp đi làm và đi chơi. Size M - XXL.', '2025-01-01 00:00:59+07'),
  ('p2', 'Quần jean nam ống đứng co giãn', 'thoi-trang-nam', '👖', '#e0e7ff', 219000, 350000, 4.7, 8300, 210, 'Hà Nội', 'Quần jean co giãn 4 chiều, form đứng trẻ trung, không phai màu.', '2025-01-01 00:00:58+07'),
  ('p3', 'Áo thun nam cổ tròn cotton 100%', 'thoi-trang-nam', '👕', '#fef3c7', 89000, 150000, 4.9, 25100, 999, 'TP. Hồ Chí Minh', 'Áo thun basic cotton 100%, thấm hút mồ hôi, nhiều màu.', '2025-01-01 00:00:57+07'),
  ('p4', 'Đầm maxi đi biển họa tiết hoa', 'thoi-trang-nu', '👗', '#fce7f3', 199000, 320000, 4.8, 6400, 150, 'Đà Nẵng', 'Đầm maxi voan nhẹ, họa tiết hoa nhí, cực hợp đi biển.', '2025-01-01 00:00:56+07'),
  ('p5', 'Túi xách nữ da PU thời trang', 'thoi-trang-nu', '👜', '#ffe4e6', 275000, 450000, 4.6, 3900, 80, 'Hà Nội', 'Túi da PU cao cấp, nhiều ngăn, quai đeo chéo tháo rời.', '2025-01-01 00:00:55+07'),
  ('p6', 'Giày cao gót mũi nhọn 7cm', 'thoi-trang-nu', '👠', '#fae8ff', 245000, 390000, 4.5, 2100, 60, 'TP. Hồ Chí Minh', 'Giày cao gót da mềm, đế chống trơn, êm chân cả ngày.', '2025-01-01 00:00:54+07'),
  ('p7', 'Điện thoại Galaxy A55 8GB/128GB', 'dien-thoai', '📱', '#e0f2fe', 8490000, 9990000, 4.9, 1500, 40, 'TP. Hồ Chí Minh', 'Màn hình 6.6 inch, camera 50MP, pin 5000mAh, chính hãng bảo hành 12 tháng.', '2025-01-01 00:00:53+07'),
  ('p8', 'Tai nghe Bluetooth chống ồn ANC', 'dien-thoai', '🎧', '#ede9fe', 590000, 990000, 4.7, 9800, 300, 'Hà Nội', 'Chống ồn chủ động, pin 30 giờ, kết nối Bluetooth 5.3.', '2025-01-01 00:00:52+07'),
  ('p9', 'Sạc dự phòng 20000mAh sạc nhanh 22.5W', 'dien-thoai', '🔋', '#dcfce7', 329000, 500000, 4.8, 15600, 500, 'TP. Hồ Chí Minh', 'Dung lượng 20000mAh, 2 cổng USB + 1 Type-C, sạc nhanh PD.', '2025-01-01 00:00:51+07'),
  ('p10', 'Ốp lưng điện thoại trong suốt chống sốc', 'dien-thoai', '📲', '#f1f5f9', 35000, 70000, 4.6, 40200, 2000, 'Hà Nội', 'Ốp dẻo trong suốt, 4 góc chống sốc, không ố vàng.', '2025-01-01 00:00:50+07'),
  ('p11', 'Laptop văn phòng 14 inch Core i5 16GB', 'may-tinh', '💻', '#e2e8f0', 14990000, 17990000, 4.8, 720, 25, 'TP. Hồ Chí Minh', 'Chip Core i5 thế hệ mới, RAM 16GB, SSD 512GB, nặng 1.3kg.', '2025-01-01 00:00:49+07'),
  ('p12', 'Chuột không dây yên tĩnh', 'may-tinh', '🖱️', '#f5f5f4', 129000, 200000, 4.7, 18700, 800, 'Hà Nội', 'Chuột không dây click êm, pin 12 tháng, DPI 1600.', '2025-01-01 00:00:48+07'),
  ('p13', 'Bàn phím cơ RGB switch đỏ', 'may-tinh', '⌨️', '#fee2e2', 690000, 1100000, 4.8, 4300, 120, 'TP. Hồ Chí Minh', 'Bàn phím cơ 87 phím, switch đỏ êm, đèn LED RGB nhiều chế độ.', '2025-01-01 00:00:47+07'),
  ('p14', 'Màn hình 24 inch IPS 75Hz', 'may-tinh', '🖥️', '#cffafe', 2390000, 3200000, 4.7, 980, 35, 'Đà Nẵng', 'Tấm nền IPS, Full HD, viền mỏng, bảo vệ mắt.', '2025-01-01 00:00:46+07'),
  ('p15', 'Nồi chiên không dầu 5L', 'nha-cua', '🍳', '#ffedd5', 990000, 1590000, 4.8, 7600, 90, 'Hà Nội', 'Dung tích 5L, 8 chế độ nấu cài sẵn, lòng nồi chống dính.', '2025-01-01 00:00:45+07'),
  ('p16', 'Bộ chăn ga gối cotton 4 món', 'nha-cua', '🛏️', '#e0f2fe', 450000, 700000, 4.7, 3200, 140, 'TP. Hồ Chí Minh', 'Cotton thoáng mát, không xù lông, đủ size 1m6 - 1m8.', '2025-01-01 00:00:44+07'),
  ('p17', 'Đèn bàn LED chống cận', 'nha-cua', '💡', '#fef9c3', 189000, 300000, 4.6, 5100, 260, 'Hà Nội', 'Ánh sáng không nhấp nháy, 3 chế độ màu, cảm ứng chạm.', '2025-01-01 00:00:43+07'),
  ('p18', 'Bình giữ nhiệt inox 750ml', 'nha-cua', '🧴', '#d1fae5', 149000, 250000, 4.9, 21000, 700, 'TP. Hồ Chí Minh', 'Giữ nóng 12h, giữ lạnh 24h, inox 304 an toàn.', '2025-01-01 00:00:42+07'),
  ('p19', 'Son kem lì mịn môi lâu trôi', 'sac-dep', '💄', '#ffe4e6', 99000, 180000, 4.8, 33000, 900, 'Hà Nội', 'Chất son kem lì nhẹ môi, lâu trôi 8 giờ, nhiều màu hot.', '2025-01-01 00:00:41+07'),
  ('p20', 'Kem chống nắng SPF50+ PA++++', 'sac-dep', '🧴', '#fef3c7', 185000, 290000, 4.9, 27500, 600, 'TP. Hồ Chí Minh', 'Chống nắng phổ rộng, kiềm dầu, không bết dính.', '2025-01-01 00:00:40+07'),
  ('p21', 'Nước hoa nữ hương hoa cỏ 50ml', 'sac-dep', '🌸', '#fce7f3', 350000, 590000, 4.7, 4100, 110, 'Hà Nội', 'Hương hoa cỏ nhẹ nhàng, lưu hương 6 - 8 giờ.', '2025-01-01 00:00:39+07'),
  ('p22', 'Giày chạy bộ nam nữ siêu nhẹ', 'the-thao', '👟', '#dbeafe', 399000, 650000, 4.8, 11200, 230, 'TP. Hồ Chí Minh', 'Đế êm đàn hồi, thoáng khí, trọng lượng chỉ 220g.', '2025-01-01 00:00:38+07'),
  ('p23', 'Thảm tập yoga TPE 6mm', 'the-thao', '🧘', '#ede9fe', 169000, 280000, 4.7, 6700, 340, 'Hà Nội', 'Chất liệu TPE chống trơn, dày 6mm, kèm túi đựng.', '2025-01-01 00:00:37+07'),
  ('p24', 'Bóng đá size 5 tiêu chuẩn', 'the-thao', '⚽', '#dcfce7', 220000, 350000, 4.6, 2900, 150, 'Đà Nẵng', 'Bóng khâu máy, da PU bền, đúng tiêu chuẩn thi đấu.', '2025-01-01 00:00:36+07'),
  ('p25', 'Sách "Đắc Nhân Tâm" bìa mềm', 'sach', '📗', '#ecfccb', 76000, 108000, 4.9, 52000, 1500, 'TP. Hồ Chí Minh', 'Cuốn sách kinh điển về nghệ thuật giao tiếp và ứng xử.', '2025-01-01 00:00:35+07'),
  ('p26', 'Sách lập trình JavaScript cơ bản', 'sach', '📘', '#dbeafe', 135000, 180000, 4.8, 3400, 200, 'Hà Nội', 'Học JavaScript từ con số 0, có bài tập thực hành.', '2025-01-01 00:00:34+07'),
  ('p27', 'Truyện tranh thiếu nhi (bộ 5 cuốn)', 'sach', '📚', '#fef3c7', 120000, 175000, 4.9, 8800, 300, 'TP. Hồ Chí Minh', 'Bộ truyện tranh màu dành cho bé 4 - 10 tuổi.', '2025-01-01 00:00:33+07'),
  ('p28', 'Đồng hồ thông minh đo nhịp tim', 'dong-ho', '⌚', '#e2e8f0', 790000, 1290000, 4.7, 5600, 130, 'Hà Nội', 'Đo nhịp tim, SpO2, theo dõi giấc ngủ, chống nước IP68.', '2025-01-01 00:00:32+07'),
  ('p29', 'Đồng hồ nam dây da cổ điển', 'dong-ho', '🕰️', '#f5f5f4', 459000, 750000, 4.6, 1900, 70, 'TP. Hồ Chí Minh', 'Mặt kính sapphire, dây da thật, máy Nhật bền bỉ.', '2025-01-01 00:00:31+07'),
  ('p30', 'Bỉm tã dán sơ sinh size S (60 miếng)', 'me-be', '👶', '#e0f2fe', 259000, 330000, 4.9, 14300, 400, 'Hà Nội', 'Mềm mại, thấm hút nhanh, chống hăm cho bé.', '2025-01-01 00:00:30+07'),
  ('p31', 'Bình sữa cổ rộng chống sặc 240ml', 'me-be', '🍼', '#fce7f3', 175000, 260000, 4.8, 6900, 250, 'TP. Hồ Chí Minh', 'Nhựa PPSU an toàn, núm ti silicon mềm, chống đầy hơi.', '2025-01-01 00:00:29+07'),
  ('p32', 'Gấu bông cho bé 40cm', 'me-be', '🧸', '#ffedd5', 135000, 220000, 4.9, 9300, 180, 'Đà Nẵng', 'Bông gòn cao cấp, vải mềm mịn, an toàn cho bé.', '2025-01-01 00:00:28+07')
;

-- Hàng mẫu là của hệ thống, không thuộc ai
update public.products set seller_id = null where id ~ '^p[0-9]+$';
