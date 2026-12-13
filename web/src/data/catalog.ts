// Hằng số & kiểu dữ liệu của storefront. Sản phẩm, giá, tồn kho lấy từ Medusa (src/lib/data/products.ts).
// Ảnh minh hoạ từ Pexels (giấy phép Pexels) — sẽ thay bằng ảnh tự chụp của Alpha Coffee.

/** URL ảnh Pexels đã nén sẵn (khớp remotePatterns trong next.config.ts). */
export const photo = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;

export type Roast = "green" | "light" | "medium" | "dark";
export type Species = "arabica" | "robusta" | "blend";

export const ROAST_LABEL: Record<Roast, string> = {
  green: "Nhân xanh",
  light: "Rang sáng",
  medium: "Rang vừa",
  dark: "Rang đậm",
};

/** Giá trị cho shader rang (0 = nhân xanh … 1.5 = rang đậm). */
export const ROAST_VALUE: Record<Roast, number> = { green: 0, light: 0.6, medium: 1, dark: 1.45 };

export interface Variant {
  id: string;
  size: string;
  grind: string;
  origin?: string;
  price: number;
}

/** Sản phẩm đã chuyển đổi từ Medusa (xem src/lib/data/products.ts). */
export interface Product {
  id: string;
  slug: string;
  name: string;
  origin: string;
  species: Species;
  process: string;
  altitude: string;
  roast: Roast;
  /** Giá túi 250g nguyên hạt (VNĐ). */
  price: number;
  notes: string[];
  description: string;
  brew: string[];
  /** URL ảnh. */
  images: string[];
  badge?: string;
  /** Ảnh bao bì tách nền do cửa hàng cung cấp (public/images/products/<handle>.png), nếu có. */
  packshot?: string | null;
  popularity: number;
  variants: Variant[];
}

export interface BagProduct {
  id: string;
  name: string;
  image: string;
  variants: Variant[];
}

export const findVariant = (variants: Variant[], size: string, grind: string, origin?: string) =>
  variants.find((v) => v.size === size && v.grind === grind && (origin === undefined || v.origin === origin));

export const SIZES = [
  { id: "250g", factor: 1 },
  { id: "500g", factor: 1.9 },
  { id: "1kg", factor: 3.6 },
] as const;
export type SizeId = (typeof SIZES)[number]["id"];

export const GRINDS = ["Nguyên hạt", "Phin", "Pour-over", "Espresso"] as const;

export const vnd = (v: number) => v.toLocaleString("vi-VN") + "đ";

/** Ngưỡng miễn phí giao tiêu chuẩn (khớp rule giá ship trong Medusa). */
export const FREE_SHIP = 300_000;


export const STEPS = [
  { vi: "Thu hoạch", en: "Harvesting", text: "Hái đúng thời điểm — nền tảng của chất lượng và hương vị.", color: "#ff8a7a", img: 30658807 },
  { vi: "Chọn lọc trái chín", en: "Cherry Selection", text: "Loại trái xanh, trái chưa chín, trái hư và tạp chất.", color: "#ffc857", img: 7125686 },
  { vi: "Phân loại bằng nước", en: "Flotation Sorting", text: "Trái nổi — lép, khô, khuyết tật — được tách ra theo tỷ trọng.", color: "#bfe0f0", img: 12088955 },
  { vi: "Phơi khô tự nhiên", en: "Natural Drying", text: "Phơi nắng, đảo đều, theo dõi độ ẩm để khô đồng đều.", color: "#ffd28a", img: 28227126 },
  { vi: "Xay bóc vỏ", en: "Hulling", text: "Tách lớp vỏ khô, lộ ra hạt cà phê nhân xanh.", color: "#c9d6c3", img: 7125598 },
  { vi: "Phân loại hạt", en: "Grading & Sorting", text: "Theo kích thước, tỷ trọng, màu sắc. Loại hạt vỡ, đen, sâu.", color: "#9cc5a1", img: 17060529 },
  { vi: "Rang cà phê", en: "Roasting", text: "Nhiệt độ & thời gian kiểm soát — hạt nâu dần, hương thơm bừng lên.", color: "#e8744a", img: 4820818 },
  { vi: "Đóng gói", en: "Packaging", text: "Làm nguội, kiểm tra, đóng túi van một chiều để giữ trọn hương thơm.", color: "#e9c79c", img: 4820838 },
  { vi: "Từ hạt đến tách", en: "From Bean to Cup", text: "Xay, pha — và hành trình hoàn thiện trong tách của bạn.", color: "#fff4e6", img: 15574407 },
] as const;

/** Tuỳ chọn cho "Thiết kế túi cà phê". */
export const BAG_ORIGINS = ["Đắk Lắk", "Cầu Đất", "Sơn La", "Gia Lai"] as const;
export const roastNameFromPercent = (v: number) =>
  v < 12 ? "Nhân xanh" : v < 45 ? "Rang sáng" : v < 75 ? "Rang vừa" : "Rang đậm";
