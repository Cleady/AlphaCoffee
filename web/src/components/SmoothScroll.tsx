"use client";
import { useEffect } from "react";
import Lenis from "lenis";

/** Cuộn mượt toàn trang (Lenis). Tắt khi người dùng chọn giảm chuyển động. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -80 }, lerp: 0.1 });
    return () => lenis.destroy();
  }, []);
  return null;
}
