import type { OrderEmailData, OrderEmailItem } from "./order-confirmation"

/** Giá trị tiền từ Medusa có thể là số hoặc BigNumber ({ numeric }). */
const num = (v: unknown): number => {
  if (v && typeof v === "object" && "numeric" in v) {
    return Number((v as { numeric: unknown }).numeric) || 0
  }
  return Number(v) || 0
}

const PROVIDER_METHOD: Record<string, string> = {
  pp_momo_momo: "momo",
  pp_vnpay_vnpay: "vnpay",
}

type Rec = Record<string, unknown>

/** Chuyển đơn hàng (kết quả query.graph) sang dữ liệu thuần cho mẫu email. */
export function toOrderEmailData(o: Rec): OrderEmailData {
  const meta = (o.metadata ?? {}) as Rec
  const items = ((o.items ?? []) as Rec[]).map(
    (i): OrderEmailItem => ({
      title: String(i.product_title ?? i.title ?? ""),
      variant: (i.variant_title as string | null) ?? null,
      quantity: num(i.quantity),
      unit_price: num(i.unit_price),
      total: num(i.total),
      thumbnail: (i.thumbnail as string | null) ?? null,
      metadata: (i.metadata as Rec | null) ?? null,
    })
  )
  const providers = ((o.payment_collections ?? []) as Rec[]).flatMap((pc) =>
    ((pc?.payment_sessions ?? []) as Rec[]).map((s) => String(s?.provider_id ?? ""))
  )
  const gateway = providers.map((p) => PROVIDER_METHOD[p]).find(Boolean)
  const a = (o.shipping_address ?? null) as OrderEmailData["shipping_address"]
  return {
    display_id: (o.display_id as number) ?? "",
    email: String(o.email ?? ""),
    created_at: (o.created_at as string) ?? null,
    item_total: num(o.item_total),
    shipping_total: num(o.shipping_total),
    discount_total: num(o.discount_total),
    total: num(o.total),
    items,
    shipping_address: a
      ? { first_name: a.first_name, last_name: a.last_name, phone: a.phone, address_1: a.address_1, address_2: a.address_2, city: a.city, province: a.province }
      : null,
    shipping_method: ((o.shipping_methods ?? []) as Rec[])[0]?.name as string | undefined,
    payment_method: gateway ?? (typeof meta.payment_method === "string" ? meta.payment_method : null),
    note: typeof meta.note === "string" && meta.note.trim() ? meta.note : null,
  }
}
