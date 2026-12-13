"use client";
import { useEffect, useRef } from "react";
import { Deco, type SceneName } from "./Scene";

/*
 * Hạt cà phê bay lơ lửng khắp hero, chia 3 tầng độ sâu như ảnh mẫu:
 *  far  – hạt nhỏ, hơi mờ, ở xa;  mid – hạt rõ nét có bóng;  near – hạt lớn mất nét ở tiền cảnh.
 * Toạ độ theo % khung thiết kế 1672×941 (cùng khung với ảnh máy rang). Di chuột → các tầng lệch nhau (thị sai).
 */
type Depth = "far" | "mid" | "focus" | "near";
type Bean = { n: SceneName; x: number; y: number; w: number; r: number; d: Depth };

// Đo từ ảnh thiết kế (1672×941): x, y = góc trên-trái theo % khung; w = % chiều rộng khung.
const BEANS: Bean[] = [
  // ---- bên trái, quanh chữ (mất nét)
  { n: "bean-defocused", x: -2.6, y: 11.4, w: 6.3, r: 30, d: "near" },
  { n: "bean-defocused", x: 1.1, y: 23.5, w: 3.1, r: -20, d: "near" },
  { n: "bean-defocused", x: 0.7, y: 40.3, w: 4.1, r: 40, d: "near" },
  { n: "bean-defocused", x: 20.8, y: 52.9, w: 3.5, r: -30, d: "near" },
  { n: "coffee-leaf", x: -3, y: 76, w: 5.5, r: 60, d: "near" },
  // ---- điểm nhấn giữa chữ và cành
  { n: "bean-medium", x: 28.5, y: 46, w: 7.7, r: 35, d: "focus" },
  { n: "bean-dark", x: 35.4, y: 37.8, w: 4.3, r: -35, d: "focus" },
  { n: "bean-dark", x: 42, y: 56.5, w: 2.3, r: 20, d: "mid" },
  { n: "bean-medium", x: 41.8, y: 47.7, w: 1.9, r: -30, d: "mid" },
  { n: "bean-side", x: 42.1, y: 41.1, w: 2.2, r: -15, d: "mid" },
  { n: "bean-dark", x: 44.2, y: 37.6, w: 1.9, r: 40, d: "mid" },
  { n: "bean-medium", x: 47, y: 51.1, w: 2.3, r: 25, d: "mid" },
  // ---- trên cành và quanh phễu
  { n: "bean-medium", x: 56.3, y: 13.1, w: 3, r: -20, d: "mid" },
  { n: "bean-dark", x: 67.9, y: 23.6, w: 2.4, r: 15, d: "mid" },
  { n: "bean-medium", x: 72, y: 2.9, w: 2.3, r: -35, d: "mid" },
  // ---- bên phải, trên mảng tối
  { n: "bean-dark", x: 87.7, y: 14.3, w: 1, r: 10, d: "far" },
  { n: "bean-side", x: 89.5, y: 25.1, w: 2.4, r: 20, d: "mid" },
  { n: "bean-medium", x: 84.3, y: 28.6, w: 3.1, r: -30, d: "focus" },
  { n: "bean-medium", x: 84.3, y: 34.3, w: 6.6, r: 30, d: "focus" },
  { n: "bean-defocused", x: 93, y: 8, w: 7.2, r: -30, d: "near" },
  { n: "bean-defocused", x: 90, y: 55.8, w: 10.2, r: 20, d: "near" },
  { n: "bean-defocused", x: 97.5, y: 47.3, w: 3, r: 0, d: "near" },
  { n: "bean-defocused", x: 96.6, y: 78, w: 3.6, r: -25, d: "near" },
  { n: "bean-defocused", x: 81, y: 89, w: 7.2, r: 35, d: "near" },
  { n: "coffee-leaf", x: 95, y: 91, w: 6, r: -20, d: "mid" },
];

const DEPTH = {
  far: { shift: 6, cls: "opacity-80 blur-[1.2px]", shadow: "" },
  focus: { shift: 20, cls: "", shadow: "drop-shadow-[0_18px_20px_rgba(26,20,17,.4)]" },
  mid: { shift: 14, cls: "", shadow: "drop-shadow-[0_10px_12px_rgba(26,20,17,.35)]" },
  near: { shift: 32, cls: "blur-[1.5px]", shadow: "" },
} as const;

/** Hạt nằm bên trái (x < 25%) đi theo khối chữ; còn lại đi theo khối ảnh. Hai khối trùng nhau khi màn hình đúng tỷ lệ thiết kế. */
const LEFT_EDGE = 25;

export default function HeroBeans({ side }: { side: "left" | "right" }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty("--my", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      {BEANS.map((b, i) => {
        if ((b.x < LEFT_EDGE) !== (side === "left")) return null;
        const dp = DEPTH[b.d];
        return (
          <div
            key={i}
            className={`absolute transition-transform duration-700 ease-out ${b.d === "near" ? "z-30" : ""}`}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.w}%`,
              transform: `translate3d(calc(var(--mx, 0) * ${-dp.shift}px), calc(var(--my, 0) * ${-dp.shift}px), 0)`,
            }}
          >
            <Deco
              name={b.n}
              sizes={b.d === "near" || b.d === "focus" ? "160px" : "64px"}
              className={`bob w-full ${dp.cls} ${dp.shadow}`}
              style={{ ["--r" as string]: `${b.r}deg`, ["--d" as string]: `${6 + (i % 5) * 0.9}s`, ["--delay" as string]: `${-i * 0.7}s` }}
            />
          </div>
        );
      })}
    </div>
  );
}
