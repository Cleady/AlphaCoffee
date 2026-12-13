# Ảnh của website

## `products/<handle>.webp`: ảnh túi sản phẩm

Website tự tìm ảnh theo **handle sản phẩm**, chấp nhận các đuôi `.webp`, `.png`, `.jpg` và `.avif`. Sản phẩm chưa có ảnh túi thì dùng ảnh hạt cà phê thay tạm.

Các túi hiện tại được làm từ bộ `assets/beanvista-assets/products`: đã xoá chữ "BeanVista" rồi in lại "Alpha Coffee" kèm tên sản phẩm. Muốn dùng ảnh túi thật thì chép đè file cùng tên; nên là PNG/WebP nền trong suốt, túi đứng thẳng, khoảng 1200×1500 px.

## `scene/`: dàn cảnh (lấy từ `assets/`, đã chuyển sang WebP)

| File | Dùng ở |
| --- | --- |
| `hero-composite.webp` và `home-espresso-curve.svg` | Hero trang chủ (máy rang, bao đay, cành cà phê) |
| `roaster-closeup.webp`, `hopper-front.webp` | "Hạt qua lửa" cảnh 01: hạt rơi nằm giữa hai lớp ảnh phễu |
| `bean-*.webp` | Hạt bay lơ lửng, hạt rơi, ô lọc "Mức rang" |
| `coffee-branch.webp`, `cherry-cluster.webp`, `coffee-leaf.webp` | Trang trí hero, banner Cửa hàng, thẻ sản phẩm |
| `roaster-steam.webp` | Khói bốc lên ở hero |

Kích thước gốc của từng ảnh khai báo trong `src/components/Scene.tsx`. Thay ảnh khác tỷ lệ thì sửa ở đó.

## "Hạt qua lửa": phim tự chạy

Phim tắt tiếng, tự phát khi cuộn tới và tự dừng khi cuộn qua (có nút tạm dừng). Chữ và nhiệt độ chạy theo thời gian video. Thay video:

1. Chép đè 2 file vào `web/public/video/`: `roast-16x9.mp4` (1920×1080) và `roast-9x16.mp4` (1080×1920, cho điện thoại; không có thì điện thoại dùng bản 16:9).
2. Chạy `npm run video` (cần ffmpeg): tạo ảnh poster (khung đầu) và 7 ảnh tĩnh cho chế độ giảm chuyển động.
3. Nếu mốc thời gian của video thật khác bản nháp, chỉnh khoảng thời gian 7 cụm chữ (`CAPS`), đường nhiệt độ (`TEMP`) trong
   `src/components/RoastFilm.tsx` và mốc `STILLS` trong `scripts/prepare-video.mjs`.

Video hiện có là **bản nháp** 9 giây dựng từ ảnh trong `scene/` theo 8 khung K0–K7.
