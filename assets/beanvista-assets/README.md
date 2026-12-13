# BeanVista · Bộ asset giao diện

Bộ hình rời cho trang chủ, màn hình cuộn xuống máy rang và danh mục Shop. Ảnh được tái dựng từ thiết kế tham chiếu để có đầy đủ các phần bị che trong ảnh mẫu. Logo và icon là vector dựng lại. Các asset dùng trong suốt thật, bao gồm cả phần rỗng giữa các nhánh lá. Hai mảng nền SVG chỉ tô phần cong màu espresso.

## Dùng trong Claude Code

Giải nén nguyên thư mục, mở `index.html` để xem từng asset. Chép các thư mục ảnh vào thư mục public/assets/beanvista của dự án. `manifest.json` liệt kê đường dẫn tương đối, nhãn và kích thước gốc. Để nguyên tỷ lệ ảnh khi thu phóng.

## Hiệu ứng hạt rơi

Đặt một khung có position: relative và aspect-ratio: 3 / 2. Hai ảnh máy cận cảnh và mép phễu cùng có canvas 1536 × 1024, vì thế phải đặt tại cùng tọa độ, cùng kích thước và cùng object-fit. Xếp các lớp theo thứ tự dưới lên trên:

1. roaster/roaster-closeup.png — máy và lòng phễu.
2. Các hạt trong beans/ — animate translate/rotate theo tiến độ cuộn. Hướng điểm rơi về 47% chiều ngang của khung. Tại tâm phễu, mép trước ở khoảng 44% chiều cao khung. Đặt điểm kết thúc ở 51% để hạt nằm hoàn toàn sau thành đồng trước khi lặp lại.
3. roaster/hopper-front.png — lớp che đồng bộ với ảnh cận cảnh. Đặt pointer-events: none và alt="" vì chỉ dùng để che khuất.

Ví dụ CSS cho hai tấm máy: `.roaster-layer { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; }`. Đặt hạt và hai tấm trong cùng một khung; khi thêm khoảng trống phía trên cho quãng rơi, dịch cả khung máy cùng nhau. Với prefers-reduced-motion, có thể giữ hạt ở một vị trí tĩnh.

## Trang chủ và Shop

Trang chủ dùng roaster-full, coffee-sack và coffee-branch phía trên đường cong home-espresso-curve. Đặt roaster-steam bằng opacity phù hợp với ánh sáng. Có thể bày các góc hạt khác nhau quanh hero và cắt bằng overflow:hidden cho hạt tiền cảnh. Card giới thiệu dùng lại hạt medium hoặc dark ở cỡ lớn.

Trang Shop có sáu packshot trong products/. Đặt ảnh trong khung cùng chiều cao với object-fit: contain và object-position: center bottom. Ba hạt light, medium, dark dùng trực tiếp cho bộ lọc mức rang. Dùng CSS để vẽ thẻ, nút, đường phân cách và nền kem (#F7F2EC). Tên sản phẩm, giá và nội dung điều hướng nên là văn bản HTML. Các icon dùng currentColor khi nhúng SVG inline, hoặc dùng làm CSS mask để đổi màu. Logo dùng đường vector và không cần tải font.
