"use client";
import Image from "next/image";
import { useRef } from "react";
import { STEPS, photo } from "@/data/catalog";

const Arrow = ({ dir }: { dir: 1 | -1 }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden style={{ transform: dir < 0 ? "scaleX(-1)" : undefined }}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function StepsCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const by = (dir: number) => track.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  return (
    <section id="hanh-trinh" className="py-20 md:py-28">
      <div className="mx-auto mb-10 flex max-w-[1320px] flex-wrap items-end justify-between gap-6 px-5 md:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">From cherry to cup</p>
          <h2 className="mt-3 text-[clamp(30px,4vw,52px)] leading-[1.05] font-semibold tracking-tight">9 công đoạn, mỗi công đoạn một lần kiểm tra.</h2>
        </div>
        <div className="flex gap-2">
          <button className="btn h-11 w-11 !p-0" onClick={() => by(-1)} aria-label="Lùi"><Arrow dir={-1} /></button>
          <button className="btn h-11 w-11 !p-0" onClick={() => by(1)} aria-label="Tiếp"><Arrow dir={1} /></button>
        </div>
      </div>
      <div ref={track} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-2 md:scroll-px-8 md:px-8">
        {STEPS.map((s, k) => (
          <article key={s.en} className="w-[76vw] shrink-0 snap-start sm:w-[320px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
              <Image src={photo(s.img)} alt={s.vi} fill sizes="320px" className="object-cover transition-transform duration-700 hover:scale-[1.03]" />
              <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium tabular-nums backdrop-blur">{String(k + 1).padStart(2, "0")}</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold">{s.vi}</h3>
            <p className="text-[13px] text-fg3">{s.en}</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-fg2">{s.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
