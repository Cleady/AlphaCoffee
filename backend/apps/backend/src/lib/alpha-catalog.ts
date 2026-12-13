/**
 * Danh mục ban đầu của Alpha Coffee (dùng cho seed). Sau khi seed, chỉnh sản phẩm
 * trong Medusa Admin; file này chỉ còn là dữ liệu khởi tạo.
 * Ảnh minh hoạ từ Pexels (giấy phép Pexels) - thay bằng ảnh tự chụp khi có.
 */

export const photo = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`

export const roundVnd = (v: number) => Math.round(v / 1000) * 1000

export const FREE_SHIP_THRESHOLD = 300000

export const SIZES = [
  { id: "250g", factor: 1, grams: 250 },
  { id: "500g", factor: 1.9, grams: 500 },
  { id: "1kg", factor: 3.6, grams: 1000 },
] as const

export const GRINDS = ["Nguyên hạt", "Phin", "Pour-over", "Espresso"] as const

export type CoffeeSeed = {
  handle: string
  sku: string
  name: string
  origin: string
  species: "arabica" | "robusta" | "blend"
  process: string
  altitude: string
  roast: "green" | "light" | "medium" | "dark"
  price: number
  notes: string[]
  description: string
  brew: string[]
  images: number[]
  badge?: string
  popularity: number
}

export const COFFEES: CoffeeSeed[] = [
  {
    handle: "robusta-honey-dak-lak",
    sku: "RHDL",
    name: "Robusta Honey",
    origin: "Buôn Ma Thuột, Đắk Lắk",
    species: "robusta",
    process: "Honey",
    altitude: "500 - 600m",
    roast: "dark",
    price: 185000,
    notes: ["Chocolate đen", "Mật ong", "Hạt dẻ"],
    description:
      "Robusta hái chọn lọc trái chín, sơ chế honey giữ lại lớp thịt quả khi phơi để tăng độ ngọt. Rang đậm cho thân dày, vị socola đen và hậu ngọt mật ong.",
    brew: ["Phin", "Cà phê sữa đá", "Espresso"],
    images: [4177917, 30658807, 28227126],
    badge: "Bán chạy",
    popularity: 1,
  },
  {
    handle: "arabica-natural-cau-dat",
    sku: "ANCD",
    name: "Arabica Natural",
    origin: "Cầu Đất, Lâm Đồng",
    species: "arabica",
    process: "Natural",
    altitude: "1.500 - 1.650m",
    roast: "medium",
    price: 245000,
    notes: ["Dâu rừng", "Cacao", "Hoa nhài"],
    description:
      "Arabica trồng ở độ cao trên 1.500m, phơi nguyên trái trên giàn phơi tự nhiên. Rang vừa để giữ vị trái cây chín và hậu cacao.",
    brew: ["Pour-over", "Phin", "Cold brew"],
    images: [30444143, 30658799, 37306877],
    badge: "Mới",
    popularity: 2,
  },
  {
    handle: "culi-dac-biet-gia-lai",
    sku: "CDGL",
    name: "Culi Đặc Biệt",
    origin: "Pleiku, Gia Lai",
    species: "robusta",
    process: "Natural",
    altitude: "700 - 800m",
    roast: "dark",
    price: 165000,
    notes: ["Đậm", "Caramel cháy", "Hậu ngọt"],
    description:
      "Hạt culi (một nhân tròn) được tách riêng sau khi phân loại - ít hơn 5% sản lượng. Rang đậm, đậm đà, hợp pha phin truyền thống.",
    brew: ["Phin", "Cà phê sữa đá"],
    images: [12165318, 17060529, 4820676],
    popularity: 3,
  },
  {
    handle: "arabica-washed-son-la",
    sku: "AWSL",
    name: "Arabica Washed",
    origin: "Thuận Châu, Sơn La",
    species: "arabica",
    process: "Washed",
    altitude: "1.200m",
    roast: "light",
    price: 225000,
    notes: ["Cam vàng", "Trà đen", "Đường nâu"],
    description:
      "Sơ chế ướt cho vị sạch, sáng. Rang sáng giữ vị chua thanh và hương cam - dành cho người thích pour-over.",
    brew: ["Pour-over", "Cold brew"],
    images: [19162213, 12088955, 29798812],
    popularity: 4,
  },
  {
    handle: "alpha-signature-blend",
    sku: "ASBL",
    name: "Alpha Signature",
    origin: "Cầu Đất x Đắk Lắk",
    species: "blend",
    process: "Natural + Honey",
    altitude: "500 - 1.650m",
    roast: "medium",
    price: 199000,
    notes: ["Cân bằng", "Sô-cô-la sữa", "Hạnh nhân"],
    description:
      "70% Arabica Cầu Đất phối 30% Robusta Honey: tròn vị, ngọt, hợp cả pha máy lẫn pha phin. Lựa chọn an toàn cho mọi người.",
    brew: ["Espresso", "Phin", "Pour-over"],
    images: [16682442, 4765838, 6036281],
    badge: "Khuyên dùng",
    popularity: 0,
  },
  {
    handle: "nhan-xanh-arabica-cau-dat",
    sku: "NXCD",
    name: "Nhân Xanh Arabica",
    origin: "Cầu Đất, Lâm Đồng",
    species: "arabica",
    process: "Natural",
    altitude: "1.500m",
    roast: "green",
    price: 155000,
    notes: ["Cho người tự rang", "Sàng 18"],
    description:
      "Nhân xanh đã phân loại sàng 18, nhặt bỏ hạt lỗi. Dành cho người tự rang tại nhà hoặc quán muốn tự chủ profile rang.",
    brew: ["Tự rang"],
    images: [7125599, 4815898, 7125598],
    popularity: 5,
  },
]

/** Sản phẩm "Túi tự thiết kế" - mức rang khách chọn được lưu ở metadata của dòng hàng. */
export const BAG_PRODUCT = {
  handle: "tui-tu-thiet-ke",
  title: "Túi tự thiết kế",
  description:
    "Chọn vùng trồng, mức rang, cách xay và khối lượng - Alpha Coffee rang riêng theo yêu cầu của bạn.",
  image: 16682442,
  basePrice: 175000,
}

export const BAG_ORIGINS = [
  { name: "Đắk Lắk", code: "DL", delta: 0 },
  { name: "Cầu Đất", code: "CD", delta: 40000 },
  { name: "Sơn La", code: "SL", delta: 30000 },
  { name: "Gia Lai", code: "GL", delta: -10000 },
] as const
