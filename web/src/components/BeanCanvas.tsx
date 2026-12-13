"use client";
import { useEffect, useRef } from "react";
import type { BeanLayout, BeanStage } from "@/lib/three/bean-stage";

/** Hạt cà phê 3D (model thật) đổi màu theo `roast` (0 = nhân xanh … 1.5 = rang đậm). Kéo để xoay. */
export default function BeanCanvas({ roast, layout = "hero", className = "", label }: { roast: number; layout?: BeanLayout; className?: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stage = useRef<BeanStage | null>(null);
  const roastRef = useRef(roast);

  useEffect(() => {
    let s: BeanStage | null = null;
    let cancelled = false;
    import("@/lib/three/bean-stage").then(({ BeanStage }) => {
      if (cancelled || !ref.current) return;
      s = new BeanStage(ref.current, layout, roastRef.current);
      stage.current = s;
      s.init();
    });
    return () => { cancelled = true; s?.dispose(); stage.current = null; };
  }, [layout]);

  useEffect(() => { roastRef.current = roast; stage.current?.setRoast(roast); }, [roast]);

  return <canvas ref={ref} aria-label={label} className={`h-full w-full cursor-grab touch-pan-y active:cursor-grabbing ${className}`} />;
}
