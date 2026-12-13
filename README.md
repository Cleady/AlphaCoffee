# Alpha Coffee

| Thư mục | Nội dung |
|---|---|
| `web/` | Storefront Next.js 16 (mẫu C · xưởng rang 3D) — http://localhost:3000 |
| `backend/` | Medusa v2.23 (monorepo turbo; app ở `backend/apps/backend`) — API http://localhost:9000, Admin http://localhost:9000/app |
| `prototypes/` | 3 mẫu thiết kế đã so sánh (HTML tĩnh) |
| `tools/` | Script Blender chuyển FBX → GLB |

## Chạy khi phát triển (3 cửa sổ terminal)

1. **Database** — PostgreSQL 17 nhúng trong dự án (gói npm `embedded-postgres`, không cài vào Windows; dữ liệu ở `backend/apps/backend/.pgdata`):

```powershell
npm --prefix backend/apps/backend run db
```

2. **Medusa backend**:

```powershell
npm --prefix backend/apps/backend run dev
```

3. **Storefront**:

```powershell
npm --prefix web run dev
```

Tài khoản Admin dev: email và mật khẩu nằm trong `backend/apps/backend/.env` (`ADMIN_DEV_EMAIL`, `ADMIN_DEV_PASSWORD`).

## Lần đầu trên máy mới

```powershell
cd backend; npm install; cd apps/backend
# tạo .env từ .env.template (sinh JWT_SECRET, COOKIE_SECRET, AUTH_MFA_ENCRYPTION_KEY, mật khẩu trong DATABASE_URL)
npm run db                      # để chạy ở một cửa sổ riêng
npx medusa db:migrate           # tạo bảng + seed dữ liệu Alpha Coffee (src/migration-scripts/initial-data-seed.ts)
npx medusa user -e <email> -p <mat-khau>
npx medusa exec ./src/scripts/publishable-key.ts   # dán key vào web/.env.local
```

## Dữ liệu đã seed

- Cửa hàng **Alpha Coffee**, tiền **VND** (giá đã gồm VAT), vùng **Việt Nam**, kho **Xưởng rang Alpha - Đà Lạt**.
- Giao hàng: **Giao tiêu chuẩn** 30.000đ, **miễn phí khi tiền hàng ≥ 300.000đ** (rule `item_total` của Medusa); **Giao nhanh 24h** 45.000đ.
- Thanh toán: **COD / chuyển khoản** (provider thủ công `pp_system_default`), **MoMo** (`pp_momo_momo`), **VNPAY** (`pp_vnpay_vnpay`). Xem mục bên dưới.
- 6 sản phẩm cà phê (Khối lượng × Cách xay) + **Túi tự thiết kế** (Vùng trồng × Khối lượng × Cách xay = 48 biến thể; mức rang lưu ở metadata dòng hàng). Tồn kho 500/biến thể.

Sửa sản phẩm/giá/ảnh trong Medusa Admin → storefront tự cập nhật sau khoảng 1 phút.

## Thanh toán MoMo / VNPAY

Code: `backend/apps/backend/src/modules/momo`, `src/modules/vnpay` (payment provider của Medusa), IPN VNPAY ở `src/api/hooks/vnpay/ipn`, trang kết quả `web/src/app/thanh-toan/ket-qua`.

Luồng: khách chọn MoMo/VNPAY → backend tạo giao dịch (mã = ID payment session) → chuyển khách sang cổng → khách quay về `/thanh-toan/ket-qua` → storefront gọi hoàn tất giỏ → **backend tự tra cứu trạng thái thật tại cổng** (MoMo `/query`, VNPAY `querydr`) rồi mới tạo đơn. Tham số trên URL trả về không được tin. Nếu khách đóng trình duyệt, IPN của cổng vẫn tạo đơn (cần URL công khai).

| | MoMo | VNPAY |
|---|---|---|
| Biến môi trường (`backend/apps/backend/.env`) | `MOMO_PARTNER_CODE`, `MOMO_ACCESS_KEY`, `MOMO_SECRET_KEY`, `MOMO_ENDPOINT` | `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_PAYMENT_URL`, `VNPAY_API_URL`, `VNPAY_SERVER_IP` |
| Sandbox | Đang dùng bộ test công khai trong mã mẫu chính thức của MoMo. Thanh toán thử cần ứng dụng MoMo bản test (UAT) để quét QR | Đăng ký miễn phí: https://pay.vnpaytest.vn/dev-registration (mã gửi qua email), điền 2 biến rồi khởi động lại backend |
| IPN | `POST <backend>/hooks/payment/momo_momo` (tự gửi kèm khi tạo giao dịch) | `GET <backend>/hooks/vnpay/ipn` — khai báo với VNPAY |
| Hoàn tiền | Từ Medusa Admin (API `/refund`) | Từ Medusa Admin (API `refund`) |

Cổng nào chưa có khoá sẽ hiện "Sắp có" ở trang thanh toán (`GET /store/payment-gateways`).
IPN cần URL **công khai HTTPS**: khi chạy local, cổng không gọi vào được — đơn vẫn được tạo khi khách quay về trang kết quả.

Test: `cd backend/apps/backend` rồi chạy (bash) `TEST_TYPE=unit NODE_OPTIONS=--experimental-vm-modules npx jest src/modules/__tests__`.

## Email xác nhận đơn hàng

Khi có đơn mới (sự kiện `order.placed`), subscriber `src/subscribers/order-placed.ts` chạy workflow `send-order-confirmation` → Notification Module → provider SMTP (`src/modules/smtp-notification`). Mẫu email: `src/lib/email/order-confirmation.ts` (HTML + text, tiếng Việt, phong cách mẫu C). Mỗi đơn chỉ gửi một lần (idempotency key theo mã đơn).

- **Dev (chưa có SMTP):** email được lưu vào `backend/apps/backend/.emails/*.html` (+ `.txt`) để mở xem.
- **Gửi thật:** đặt `SMTP_URL` và `EMAIL_FROM` trong `backend/apps/backend/.env` rồi khởi động lại backend. Dùng được với Gmail (app password), Brevo, Resend, Zoho, Amazon SES… Nên xác thực tên miền gửi (SPF/DKIM) để không vào thư rác.
- Tuỳ chọn: `STORE_SUPPORT_PHONE`, `STORE_SUPPORT_EMAIL`, `STORE_BANK_INFO` (in thông tin chuyển khoản khi khách chọn chuyển khoản).
