// Chuẩn bị video "Hạt qua lửa" cho trang chủ.
//   npm run video
// Đầu vào:  public/video/roast-16x9.mp4 (bắt buộc), public/video/roast-9x16.mp4 (tuỳ chọn, cho điện thoại)
// Đầu ra:   public/video/roast-16x9-poster.webp, roast-9x16-poster.webp (khung đầu, hiện trước khi video tải)
//           public/video/stills/01.webp … 07.webp (7 khung tĩnh cho chế độ giảm chuyển động)
// Cần ffmpeg + ffprobe trong PATH.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve(import.meta.dirname, "..", "public", "video");
// Giữa 7 khoảng chữ trong src/components/RoastFilm.tsx (CAPS) — sửa cùng lúc nếu đổi mốc.
const STILLS = [0.065, 0.2, 0.335, 0.46, 0.58, 0.705, 0.95];

const duration = (file) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString());
const frame = (src, t, out, width) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", t.toFixed(3), "-i", src, "-frames:v", "1", "-vf", `scale=${width}:-2:flags=lanczos`, "-c:v", "libwebp", "-quality", "78", out]);

const desk = path.join(DIR, "roast-16x9.mp4");
const mob = path.join(DIR, "roast-9x16.mp4");
if (!fs.existsSync(desk)) throw new Error("Thiếu public/video/roast-16x9.mp4");

frame(desk, 0, path.join(DIR, "roast-16x9-poster.webp"), 1920);
if (fs.existsSync(mob)) frame(mob, 0, path.join(DIR, "roast-9x16-poster.webp"), 900);

const d = duration(desk);
fs.mkdirSync(path.join(DIR, "stills"), { recursive: true });
STILLS.forEach((f, i) => frame(desk, Math.min(d - 0.05, f * d), path.join(DIR, "stills", `${String(i + 1).padStart(2, "0")}.webp`), 1440));
console.log(`Xong: poster + ${STILLS.length} khung tĩnh (video ${d.toFixed(1)}s)`);
