import Image from "next/image";
import type { CSSProperties } from "react";

/** Ảnh dàn cảnh (nền trong suốt) trong public/images/scene — kích thước gốc để giữ đúng tỷ lệ. */
export const SCENE = {
  "hero-composite": [1672, 941],
  "roaster-closeup": [1536, 1024],
  "hopper-front": [1536, 1024],
  "roaster-full": [974, 1362],
  "bean-back": [301, 420],
  "bean-dark": [323, 429],
  "bean-defocused": [477, 475],
  "bean-light": [360, 378],
  "bean-medium": [398, 398],
  "bean-side": [443, 323],
  // Túi (bản sao ảnh bao bì Alpha Coffee) — dùng cho hiệu ứng nối túi ở cuối "Hạt qua lửa"
  "bag-kraft": [379, 470],
  "bag-black": [371, 472],
  "cherry-cluster": [422, 358],
  "coffee-branch": [735, 506],
  "coffee-leaf": [620, 408],
  "coffee-sack": [509, 481],
  "roaster-steam": [306, 676],
  "roasted-bean-pile": [600, 312],
} as const;

export type SceneName = keyof typeof SCENE;
export const sceneSrc = (name: SceneName) => `/images/scene/${name}.webp`;

/** Một mảnh trang trí: ảnh trong suốt, ẩn với trình đọc màn hình. */
export function Deco({
  name,
  className = "",
  style,
  sizes = "20vw",
  priority = false,
}: {
  name: SceneName;
  className?: string;
  style?: CSSProperties;
  sizes?: string;
  priority?: boolean;
}) {
  const [w, h] = SCENE[name];
  return <Image src={sceneSrc(name)} alt="" aria-hidden width={w} height={h} sizes={sizes} priority={priority} draggable={false} className={`pointer-events-none select-none ${className}`} style={style} />;
}
