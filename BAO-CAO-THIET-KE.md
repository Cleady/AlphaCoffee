# Alpha Coffee — Báo cáo phân tích thiết kế & 3 mẫu thử

*Ý tưởng gốc: "FROM CHERRY TO CUP" — cành cà phê → trái chín rơi xuống → qua các công đoạn → vào máy rang → túi → tách.*
*Ngày: 22/11/2026*

---

## 1. Yêu cầu rút ra từ ý tưởng

| Yếu tố | Nghĩa với thiết kế |
|---|---|
| Hành trình 9 bước (Thu hoạch → Bean to Cup) | Cần **một "nhân vật" xuyên suốt** — chính là trái/hạt cà phê — đi qua từng bước. Đây là điểm khác biệt so với các web cà phê thông thường. |
| Hình ảnh cành cây, trái rơi vào máy rang | Cần **chuyển động gắn với cuộn trang (scroll-driven)** hoặc **tương tác (click/kéo)**. |
| Là trang **bán hàng** | Phần kể chuyện không được che khuất phần mua: luôn có nút giỏ hàng, đường tới sản phẩm ngắn, trang tải nhanh. |
| Thông điệp chất lượng, truy xuất nguồn gốc | Typography sang trọng, màu ấm, ảnh/illustration "thật", có số liệu (độ ẩm, sàng, nhiệt độ). |

## 2. Tham khảo từ GitHub (số sao tại 22/11/2026)

| Repo | ⭐ | Học được gì |
|---|---|---|
| [vercel/commerce](https://github.com/vercel/commerce) | 14.3k | Chuẩn mực storefront Next.js: giỏ hàng dạng **drawer trượt bên phải**, trang sản phẩm tối giản, tốc độ cao (Server Components). |
| [medusajs/medusa](https://github.com/medusajs/medusa) + [nextjs-starter-medusa](https://github.com/medusajs/nextjs-starter-medusa) | 37.4k / 2.8k | Backend thương mại mã nguồn mở (sản phẩm, biến thể 250g/500g/1kg, đơn hàng, khuyến mãi, **gói định kỳ**). Tự host được, gắn cổng thanh toán VN (MoMo/VNPay) qua payment provider tuỳ biến. |
| [lambda-curry/medusa2-starter](https://github.com/lambda-curry/medusa2-starter) | 164 | **Storefront chủ đề rang cà phê** (Medusa 2 + Remix) — tham khảo trực tiếp cấu trúc danh mục cà phê, bộ lọc, trang sản phẩm. |
| [saleor/storefront](https://github.com/saleor/storefront) | 1.7k | Bố cục lưới sản phẩm + bộ lọc chips, chuẩn accessibility tốt. |
| [Blazity/enterprise-commerce](https://github.com/Blazity/enterprise-commerce) | 705 | Tối ưu hiệu năng/SEO cho shop lớn (tìm kiếm Algolia, ISR). |
| [adrianhajdin/gsap_macbook_landing](https://github.com/adrianhajdin/gsap_macbook_landing) | 218 | Kiểu **Apple product page**: ghim (pin) khung hình, cuộn để "kể chuyện" sản phẩm. Đây là gốc của Mẫu A. |
| [greensock/GSAP](https://github.com/greensock/GSAP) (ScrollTrigger) | 31k | Thư viện chuẩn cho animation theo cuộn — nay miễn phí hoàn toàn, kể cả plugin. |
| [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) | 17.4k | Cuộn mượt (smooth scroll) — thứ tạo cảm giác "cao cấp" ở các site awwwards. |
| [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | 33.9k | Nếu muốn nâng cấp sang **3D thật** (cành cây/máy rang 3D, hạt có vật lý). |

**Nguyên tắc chung rút ra:**
1. **Kể chuyện ở trang chủ, mua hàng ở mọi nơi** — header cố định có giỏ hàng; nút "Mua" xuất hiện ngay sau phần hành trình.
2. **Animation phục vụ thông điệp**, không phải ngược lại: mỗi bước chỉ 1 chuyển động chính + 1 dòng chữ chính + 1 "fact" có số liệu.
3. **Giỏ hàng dạng drawer** + thanh "còn X đ để miễn phí ship" (tăng giá trị đơn).
4. **Biến thể rõ ràng**: chọn khối lượng / kiểu xay ngay trên thẻ sản phẩm.
5. **Hiệu năng & mobile**: SVG/Canvas thay video nặng; tôn trọng `prefers-reduced-motion`; trên điện thoại xếp dọc (hình trên, chữ dưới).

---

## 3. Ba mẫu thử (đã dựng, chạy được)

Mở `prototypes/index.html` (hoặc chạy server: `python -m http.server 5510 --directory prototypes` rồi vào http://localhost:5510).

### Mẫu A — "Cinematic Journey" (điện ảnh, nền tối) → `prototypes/mau-a-cinematic.html`

- **Ý tưởng:** đúng tinh thần ý tưởng gốc nhất. Một khung hình được **ghim giữa màn hình**, người dùng cuộn → **cùng một nhóm trái cà phê** di chuyển liên tục: treo trên cành → lên khay chọn lọc (trái xanh bị loại) → chìm/nổi trong bồn nước (trái nổi bị loại) → phơi nắng chuyển màu sẫm → **rơi vào phễu máy bóc vỏ, ra hạt nhân xanh** → lên sàng (hạt đen rơi xuống) → **vào trống rang, đổi màu xanh → vàng → nâu, nhiệt độ tăng** → vào túi → tách cà phê bốc khói.
- **Bố cục:** chữ bên trái (số bước lớn, tiêu đề Việt/Anh, mô tả, "fact"), cảnh minh hoạ ở giữa, thanh điều hướng 9 bước bên phải (bấm để nhảy tới bước). Hết hành trình là lưới sản phẩm, "thêm vào giỏ" có hạt cà phê bay vào icon giỏ.
- **Màu/chữ:** nền espresso `#120B07`, vàng đồng `#D4A24C`, đỏ cherry `#C62828`; Playfair Display + Be Vietnam Pro.
- **Ưu:** ấn tượng mạnh nhất, kể đúng câu chuyện, khác biệt hẳn đối thủ. **Nhược:** tốn công làm animation; trang chủ dài; cần làm kỹ phần mobile và chế độ giảm chuyển động.
- **Stack khi build thật:** Next.js + Tailwind + **GSAP ScrollTrigger + Lenis**; minh hoạ SVG (có thể thay bằng illustration do designer vẽ, hoặc Lottie).

### Mẫu B — "Editorial Organic" (tạp chí, nền giấy sáng) → `prototypes/mau-b-editorial.html`

- **Ý tưởng:** cân bằng giữa kể chuyện và bán hàng — phong cách các thương hiệu specialty cao cấp. Hero chia đôi: tiêu đề serif lớn + **khung vòm (arch) có cành cà phê, chạm vào trái thì trái rơi xuống**. Dải chữ chạy 9 công đoạn.
- **Hành trình:** minh hoạ nét (line-art) **dính bên trái**, đổi theo bước đang đọc bên phải; một đường dọc **"rót cà phê" đầy dần** khi cuộn.
- **Cửa hàng mạnh nhất trong 3 mẫu:** bộ lọc chips (Rang vừa/đậm, Arabica/Robusta), sắp xếp theo giá, thẻ sản phẩm có thanh độ rang, nốt hương, **chọn 250g/500g/1kg đổi giá ngay**, **giỏ hàng drawer** có thanh "miễn phí ship", banner **đăng ký giao định kỳ**.
- **Màu/chữ:** giấy `#F6F0E6`, mực nâu `#2B1D14`, đỏ cherry `#A3302A`, xanh lá `#4F6B3A`.
- **Ưu:** dễ đọc, chuyển đổi (conversion) tốt, SEO tốt, nhanh, dễ mở rộng thành shop nhiều sản phẩm. **Nhược:** "wow" ít hơn A; hiệu ứng trái rơi chỉ là điểm nhấn nhỏ.
- **Stack:** Next.js + Tailwind + Framer Motion (hoặc GSAP nhẹ) + Medusa.

### Mẫu C — "Interactive Roastery" (vui nhộn, neo-brutalism) → `prototypes/mau-c-roastery.html`

- **Ý tưởng:** biến ý tưởng thành **trò chơi nhỏ**. Người dùng **chạm từng trái chín** (hoặc "Rung cành") → trái rơi có **vật lý thật** (trọng lực, nảy trên thành phễu) → vào máy rang → chọn mức rang Sáng/Vừa/Đậm → "Rang ngay": trống quay nhanh, nhiệt độ tăng, hạt đổi màu, chữ "FIRST CRACK!" bật lên → **gợi ý sản phẩm phù hợp** + nút thêm vào giỏ. (Nếu lỡ có trái xanh lọt vào, hệ thống nhắc "đó là lý do chúng tôi chọn lọc thủ công".)
- **Phần dưới:** 9 bước dạng thẻ trượt ngang nhiều màu; **trình tự thiết kế túi** (vùng trồng, thanh trượt mức rang đổi màu nhãn túi, kiểu xay, khối lượng → giá cập nhật ngay).
- **Màu/chữ:** kem `#FFF4E6`, cam đất `#D9622B`, vàng `#FFC857`, viền nâu đậm 3px + bóng lệch (neo-brutalism); Be Vietnam Pro đậm.
- **Ưu:** tương tác cao, hợp giới trẻ, dễ viral/TikTok, "chọn mức rang" dẫn thẳng tới mua hàng. **Nhược:** phong cách trẻ trung có thể kém "cao cấp"; câu chuyện 9 bước bị rút gọn ở phần chơi.
- **Stack:** Next.js + Canvas 2D (hoặc **Matter.js** cho vật lý; nâng cấp **React Three Fiber** nếu muốn 3D).

---

## 3b. Bản 2 — ảnh thật + model 3D thật (22/11/2026)

Cả 3 mẫu đã được dựng lại với **ảnh chụp thật** và **3 model 3D thật** (cây, quả, hạt cà phê). Bản minh hoạ SVG cũ được giữ ở `prototypes/v1-minh-hoa/`.

### Model 3D (từ file FBX của Tripo)
| Model | Gốc | Sau tối ưu | File |
|---|---|---|---|
| Cây cà phê (có chùm quả) | 1,93 triệu tam giác, texture 4K, 53 MB | 115.530 tam giác, texture 2K, **1,5 MB** | `prototypes/assets/models/coffee-tree.glb` |
| Quả cà phê | 1,99 triệu tam giác, 62 MB | 49.705 tam giác, **390 KB** | `coffee-cherry.glb` |
| Hạt cà phê (rang) | 1,93 triệu tam giác, 56 MB | 9.640 tam giác, **476 KB** | `coffee-bean.glb` |

- Chuyển đổi bằng Blender 5.3 (giảm lưới + thu texture + nén Draco). Script: `tools/convert_fbx_to_glb.py` — dùng lại được khi có model mới.
- Module dùng chung `prototypes/assets/js/coffee3d.js` (three.js):
  - **Shader rang**: một model hạt duy nhất nhưng hiển thị được mọi trạng thái: nhân xanh → vàng quế → rang vừa → rang đậm (độ bóng tăng dần).
  - **Shader phơi khô**: quả đỏ tươi chuyển dần sang nâu sẫm, mờ.
  - Bỏ kênh "metallic" nhiễu của Tripo để quả/hạt không bị bóng như kim loại.

### Ảnh thật
- Lấy từ **Pexels** (giấy phép Pexels: dùng miễn phí cả thương mại, không bắt buộc ghi nguồn), ưu tiên ảnh chụp tại **Lâm Đồng / Đà Lạt**: thu hái, giỏ quả chín, bể phân loại, nhà phơi, nhân xanh, nhặt hạt lỗi, máy rang, túi kraft, cà phê phin.
- Hiện đang **tải trực tiếp từ máy chủ Pexels** (chưa lưu về dự án). Khi làm bản chính thức: thay bằng ảnh tự chụp của Alpha Coffee, hoặc tải về và tự host (cần đồng ý tải từng file).

### Thay đổi từng mẫu
- **A · Cinematic 3D:** hero là cây cà phê 3D xoay chậm (máy quay nghiêng nhẹ theo chuột). Khi cuộn, nền chuyển lần lượt qua 9 ảnh thật (Ken Burns), còn vật thể 3D đổi theo bước: cây → quả 3D trên tay người hái → quả nổi lên xuống (bể nước) → quả khô dần → quả thu nhỏ, hiện hạt nhân xanh → lưới 40 hạt (2 hạt lỗi rơi ra) → hạt xoay vòng trên nền máy rang thật, đổi màu xanh → nâu → hạt rơi vào túi → hạt rang cạnh ly phin. Sản phẩm dùng ảnh hạt thật.
- **B · Editorial:** hero là ảnh thu hái tại Lâm Đồng trong khung vòm + **quả cà phê 3D kéo xoay được**. Hành trình dùng ảnh thật, có chú thích. **Khối mới "Tìm độ rang"**: hạt 3D đổi màu theo 4 mức (Nhân xanh / Sáng / Vừa / Đậm) kèm nốt hương, bấm "Xem cà phê phù hợp" để lọc cửa hàng. Thẻ sản phẩm, giỏ hàng, banner định kỳ đều dùng ảnh thật.
- **C · 3D Roastery:** cây 3D thật có bóng đổ. Trang đọc texture của cây để **tìm đúng vị trí các chùm quả chín** và đặt 12 quả 3D bấm được ở đó. Bấm quả (hoặc "Rung cây" để cây lắc) → quả bay theo quỹ đạo, va vào phễu, rơi vào máy rang dựng bằng khối 3D viền đen. Hạt 3D trong trống quay đổi màu theo mức rang; nhiệt độ tăng, có lửa, khói, "FIRST CRACK!"; thẻ gợi ý sản phẩm kèm ảnh. 9 bước là thẻ ảnh thật. Trình thiết kế túi có **đống hạt 3D đổi màu** theo thanh trượt.

### Hiệu năng (đo trên bản prototype)
- Tổng dữ liệu 3D **2,4 MB** (giảm ~98% so với ~171 MB file FBX gốc), nạp xong trong ~0,4 s ở máy local.
- Màn hình tải chờ model; canvas tự dừng vẽ khi đã cuộn qua phần hành trình (Mẫu A); mật độ điểm ảnh của canvas giới hạn tối đa 1,75×.
- Khi làm bản chính: chuyển ảnh sang AVIF/WebP nhiều kích thước, nạp model theo kiểu lazy-load và có ảnh tĩnh dự phòng cho máy yếu hoặc chế độ giảm chuyển động.

---

## 4. So sánh nhanh

| Tiêu chí | A · Cinematic | B · Editorial | C · Roastery |
|---|---|---|---|
| Bám sát ý tưởng "trái rơi vào máy rang" | ★★★★★ | ★★★ | ★★★★★ |
| Ấn tượng thị giác / khác biệt | ★★★★★ | ★★★★ | ★★★★ |
| Hiệu quả bán hàng (conversion) | ★★★ | ★★★★★ | ★★★★ |
| Cảm giác cao cấp | ★★★★★ | ★★★★★ | ★★★ |
| Mobile & hiệu năng | ★★★ | ★★★★★ | ★★★★ |
| Công sức xây dựng | Cao | Thấp–Vừa | Vừa–Cao |

## 5. Đề xuất

**Khuyên dùng: Mẫu A cho trang chủ + hệ thống cửa hàng của Mẫu B** (bộ lọc, chọn khối lượng, giỏ drawer, định kỳ).
- Trang chủ dùng hành trình điện ảnh của A — đây là "chữ ký" thương hiệu và đúng nhất với ý tưởng.
- Các trang Cửa hàng / Sản phẩm / Giỏ hàng / Thanh toán theo cấu trúc của B để tối ưu bán hàng.
- Có thể lấy thêm **thanh trượt mức rang + gợi ý sản phẩm** của C làm một khối "Tìm cà phê hợp với bạn".

Các lựa chọn khác cũng hợp lý: chọn **B** nếu ưu tiên ra mắt nhanh, chi phí thấp; chọn **C** nếu khách hàng chính là giới trẻ và kênh bán là mạng xã hội.

## 6. Kiến trúc đề xuất khi build

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS; GSAP ScrollTrigger + Lenis cho hành trình.
- **3D:** React Three Fiber + drei (dùng lại 3 file GLB và shader rang/phơi khô của `coffee3d.js`).
- **Thương mại:** Medusa v2 (sản phẩm, biến thể, tồn kho, khuyến mãi, định kỳ) — hoặc Shopify nếu không muốn tự vận hành backend.
- **Thanh toán VN:** MoMo, VNPay, COD (viết payment provider cho Medusa).
- **Nội dung:** minh hoạ SVG/Lottie do designer vẽ thay cho minh hoạ mẫu; ảnh thật vùng trồng cho trang "Về chúng tôi".
- **Chất lượng:** Lighthouse ≥ 90 trên mobile, hỗ trợ `prefers-reduced-motion`, SEO tiếng Việt (schema Product, Open Graph).

## 7. Bước tiếp theo

1. Anh/chị xem 3 mẫu và **chốt hướng** (A, B, C hoặc kết hợp).
2. Chốt nhận diện: logo, bảng màu, font, tên sản phẩm & giá thật.
3. Tôi dựng khung dự án Next.js + trang chủ theo mẫu đã chọn, sau đó tới cửa hàng → sản phẩm → giỏ hàng → thanh toán.

> Lưu ý: các mẫu là prototype HTML tĩnh để duyệt hướng thiết kế; sản phẩm, giá, số liệu (độ ẩm, sàng, nhiệt độ) đều là dữ liệu minh hoạ.
