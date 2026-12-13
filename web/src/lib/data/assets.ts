// "Khe ảnh": thả file vào web/public/images/... là trang tự dùng, chưa có thì dùng ảnh tạm.
// Xem danh sách file cần ở web/public/images/README.md
import "server-only";
import fs from "node:fs";
import path from "node:path";

const EXTS = ["webp", "png", "jpg", "jpeg", "avif"];
const PUBLIC = path.join(process.cwd(), "public");

/** Trả về URL công khai của file đầu tiên tồn tại (thử các đuôi ảnh), hoặc null. */
function find(base: string): string | null {
  for (const ext of EXTS) {
    const rel = `${base}.${ext}`;
    if (fs.existsSync(path.join(PUBLIC, rel))) return `/${rel}`;
  }
  return null;
}

/** Ảnh bao bì sản phẩm (nền trong suốt hoặc nền sáng): images/products/<handle>.webp|png */
export const packshotFor = (handle: string) => find(`images/products/${handle}`);

/** Video "Hạt qua lửa" (public/video). Trả về null nếu chưa có video desktop. */
export function roastVideo(): import("@/components/RoastFilm").RoastVideo | null {
  const has = (f: string) => fs.existsSync(path.join(PUBLIC, "video", f));
  return has("roast-16x9.mp4") ? { mobile: has("roast-9x16.mp4") } : null;
}
