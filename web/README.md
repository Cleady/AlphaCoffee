# Alpha Coffee — website (Mẫu C · 3D Roastery)

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · three.js · zustand · Medusa JS SDK.

Cần Medusa backend đang chạy (xem `../README.md`) — cả khi `npm run build`, vì trang được prerender từ dữ liệu Medusa. Cấu hình trong `.env.local` (mẫu: `.env.example`).

## Chạy

```powershell
npm install
npm run dev      # http://localhost:3000
npm run build    # kiểm tra build production
npm run lint
```

## Trang

| Đường dẫn | Nội dung |
|---|---|
| `/` | Xưởng rang 3D (cây cà phê thật, bấm quả → phễu → rang), 9 bước bằng ảnh thật, sản phẩm nổi bật, thiết kế túi (đống hạt 3D đổi màu) |
| `/cua-hang` | Lưới sản phẩm, lọc theo độ rang / giống / cách pha, sắp xếp |
| `/san-pham/[slug]` | Ảnh, chọn khối lượng + cách xay + số lượng, thông tin vùng trồng, hạt 3D ở đúng mức rang, sản phẩm liên quan |
| `/thanh-toan` | Địa chỉ → phương thức giao (giá từ Medusa) → COD / chuyển khoản / **MoMo** / **VNPAY** → **tạo đơn hàng thật trong Medusa** |
| `/thanh-toan/ket-qua` | Khách quay về từ MoMo/VNPAY; backend xác minh với cổng rồi tạo đơn |

## Cấu trúc

```
src/
  app/                    các trang (page.tsx), layout, globals.css (hệ thiết kế neo-brutalism)
  components/             RoasteryLab, BeanCanvas, BagDesigner, ShopGrid, ProductCard, ProductBuy, Checkout, SiteChrome
  data/catalog.ts         kiểu dữ liệu & hằng số (9 bước, mức rang, ngưỡng freeship)
  lib/medusa.ts           Medusa JS SDK
  lib/data/products.ts    lấy sản phẩm/region từ Medusa ("use cache", làm mới ~1 phút)
  lib/cart.ts             giỏ hàng = cart Medusa (trình duyệt chỉ lưu cart_id)
  lib/three/
    coffee3d.ts           nạp model GLB (Draco), shader rang & phơi khô
    roastery-lab.ts       engine xưởng rang 3D (không phụ thuộc React)
    bean-stage.ts         viewer hạt 3D
public/
  models/*.glb            cây, quả, hạt (chuyển từ FBX bằng ../tools/convert_fbx_to_glb.py)
  draco/                  bộ giải nén Draco (tự host, không dùng CDN)
```

three.js chỉ được nạp động khi component 3D chạy trên trình duyệt; canvas tự dừng vẽ khi ra khỏi màn hình.

## Việc còn lại trước khi bán thật

- Ảnh hiện lấy trực tiếp từ Pexels → thay bằng ảnh tự chụp (upload trong Medusa Admin).
- Tên, giá, mô tả sản phẩm là dữ liệu mẫu → sửa trong Medusa Admin.
- Mã VNPAY sandbox/production, khoá MoMo doanh nghiệp, URL IPN công khai; email xác nhận đơn (notification provider).
- Deploy: PostgreSQL được host + Redis cho Medusa; cấu hình CORS/secret production.
- Trang Giới thiệu, Chính sách đổi trả/giao hàng, tra cứu đơn hàng, SEO (schema Product), analytics.
