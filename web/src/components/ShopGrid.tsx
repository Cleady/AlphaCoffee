"use client";
import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import { Deco } from "./Scene";
import { SIZES, type Product, type Roast } from "@/data/catalog";

const CATEGORIES: { id: string; label: string; test: (p: Product) => boolean }[] = [
  { id: "all", label: "Tất cả sản phẩm", test: () => true },
  { id: "arabica", label: "Arabica", test: (p) => p.species === "arabica" && p.roast !== "green" },
  { id: "robusta", label: "Robusta", test: (p) => p.species === "robusta" },
  { id: "blend", label: "Phối trộn", test: (p) => p.species === "blend" },
  { id: "green", label: "Nhân xanh (tự rang)", test: (p) => p.roast === "green" },
  { id: "phin", label: "Hợp pha phin", test: (p) => p.brew.includes("Phin") },
];

const ROASTS = [
  { id: "light", label: "Sáng", bean: "bean-light" },
  { id: "medium", label: "Vừa", bean: "bean-medium" },
  { id: "dark", label: "Đậm", bean: "bean-dark" },
] as const satisfies readonly { id: Exclude<Roast, "green">; label: string; bean: string }[];

const SORTS = {
  pop: { label: "Nổi bật", fn: (a: Product, b: Product) => a.popularity - b.popularity },
  asc: { label: "Giá thấp → cao", fn: (a: Product, b: Product) => a.price - b.price },
  desc: { label: "Giá cao → thấp", fn: (a: Product, b: Product) => b.price - a.price },
};

const Check = () => (
  <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-white" aria-hidden>
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>
  </span>
);

export default function ShopGrid({ products }: { products: Product[] }) {
  const [category, setCategory] = useState("all");
  const [roast, setRoast] = useState<Roast | null>(null);
  const [size, setSize] = useState<string>("250g");
  const [sort, setSort] = useState<keyof typeof SORTS>("pop");
  const [open, setOpen] = useState(false); // mobile: bộ lọc thu gọn

  const list = useMemo(() => {
    const c = CATEGORIES.find((x) => x.id === category)!;
    return products.filter((p) => c.test(p) && (!roast || p.roast === roast)).sort(SORTS[sort].fn);
  }, [products, category, roast, sort]);

  const parts = [category !== "all" ? CATEGORIES.find((c) => c.id === category)?.label : null, roast ? `Rang ${ROASTS.find((r) => r.id === roast)?.label.toLowerCase()}` : null].filter(Boolean);
  const title = parts.length ? parts.join(" · ") : "Tất cả sản phẩm";

  return (
    <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-0">
      {/* ---------- Bộ lọc ---------- */}
      <aside className="lg:border-r lg:border-line lg:pr-8">
        <div className="flex items-center justify-between">
          <h2 className="text-[32px] leading-none font-semibold lg:text-[40px]">Bộ lọc</h2>
          <button className="btn btn-ghost btn-sm lg:hidden" aria-expanded={open} aria-controls="shop-filters" onClick={() => setOpen((v) => !v)}>
            {open ? "Thu gọn" : "Hiện bộ lọc"}
          </button>
        </div>

        <div id="shop-filters" className={open ? "" : "max-lg:hidden"}>
        <p className="mt-9 mb-3 text-[17px] font-semibold">Danh mục</p>
        <ul className="grid gap-1">
          {CATEGORIES.map((c) => {
            const on = c.id === category;
            return (
              <li key={c.id}>
                <button
                  onClick={() => setCategory(c.id)}
                  aria-pressed={on}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[15.5px] transition-colors ${on ? "bg-muted font-medium text-fg" : "text-fg2 hover:bg-muted/60 hover:text-fg"}`}
                >
                  {c.label}
                  {on && <Check />}
                </button>
              </li>
            );
          })}
        </ul>

        <hr className="my-7 border-line" />
        <p className="mb-3 text-[17px] font-semibold">Mức rang</p>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Mức rang">
          {ROASTS.map((r) => {
            const on = roast === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setRoast(on ? null : r.id)}
                aria-pressed={on}
                className={`flex flex-col items-center rounded-2xl border bg-surface px-1 pt-2 pb-3 text-[14px] transition-colors ${on ? "border-fg ring-1 ring-fg" : "border-line hover:border-fg3"}`}
              >
                <span className="grid h-14 w-14 place-items-center">
                  <Deco name={r.bean} sizes="56px" className="h-12 w-auto object-contain drop-shadow-[0_4px_5px_rgba(26,20,17,.25)]" />
                </span>
                {r.label}
              </button>
            );
          })}
        </div>

        <hr className="my-7 border-line" />
        <p className="mb-3 text-[17px] font-semibold">Khối lượng</p>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Khối lượng">
          {SIZES.map((s) => (
            <button
              key={s.id}
              onClick={() => setSize(s.id)}
              aria-pressed={size === s.id}
              className={`h-11 rounded-xl border text-[14.5px] transition-colors ${size === s.id ? "border-fg bg-fg text-white" : "border-line bg-surface hover:border-fg3"}`}
            >
              {s.id === "1kg" ? "1 kg" : s.id.replace("g", " g")}
            </button>
          ))}
        </div>
        {(category !== "all" || roast) && (
          <button className="mt-7 text-sm text-fg2 underline underline-offset-4 hover:text-fg" onClick={() => { setCategory("all"); setRoast(null); }}>
            Xoá bộ lọc
          </button>
        )}
        </div>
      </aside>

      {/* ---------- Lưới sản phẩm ---------- */}
      <div className="lg:pl-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-sans text-[26px] font-semibold tracking-tight" aria-live="polite">
            {title} <span className="text-base font-normal text-fg3">({list.length})</span>
          </h2>
          <label className="relative">
            <span className="sr-only">Sắp xếp</span>
            <select
              className="h-12 appearance-none rounded-xl border border-line bg-surface pr-11 pl-4 text-[15px] outline-none focus:border-fg"
              value={sort}
              onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}
            >
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>Sắp xếp: {v.label}</option>)}
            </select>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
          </label>
        </div>
        {list.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <ProductCard key={p.slug} p={p} size={size} variant="shop" />)}</div>
        ) : (
          <p className="rounded-2xl bg-muted p-12 text-center text-fg2">Chưa có sản phẩm phù hợp với bộ lọc.</p>
        )}
      </div>
    </div>
  );
}
