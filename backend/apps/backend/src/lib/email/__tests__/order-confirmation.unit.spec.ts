import { describe, expect, it } from "@jest/globals"
import { escapeHtml, renderOrderConfirmation, vnd, type OrderEmailData } from "../order-confirmation"
import { toOrderEmailData } from "../order-email-data"

const order: OrderEmailData = {
  display_id: 12,
  email: "khach@example.com",
  item_total: 409000,
  shipping_total: 0,
  total: 409000,
  items: [
    { title: "Túi tự thiết kế", variant: "Cầu Đất / 500g / Phin", quantity: 1, unit_price: 409000, total: 409000, thumbnail: "https://images.pexels.com/photos/1/a.jpeg", metadata: { roast_name: "Rang đậm" } },
  ],
  shipping_address: { first_name: "Nguyễn Văn A", phone: "0901234567", address_1: "12 Đường B", city: "Lâm Đồng", province: "Lâm Đồng" },
  shipping_method: "Giao tiêu chuẩn",
  payment_method: "cod",
  note: null,
}
const opts = { storefrontUrl: "http://localhost:3000" }

describe("email xác nhận đơn hàng", () => {
  it("tiêu đề, mã đơn, sản phẩm, mức rang và tổng tiền", () => {
    const m = renderOrderConfirmation(order, opts)
    expect(m.subject).toBe("Alpha Coffee — Xác nhận đơn hàng #12")
    expect(m.html).toContain("#12")
    expect(m.html).toContain("Cầu Đất · 500g · Phin · Rang đậm")
    expect(m.html).toContain(vnd(409000))
    expect(m.html).toContain("Miễn phí")
    expect(m.text).toContain("Tổng cộng: 409.000đ")
    expect(m.text).toContain("Vui lòng chuẩn bị 409.000đ khi nhận hàng.")
  })

  it("escape dữ liệu khách nhập (không chèn được HTML)", () => {
    const m = renderOrderConfirmation(
      { ...order, note: `<script>alert(1)</script>`, shipping_address: { ...order.shipping_address, first_name: `"><img src=x onerror=alert(1)>` } },
      opts
    )
    expect(m.html).not.toContain("<script>")
    expect(m.html).not.toContain("<img src=x")
    expect(m.html).toContain("&lt;script&gt;")
    expect(escapeHtml(`a&b<"'>`)).toBe("a&amp;b&lt;&quot;&#39;&gt;")
  })

  it("bỏ ảnh không phải http(s)", () => {
    const m = renderOrderConfirmation({ ...order, items: [{ ...order.items[0], thumbnail: "javascript:alert(1)" }] }, opts)
    expect(m.html).not.toContain("javascript:")
  })

  it("chuyển khoản: hiện nội dung chuyển khoản và thông tin ngân hàng nếu có", () => {
    const m = renderOrderConfirmation({ ...order, payment_method: "bank" }, { ...opts, bankInfo: "VCB 0123456789\nCONG TY ALPHA" })
    expect(m.html).toContain("AC12")
    expect(m.html).toContain("VCB 0123456789<br>CONG TY ALPHA")
  })

  it("MoMo/VNPAY: ghi đã thanh toán", () => {
    expect(renderOrderConfirmation({ ...order, payment_method: "momo" }, opts).html).toContain("Ví MoMo (đã thanh toán)")
    expect(renderOrderConfirmation({ ...order, payment_method: "vnpay" }, opts).text).toContain("VNPAY (đã thanh toán)")
  })
})

describe("toOrderEmailData", () => {
  it("đọc BigNumber, phương thức thanh toán theo provider và ghi chú", () => {
    const d = toOrderEmailData({
      display_id: 7,
      email: "a@b.vn",
      item_total: { numeric: 352000 },
      shipping_total: 0,
      total: { numeric: 352000 },
      metadata: { payment_method: "momo", note: "  giao giờ hành chính " },
      items: [{ product_title: "Robusta Honey", variant_title: "500g / Phin", quantity: 1, unit_price: 352000, total: { numeric: 352000 } }],
      shipping_methods: [{ name: "Giao tiêu chuẩn" }],
      payment_collections: [{ payment_sessions: [{ provider_id: "pp_vnpay_vnpay" }] }],
    })
    expect(d.total).toBe(352000)
    expect(d.items[0].total).toBe(352000)
    expect(d.payment_method).toBe("vnpay") // provider thật được ưu tiên hơn metadata
    expect(d.shipping_method).toBe("Giao tiêu chuẩn")
    expect(d.note).toBe("  giao giờ hành chính ")
  })

  it("COD/chuyển khoản lấy từ metadata", () => {
    const d = toOrderEmailData({ metadata: { payment_method: "bank" }, payment_collections: [{ payment_sessions: [{ provider_id: "pp_system_default" }] }] })
    expect(d.payment_method).toBe("bank")
  })
})
