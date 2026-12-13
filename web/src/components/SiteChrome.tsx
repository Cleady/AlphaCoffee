"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart, cartCount, lineVariant, useMounted } from "@/lib/cart";
import { FREE_SHIP, vnd } from "@/data/catalog";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 whitespace-nowrap ${light ? "text-white" : "text-fg"}`} aria-label="Alpha Coffee — Trang chủ">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden className="lg:h-[calc(var(--u)*40)] lg:w-[calc(var(--u)*40)]">
        <ellipse cx="20" cy="20" rx="13" ry="17" fill={light ? "#f7f4f0" : "#3a2418"} transform="rotate(-28 20 20)" />
        <path d="M14.5 6.5c4.2 5.4 1.3 10.6 4.8 15.1 2.8 3.6 2.3 7.9-.6 11.4" stroke={light ? "#17110d" : "#f7f4f0"} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
      <span className="font-display text-[26px] leading-none font-semibold tracking-tight lg:text-[max(20px,calc(var(--u)*28))]">Alpha Coffee</span>
    </Link>
  );
}

const NAV = [
  { href: "/", label: "Trang chủ" },
  { href: "/cua-hang", label: "Cửa hàng" },
  { href: "/#xuong-rang", label: "Xưởng rang" },
  { href: "/#hanh-trinh", label: "Hành trình" },
  { href: "/#thiet-ke", label: "Tự chọn túi" },
];

function BagIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h8.3a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6.1" />
      <circle cx="9.5" cy="19.5" r="1.3" />
      <circle cx="17" cy="19.5" r="1.3" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m20 20-4.6-4.6" />
    </svg>
  );
}

export function Header() {
  const cart = useCart((s) => s.cart);
  const setOpen = useCart((s) => s.setOpen);
  const hydrate = useCart((s) => s.hydrate);
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { hydrate(); }, [hydrate]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const count = cartCount(cart);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));
  return (
    <header className={`sticky top-0 z-40 transition-[background,box-shadow,backdrop-filter] duration-300 ${scrolled ? "bg-bg/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl" : "bg-transparent"}`}>
      <div className="mx-auto flex h-[var(--header-h)] max-w-[1440px] items-center justify-between gap-6 px-5 md:px-10 lg:max-w-none lg:pr-[calc(var(--u)*72)] lg:pl-[calc(var(--u)*113)]">
        <Logo />
        <nav className="hidden gap-10 lg:mr-auto lg:ml-[calc(var(--u)*200)] lg:flex lg:gap-[calc(var(--u)*52)]" aria-label="Điều hướng chính">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`relative py-2 text-[15px] transition-colors lg:text-[max(13px,calc(var(--u)*16))] ${isActive(n.href) ? "font-semibold text-fg after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:rounded after:bg-fg" : "text-fg2 hover:text-fg"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/cua-hang" className="grid h-10 w-10 place-items-center rounded-full bg-white/80 shadow-sm backdrop-blur transition-colors hover:bg-white" aria-label="Tìm cà phê">
            <SearchIcon />
          </Link>
          <span className="mx-1 h-7 w-px bg-line" aria-hidden />
          <button className="relative grid h-10 w-10 place-items-center rounded-full bg-white/80 shadow-sm backdrop-blur transition-colors hover:bg-white" onClick={() => setOpen(true)} aria-label={`Giỏ hàng, ${count} sản phẩm`}>
            <BagIcon />
            <span className="absolute -top-0.5 -right-0.5 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold text-white">{count}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-espresso text-white/80">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">From cherry to cup — a journey of quality. Cà phê specialty Lâm Đồng & Đắk Lắk, rang mới mỗi tuần tại Đà Lạt.</p>
        </div>
        <div className="text-sm">
          <p className="mb-4 font-display text-lg text-white">Mua sắm</p>
          <ul className="grid gap-2.5 text-white/60">
            <li><Link href="/cua-hang" className="hover:text-white">Tất cả cà phê</Link></li>
            <li><Link href="/#thiet-ke" className="hover:text-white">Tự chọn túi</Link></li>
            <li><Link href="/#xuong-rang" className="hover:text-white">Quy trình rang</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-4 font-display text-lg text-white">Hỗ trợ</p>
          <ul className="grid gap-2.5 text-white/60">
            <li>Giao toàn quốc · miễn phí từ 300.000đ</li>
            <li>COD · Chuyển khoản · MoMo · VNPAY</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-[1440px] px-5 py-5 text-xs text-white/40 md:px-10">© Alpha Coffee · Ảnh minh hoạ: Pexels · Model 3D: Alpha Coffee</p>
      </div>
    </footer>
  );
}

export function CartDrawer() {
  const mounted = useMounted();
  const { cart, open, busy, setOpen, setQty } = useCart();
  const items = cart?.items ?? [];
  const subtotal = Number(cart?.item_total ?? 0);
  const count = cartCount(cart);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!mounted) return null;
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
      <aside
        role="dialog"
        aria-label="Giỏ hàng"
        aria-busy={busy}
        className={`absolute top-0 right-0 bottom-0 flex w-[min(440px,94vw)] flex-col bg-surface shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-6">
          <p className="text-lg font-semibold">Giỏ hàng <span className="font-normal text-fg3">({count})</span></p>
          <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted" onClick={() => setOpen(false)} aria-label="Đóng giỏ hàng">
            <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        {items.length > 0 && (
          <div className="px-6 pt-4 text-[13px] text-fg2">
            {subtotal >= FREE_SHIP ? "Đơn của bạn được miễn phí giao tiêu chuẩn." : `Thêm ${vnd(FREE_SHIP - subtotal)} để được miễn phí giao hàng.`}
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-fg transition-all duration-500" style={{ width: `${Math.min(100, (subtotal / FREE_SHIP) * 100)}%` }} />
            </div>
          </div>
        )}
        <div className={`flex-1 overflow-auto px-6 transition-opacity ${busy ? "opacity-60" : ""}`}>
          {items.length === 0 ? (
            <div className="grid h-full place-content-center text-center">
              <p className="text-fg2">Giỏ hàng đang trống.</p>
              <Link href="/cua-hang" className="btn btn-primary mt-5" onClick={() => setOpen(false)}>Xem cà phê</Link>
            </div>
          ) : (
            items.map((i) => (
              <div key={i.id} className="flex gap-4 border-b border-line py-5">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {i.thumbnail && <Image src={i.thumbnail} alt="" fill sizes="80px" className="object-cover" />}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <p className="truncate font-medium">{i.product_title}</p>
                    <p className="shrink-0 font-medium">{vnd(Number(i.subtotal ?? i.unit_price * i.quantity))}</p>
                  </div>
                  <p className="truncate text-[13px] text-fg2">{lineVariant(i)}</p>
                  <div className="mt-auto flex items-center gap-3 pt-2">
                    <div className="flex items-center rounded-full border border-line">
                      <button className="grid h-8 w-8 place-items-center text-fg2 hover:text-fg" disabled={busy} onClick={() => setQty(i.id, i.quantity - 1)} aria-label="Bớt">−</button>
                      <span className="w-6 text-center text-sm">{i.quantity}</span>
                      <button className="grid h-8 w-8 place-items-center text-fg2 hover:text-fg" disabled={busy} onClick={() => setQty(i.id, i.quantity + 1)} aria-label="Thêm">+</button>
                    </div>
                    <button className="text-[13px] text-fg2 underline-offset-4 hover:text-fg hover:underline" disabled={busy} onClick={() => setQty(i.id, 0)}>Xoá</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t border-line px-6 py-5">
            <div className="mb-1 flex justify-between text-[15px]"><span className="text-fg2">Tạm tính</span><span className="font-semibold">{vnd(subtotal)}</span></div>
            <p className="mb-4 text-xs text-fg3">Phí giao hàng tính ở bước thanh toán.</p>
            <Link href="/thanh-toan" onClick={() => setOpen(false)} className="btn btn-primary btn-lg w-full">Thanh toán</Link>
          </div>
        )}
      </aside>
    </div>
  );
}

export function Toast() {
  const toast = useCart((s) => s.toast);
  return (
    <div
      role="status"
      className={`fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-fg px-5 py-3 text-sm text-white shadow-xl transition-all duration-300 ${toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
    >
      {toast}
    </div>
  );
}
