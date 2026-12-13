// Lấy sản phẩm từ Medusa (server). Có cache: sửa trong Medusa Admin sẽ hiện ra sau ~1 phút.
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { HttpTypes } from "@medusajs/types";
import { sdk } from "@/lib/medusa";
import { packshotFor } from "@/lib/data/assets";
import type { BagProduct, Product, Roast, Species } from "@/data/catalog";

const PRODUCT_FIELDS =
  "id,handle,title,subtitle,description,thumbnail,metadata,*images,*variants,*variants.options,*variants.options.option,*variants.calculated_price";

/** Vùng bán hàng Việt Nam (VND). */
export async function getRegion(): Promise<HttpTypes.StoreRegion> {
  "use cache";
  cacheLife("hours");
  cacheTag("regions");
  const { regions } = await sdk.store.region.list({ fields: "id,name,currency_code,*countries" });
  const vn = regions.find((r) => r.countries?.some((c) => c.iso_2 === "vn")) ?? regions[0];
  if (!vn) throw new Error("Medusa chưa có region nào — hãy chạy migrate/seed ở backend.");
  return vn;
}

async function listRaw(): Promise<HttpTypes.StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const region = await getRegion();
  const { products } = await sdk.store.product.list({ region_id: region.id, fields: PRODUCT_FIELDS, limit: 100 });
  return products;
}

const optionValue = (v: HttpTypes.StoreProductVariant, title: string) =>
  v.options?.find((o) => o.option?.title === title)?.value ?? "";

const priceOf = (v: HttpTypes.StoreProductVariant) => Number(v.calculated_price?.calculated_amount ?? 0);

function toVariants(p: HttpTypes.StoreProduct) {
  return (p.variants ?? []).map((v) => ({
    id: v.id,
    size: optionValue(v, "Khối lượng"),
    grind: optionValue(v, "Cách xay"),
    origin: optionValue(v, "Vùng trồng") || undefined,
    price: priceOf(v),
  }));
}

const images = (p: HttpTypes.StoreProduct) => {
  const urls = (p.images ?? []).map((i) => i.url).filter(Boolean);
  return urls.length ? urls : p.thumbnail ? [p.thumbnail] : [];
};

function toProduct(p: HttpTypes.StoreProduct): Product {
  const m = (p.metadata ?? {}) as Record<string, unknown>;
  const variants = toVariants(p);
  const base = variants.find((v) => v.size === "250g" && v.grind === "Nguyên hạt") ?? variants[0];
  return {
    id: p.id,
    slug: p.handle,
    name: p.title,
    origin: String(m.origin ?? p.subtitle ?? ""),
    species: (m.species as Species) ?? "arabica",
    process: String(m.process ?? ""),
    altitude: String(m.altitude ?? ""),
    roast: (m.roast as Roast) ?? "medium",
    notes: Array.isArray(m.notes) ? (m.notes as string[]) : [],
    brew: Array.isArray(m.brew) ? (m.brew as string[]) : [],
    badge: typeof m.badge === "string" ? m.badge : undefined,
    popularity: Number(m.popularity ?? 99),
    description: p.description ?? "",
    images: images(p),
    packshot: packshotFor(p.handle),
    price: base?.price ?? 0,
    variants,
  };
}

/** Các sản phẩm cà phê (không gồm "Túi tự thiết kế"). */
export async function listProducts(): Promise<Product[]> {
  const raw = await listRaw();
  return raw.filter((p) => !(p.metadata as Record<string, unknown> | null)?.custom_bag).map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return (await listProducts()).find((p) => p.slug === slug);
}

/** Sản phẩm "Túi tự thiết kế" với đủ biến thể Vùng trồng × Khối lượng × Cách xay. */
export async function getBagProduct(): Promise<BagProduct | undefined> {
  const raw = (await listRaw()).find((p) => (p.metadata as Record<string, unknown> | null)?.custom_bag);
  if (!raw) return undefined;
  return { id: raw.id, name: raw.title, image: images(raw)[0] ?? "", variants: toVariants(raw) };
}
