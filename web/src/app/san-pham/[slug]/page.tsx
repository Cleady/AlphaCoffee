import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductBuy, { Gallery } from "@/components/ProductBuy";
import ProductCard from "@/components/ProductCard";
import BeanCanvas from "@/components/BeanCanvas";
import { ROAST_LABEL, ROAST_VALUE } from "@/data/catalog";
import { getProductBySlug, listProducts } from "@/lib/data/products";

export async function generateStaticParams() {
  return (await listProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/san-pham/[slug]">): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: p.name, description: p.description } : {};
}

const SPECIES = { arabica: "Arabica", robusta: "Robusta", blend: "Phối trộn" } as const;

export default function ProductPage({ params }: PageProps<"/san-pham/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-10 md:px-7 md:py-14 lg:grid-cols-2" aria-busy="true">
      <div className="card aspect-[4/3.6] animate-pulse bg-muted" />
      <div className="grid content-start gap-4">
        <div className="h-14 w-3/4 animate-pulse rounded-2xl bg-muted" />
        <div className="h-6 w-1/3 animate-pulse rounded-xl bg-muted" />
        <div className="h-24 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}

async function ProductDetail({ params }: { params: PageProps<"/san-pham/[slug]">["params"] }) {
  const [p, all] = await Promise.all([params.then((x) => getProductBySlug(x.slug)), listProducts()]);
  if (!p) notFound();
  const related = all.filter((x) => x.slug !== p.slug).sort((a, b) => (a.roast === p.roast ? -1 : 0) - (b.roast === p.roast ? -1 : 0)).slice(0, 3);
  const facts = [
    ["Vùng trồng", p.origin],
    ["Giống", SPECIES[p.species]],
    ["Sơ chế", p.process],
    ["Độ cao", p.altitude],
    ["Độ rang", ROAST_LABEL[p.roast]],
    ["Hợp pha", p.brew.join(", ")],
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-8 md:px-8 md:py-12">
      <nav className="mb-8 text-[13px] text-fg3" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-fg">Trang chủ</Link> <span className="mx-1.5">/</span> <Link href="/cua-hang" className="hover:text-fg">Cửa hàng</Link> <span className="mx-1.5">/</span> <span className="text-fg2">{p.name}</span>
      </nav>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-16">
        <Gallery images={p.images} name={p.name} />
        <div>
          {p.badge && <span className="eyebrow">{p.badge}</span>}
          <h1 className="mt-3 text-[clamp(34px,4vw,52px)] leading-[1.05] font-semibold tracking-tight">{p.name}</h1>
          <p className="mt-2 text-[17px] text-fg2">{p.origin}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.notes.map((n) => <span key={n} className="chip">{n}</span>)}
          </div>
          <p className="mt-5 max-w-xl leading-relaxed text-fg2">{p.description}</p>
          <div className="mt-6"><ProductBuy p={p} /></div>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6 text-sm">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[13px] text-fg3">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section className="mt-24 grid items-center gap-10 md:grid-cols-[1.1fr_.9fr] md:gap-16">
        <div className="relative aspect-square overflow-hidden rounded-[28px] bg-[radial-gradient(120%_90%_at_50%_10%,#ffffff_0%,#f1f0ee_55%,#e4e2df_100%)] md:aspect-[4/3]">
          <BeanCanvas roast={ROAST_VALUE[p.roast]} label={`Hạt ${p.name} 3D ở mức ${ROAST_LABEL[p.roast]} — kéo để xoay`} />
          <span className="absolute top-4 left-4 rounded-full bg-white/85 px-3 py-1 text-xs text-fg2 shadow-sm backdrop-blur">Hạt 3D · kéo để xoay</span>
        </div>
        <div>
          <h2 className="text-[clamp(28px,3.4vw,44px)] leading-tight font-semibold tracking-tight">Hạt trong túi này trông như thế nào?</h2>
          <p className="mt-4 leading-relaxed text-fg2">
            Đây là hạt cà phê thật được dựng 3D, hiển thị đúng mức <b>{ROAST_LABEL[p.roast].toLowerCase()}</b> của {p.name}. Hạt đi qua đủ 9 công đoạn: thu hoạch, chọn lọc, phân loại bằng nước, phơi tự nhiên, bóc vỏ, phân loại, rang, đóng gói.
          </p>
          <Link href="/#hanh-trinh" className="btn mt-6">Xem hành trình 9 bước</Link>
        </div>
      </section>

      <section className="mt-24 border-t border-line pt-16">
        <h2 className="mb-10 text-[clamp(26px,3vw,40px)] font-semibold tracking-tight">Có thể bạn cũng thích</h2>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
      </section>
    </div>
  );
}
