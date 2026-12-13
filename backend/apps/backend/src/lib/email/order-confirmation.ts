/**
 * Mẫu email xác nhận đơn hàng Alpha Coffee (HTML dạng bảng + inline CSS để hiển thị tốt
 * trên Gmail/Outlook, kèm bản text thuần). Hàm thuần: không gọi mạng, không đọc cấu hình.
 */

export type OrderEmailItem = {
  title: string
  variant?: string | null
  quantity: number
  unit_price: number
  total?: number | null
  thumbnail?: string | null
  metadata?: Record<string, unknown> | null
}

export type OrderEmailData = {
  display_id: number | string
  email: string
  created_at?: string | Date | null
  item_total: number
  shipping_total: number
  discount_total?: number | null
  total: number
  items: OrderEmailItem[]
  shipping_address?: {
    first_name?: string | null
    last_name?: string | null
    phone?: string | null
    address_1?: string | null
    address_2?: string | null
    city?: string | null
    province?: string | null
  } | null
  shipping_method?: string | null
  /** cod | bank | momo | vnpay */
  payment_method?: string | null
  note?: string | null
}

export type OrderEmailOptions = {
  storefrontUrl: string
  supportPhone?: string
  supportEmail?: string
  /** Thông tin chuyển khoản, hiện khi khách chọn "Chuyển khoản ngân hàng". */
  bankInfo?: string
}

const COLORS = { cream: "#f5f5f4", card: "#ffffff", ink: "#1c1917", sub: "#57534e", line: "#e7e5e4", muted: "#f3f2f0" }

const PAYMENT_LABEL: Record<string, string> = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank: "Chuyển khoản ngân hàng",
  momo: "Ví MoMo (đã thanh toán)",
  vnpay: "VNPAY (đã thanh toán)",
}

export function escapeHtml(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export const vnd = (v: number) => `${Math.round(Number(v) || 0).toLocaleString("vi-VN")}đ`

const variantLine = (i: OrderEmailItem) =>
  [i.variant?.replaceAll(" / ", " · "), i.metadata?.roast_name].filter(Boolean).join(" · ")

const fullName = (a: OrderEmailData["shipping_address"]) =>
  [a?.first_name, a?.last_name].filter(Boolean).join(" ").trim()

const addressLine = (a: OrderEmailData["shipping_address"]) => {
  const parts = [a?.address_1, a?.address_2, a?.city]
  if (a?.province && a.province !== a.city) {
    parts.push(a.province)
  }
  return parts.filter(Boolean).join(", ")
}

const safeUrl = (u?: string | null) => (u && /^https?:\/\//i.test(u) ? u : "")

/** Ảnh Pexels: dùng bản nhỏ cho email (ô hiển thị 56px). */
const thumb = (u?: string | null) =>
  safeUrl(u).replace(/^(https:\/\/images\.pexels\.com\/.*[?&]w=)\d+/, "$1160")

export function renderOrderConfirmation(order: OrderEmailData, opts: OrderEmailOptions) {
  const id = String(order.display_id)
  const method = order.payment_method ?? ""
  const paymentLabel = PAYMENT_LABEL[method] ?? "Thanh toán thủ công"
  const subject = `Alpha Coffee — Xác nhận đơn hàng #${id}`
  const name = fullName(order.shipping_address) || "bạn"
  const shippingFee = order.shipping_total > 0 ? vnd(order.shipping_total) : "Miễn phí"
  const c = COLORS

  const itemsHtml = order.items
    .map((i) => {
      const img = thumb(i.thumbnail)
      return `<tr>
        <td style="padding:12px 0;border-bottom:1px solid ${c.line};width:64px;vertical-align:top">
          ${img ? `<img src="${escapeHtml(img)}" width="56" height="56" alt="" style="display:block;width:56px;height:56px;object-fit:cover;border-radius:12px;background:${c.muted}">` : ""}
        </td>
        <td style="padding:12px 12px;border-bottom:1px solid ${c.line};vertical-align:top">
          <div style="font-weight:600;font-size:15px">${escapeHtml(i.title)}</div>
          <div style="font-size:13px;color:${c.sub}">${escapeHtml(variantLine(i))} · SL ${escapeHtml(i.quantity)}</div>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid ${c.line};text-align:right;vertical-align:top;font-weight:600;white-space:nowrap">
          ${vnd(i.total ?? i.unit_price * i.quantity)}
        </td>
      </tr>`
    })
    .join("")

  const paymentNote =
    method === "bank"
      ? opts.bankInfo
        ? `<p style="margin:8px 0 0;font-size:14px">Thông tin chuyển khoản (nội dung: <b>AC${escapeHtml(id)}</b>):<br>${escapeHtml(opts.bankInfo).replace(/\n/g, "<br>")}</p>`
        : `<p style="margin:8px 0 0;font-size:14px">Alpha Coffee sẽ liên hệ gửi thông tin chuyển khoản. Nội dung chuyển khoản: <b>AC${escapeHtml(id)}</b>.</p>`
      : method === "cod"
        ? `<p style="margin:8px 0 0;font-size:14px">Vui lòng chuẩn bị <b>${vnd(order.total)}</b> khi nhận hàng.</p>`
        : ""

  const contact = [opts.supportPhone && `Hotline ${escapeHtml(opts.supportPhone)}`, opts.supportEmail && escapeHtml(opts.supportEmail)]
    .filter(Boolean)
    .join(" · ")

  const shop = escapeHtml(safeUrl(opts.storefrontUrl) || "#")

  const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:${c.cream};color:${c.ink};font-family:'Be Vietnam Pro',Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">Cảm ơn ${escapeHtml(name)}! Đơn #${escapeHtml(id)} — ${vnd(order.total)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.cream}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
  <tr><td style="padding:0 4px 16px;font-weight:600;font-size:18px;letter-spacing:-.01em;color:#1c1917">ALPHA COFFEE</td></tr>
  <tr><td style="background:${c.card};border:1px solid ${c.line};border-radius:20px;padding:32px">
    <div style="font-size:12px;letter-spacing:.16em;color:${c.sub}">ĐÃ NHẬN ĐƠN HÀNG</div>
    <h1 style="margin:16px 0 6px;font-size:28px;line-height:1.2;font-weight:600;letter-spacing:-.02em">Cảm ơn ${escapeHtml(name)}!</h1>
    <p style="margin:0;font-size:15px;line-height:1.6">Đơn hàng <b>#${escapeHtml(id)}</b> đã được ghi nhận. Mẻ cà phê của bạn sẽ được rang mới và giao trong 2–4 ngày.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px">${itemsHtml}</table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;font-size:15px">
      <tr><td style="padding:3px 0">Tạm tính</td><td style="text-align:right">${vnd(order.item_total)}</td></tr>
      ${order.discount_total ? `<tr><td style="padding:3px 0">Giảm giá</td><td style="text-align:right">−${vnd(order.discount_total)}</td></tr>` : ""}
      <tr><td style="padding:3px 0">Giao hàng${order.shipping_method ? ` (${escapeHtml(order.shipping_method)})` : ""}</td><td style="text-align:right">${shippingFee}</td></tr>
      <tr><td style="padding:10px 0 0;font-size:19px;font-weight:600;border-top:1px solid ${c.line}">Tổng cộng</td><td style="padding:10px 0 0;text-align:right;font-size:19px;font-weight:600;border-top:1px solid ${c.line}">${vnd(order.total)}</td></tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px"><tr>
      <td style="vertical-align:top;padding:14px;background:${c.muted};border-radius:14px">
        <div style="font-size:12px;letter-spacing:.14em;color:${c.sub}">GIAO ĐẾN</div>
        <div style="margin-top:6px;font-size:14px;line-height:1.55"><b>${escapeHtml(fullName(order.shipping_address))}</b> · ${escapeHtml(order.shipping_address?.phone)}<br>${escapeHtml(addressLine(order.shipping_address))}</div>
        ${order.note ? `<div style="margin-top:8px;font-size:13px"><b>Ghi chú:</b> ${escapeHtml(order.note)}</div>` : ""}
      </td>
    </tr><tr><td style="height:12px"></td></tr><tr>
      <td style="vertical-align:top;padding:14px;background:${c.muted};border-radius:14px">
        <div style="font-size:12px;letter-spacing:.14em;color:${c.sub}">THANH TOÁN</div>
        <div style="margin-top:6px;font-size:14px"><b>${escapeHtml(paymentLabel)}</b></div>
        ${paymentNote}
      </td>
    </tr></table>

    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px"><tr><td style="background:${c.ink};border-radius:999px">
      <a href="${shop}" style="display:inline-block;padding:12px 24px;color:#ffffff;font-weight:500;text-decoration:none">Ghé lại Alpha Coffee →</a>
    </td></tr></table>
  </td></tr>
  <tr><td style="padding:18px 6px;font-size:12px;line-height:1.6;text-align:center;color:${c.sub}">
    FROM CHERRY TO CUP — A JOURNEY OF QUALITY.<br>
    Bạn nhận email này vì đã đặt hàng tại Alpha Coffee bằng địa chỉ ${escapeHtml(order.email)}.${contact ? `<br>${contact}` : ""}
  </td></tr>
</table></td></tr></table></body></html>`

  const text = [
    `ALPHA COFFEE — Xác nhận đơn hàng #${id}`,
    "",
    `Cảm ơn ${name}! Đơn hàng #${id} đã được ghi nhận.`,
    "",
    ...order.items.map((i) => `- ${i.title} (${variantLine(i)}) x${i.quantity}: ${vnd(i.total ?? i.unit_price * i.quantity)}`),
    "",
    `Tạm tính: ${vnd(order.item_total)}`,
    ...(order.discount_total ? [`Giảm giá: -${vnd(order.discount_total)}`] : []),
    `Giao hàng${order.shipping_method ? ` (${order.shipping_method})` : ""}: ${shippingFee}`,
    `Tổng cộng: ${vnd(order.total)}`,
    "",
    `Giao đến: ${fullName(order.shipping_address)} · ${order.shipping_address?.phone ?? ""}`,
    addressLine(order.shipping_address),
    ...(order.note ? [`Ghi chú: ${order.note}`] : []),
    "",
    `Thanh toán: ${paymentLabel}`,
    ...(method === "bank" ? [opts.bankInfo ? `Chuyển khoản (nội dung AC${id}):\n${opts.bankInfo}` : `Nội dung chuyển khoản: AC${id}`] : []),
    ...(method === "cod" ? [`Vui lòng chuẩn bị ${vnd(order.total)} khi nhận hàng.`] : []),
    "",
    opts.storefrontUrl,
  ].join("\n")

  return { subject, html, text }
}
