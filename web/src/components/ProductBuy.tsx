"use client";
import Image from "next/image";
import { useState } from "react";
import { GRINDS, SIZES, findVariant, vnd, type Product } from "@/data/catalog";
import { useCart } from "@/lib/cart";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl bg-muted">
        {images[i] && <Image src={images[i]} alt={name} fill priority sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />}
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((url, k) => (
            <button
              key={url}
              onClick={() => setI(k)}
              aria-label={`Ảnh ${k + 1}`}
              aria-pressed={k === i}
              className={`relative h-20 w-24 overflow-hidden rounded-xl transition ${k === i ? "ring-2 ring-fg ring-offset-2 ring-offset-bg" : "opacity-60 hover:opacity-100"}`}
            >
              <Image src={url} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductBuy({ p }: { p: Product }) {
  const sizes = SIZES.map((s) => s.id).filter((s) => p.variants.some((v) => v.size === s));
  const grinds = GRINDS.filter((g) => p.variants.some((v) => v.grind === g));
  const [size, setSize] = useState<string>(sizes[0] ?? "");
  const [grind, setGrind] = useState<string>(grinds[0] ?? "");
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const busy = useCart((s) => s.busy);
  const variant = findVariant(p.variants, size, grind);
  const priceOfSize = (s: string) => findVariant(p.variants, s, grind)?.price ?? findVariant(p.variants, s, grinds[0])?.price ?? 0;

  return (
    <div>
      <p className="text-[28px] font-medium tracking-tight">{variant ? vnd(variant.price * qty) : "Tạm hết"}</p>
      <div className="mt-6 mb-5">
        <p className="mb-3 text-sm font-medium">Khối lượng</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Khối lượng">
          {sizes.map((s) => <button key={s} className="seg" aria-pressed={s === size} onClick={() => setSize(s)}>{s} · {vnd(priceOfSize(s))}</button>)}
        </div>
      </div>
      <div className="mb-7">
        <p className="mb-3 text-sm font-medium">Cách xay</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Cách xay">
          {grinds.map((g) => <button key={g} className="seg" aria-pressed={g === grind} onClick={() => setGrind(g)}>{g}</button>)}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-[52px] items-center rounded-full border border-line bg-surface">
          <button className="h-full w-11 text-lg text-fg2 hover:text-fg" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Bớt">−</button>
          <span className="w-8 text-center font-medium" aria-live="polite">{qty}</span>
          <button className="h-full w-11 text-lg text-fg2 hover:text-fg" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="Thêm">+</button>
        </div>
        <button
          className="btn btn-primary btn-lg flex-1"
          disabled={!variant || busy}
          onClick={() => variant && add({ variantId: variant.id, quantity: qty, label: `${p.name} · ${size} · ${grind}` })}
        >
          {busy ? "Đang thêm…" : "Thêm vào giỏ"}
        </button>
      </div>
    </div>
  );
}
