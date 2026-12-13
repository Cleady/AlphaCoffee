"use client";
import Image from "next/image";
import Link from "next/link";
import { findVariant, vnd, type Product } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { Deco } from "./Scene";

function CartIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h8.3a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6.1" />
      <circle cx="9.5" cy="19.5" r="1.3" />
      <circle cx="17" cy="19.5" r="1.3" />
    </svg>
  );
}

/** Thẻ sản phẩm: ảnh bao bì trên nền sáng (hoặc ảnh hạt khi chưa có bao bì), tên chữ có chân, nút giỏ tròn. */
export default function ProductCard({
  p,
  compact = false,
  variant = "default",
  size = "250g",
}: {
  p: Product;
  compact?: boolean;
  /** "shop": thẻ lớn như trang Cửa hàng (không hiện nốt hương). "hero": thẻ nhỏ trong hàng nổi bật ở trang chủ, cỡ theo ảnh mẫu. */
  variant?: "default" | "shop" | "hero";
  /** Khối lượng đang chọn ở bộ lọc: giá và nút thêm giỏ theo khối lượng này. */
  size?: string;
}) {
  const add = useCart((s) => s.add);
  const busy = useCart((s) => s.busy);
  const shop = variant === "shop";
  const hero = variant === "hero";
  const small = compact || hero;
  const v = findVariant(p.variants, size, "Nguyên hạt") ?? p.variants.find((x) => x.size === size) ?? findVariant(p.variants, "250g", "Nguyên hạt") ?? p.variants[0];
  const price = v?.price ?? p.price;
  const img = p.packshot ?? p.images[0];
  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-[20px] bg-surface shadow-[0_1px_2px_rgba(26,20,17,.05)] transition-shadow duration-300 hover:shadow-[0_18px_40px_-18px_rgba(26,20,17,.35)] ${hero ? "lg:h-full lg:rounded-[calc(var(--u)*16)]" : ""}`}>
      <Link href={`/san-pham/${p.slug}`} className={`relative block overflow-hidden bg-[radial-gradient(90%_80%_at_50%_35%,#ffffff_0%,#f3efe9_70%,#ebe5dd_100%)] ${small ? "aspect-[4/3.1]" : shop ? "aspect-[4/3.05]" : "aspect-[4/3.6]"} ${hero ? "lg:aspect-auto lg:min-h-0 lg:flex-1" : ""}`}>
        {hero && p.packshot && <Deco name="coffee-leaf" sizes="120px" className="absolute right-[3%] bottom-[10%] w-[34%] -rotate-[20deg] opacity-95" />}
        {img && (
          <Image
            src={img}
            alt={p.name}
            fill
            sizes="(max-width:768px) 100vw, 33vw"
            className={`transition-transform duration-700 group-hover:scale-[1.04] ${p.packshot ? `object-contain object-bottom px-6 pt-6 pb-4 drop-shadow-[0_18px_18px_rgba(26,20,17,.25)] ${hero ? "lg:px-[calc(var(--u)*40)] lg:pt-[calc(var(--u)*12)] lg:pb-[calc(var(--u)*10)]" : ""}` : "object-cover"}`}
          />
        )}
        {hero && p.packshot && (
          <>
            <Deco name="bean-dark" sizes="40px" className="absolute bottom-[7%] left-[13%] w-[7%] rotate-[60deg]" />
            <Deco name="bean-medium" sizes="40px" className="absolute bottom-[4%] left-[21%] w-[7.5%] -rotate-[20deg]" />
            <Deco name="bean-side" sizes="40px" className="absolute bottom-[3%] left-[66%] w-[8%] rotate-[10deg]" />
          </>
        )}
        {p.badge && <span className={`absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11.5px] font-medium backdrop-blur ${hero ? "lg:hidden" : ""}`}>{p.badge}</span>}
      </Link>
      <div className={`flex flex-1 flex-col ${small ? "px-5 pt-4 pb-5" : "px-6 pt-5 pb-6"} ${hero ? "lg:flex-none lg:px-[calc(var(--u)*24)] lg:pt-[calc(var(--u)*11)] lg:pb-[calc(var(--u)*14)]" : ""}`}>
        <Link href={`/san-pham/${p.slug}`} className={`font-display font-semibold tracking-tight hover:text-accent ${small ? "text-[19px]" : shop ? "text-[25px] leading-tight" : "text-[21px]"} ${hero ? "lg:text-[max(13px,calc(var(--u)*15.5))]" : ""}`}>{p.name}</Link>
        {!shop && <p className={`mt-0.5 text-[13px] text-fg2 ${hero ? "lg:truncate lg:text-[max(10px,calc(var(--u)*11))] lg:text-fg3" : ""}`}>{p.notes.slice(0, 3).join(" · ")}</p>}
        <div className={`mt-auto flex items-center justify-between ${shop ? "pt-1.5" : "pt-4"} ${hero ? "lg:pt-[calc(var(--u)*10)]" : ""}`}>
          <p className={`font-semibold ${shop ? "text-[20px]" : "text-[19px]"} ${hero ? "lg:text-[max(13px,calc(var(--u)*16))]" : ""}`}>{vnd(price)}{v && v.size !== "250g" && <span className="ml-1.5 text-[13px] font-normal text-fg3">/ {v.size}</span>}</p>
          <button
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-fg text-white transition-colors hover:bg-accent disabled:opacity-40 ${hero ? "lg:h-[max(26px,calc(var(--u)*30))] lg:w-[max(26px,calc(var(--u)*30))]" : ""}`}
            disabled={!v || busy}
            onClick={() => v && add({ variantId: v.id, label: `${p.name} · ${v.size}` })}
            aria-label={`Thêm ${p.name} ${v?.size ?? ""} vào giỏ`}
          >
            <CartIcon />
          </button>
        </div>
      </div>
    </article>
  );
}
