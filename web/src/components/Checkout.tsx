"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { HttpTypes } from "@medusajs/types";
import { sdk } from "@/lib/medusa";
import { useCart, cartCount, lineVariant, useMounted } from "@/lib/cart";
import { FREE_SHIP, vnd } from "@/data/catalog";
import { PAYMENTS, PENDING_KEY, paymentLabel, type PaymentId, type PendingPayment } from "@/lib/payments";

const CITIES = ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Lâm Đồng", "Đắk Lắk", "Cần Thơ", "Hải Phòng", "Tỉnh/thành khác"];

type Form = { name: string; phone: string; email: string; address: string; city: string; note: string; payment: PaymentId; shipping: string };
type Errors = Partial<Record<keyof Form, string>>;
type Placed = { displayId: number; total: number; count: number; payment: string; email: string };

const PHONE_RE = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(f: Form): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Vui lòng nhập họ tên.";
  if (!PHONE_RE.test(f.phone.replace(/[\s.]/g, ""))) e.phone = "Số điện thoại chưa đúng (VD: 0901234567).";
  if (!EMAIL_RE.test(f.email)) e.email = "Nhập email để nhận xác nhận đơn hàng.";
  if (f.address.trim().length < 6) e.address = "Vui lòng nhập địa chỉ giao hàng.";
  if (!f.city) e.city = "Chọn tỉnh/thành.";
  if (!f.shipping) e.shipping = "Chọn cách giao hàng.";
  return e;
}

export default function Checkout() {
  const mounted = useMounted();
  const { cart, cartId, hydrate, refresh, reset } = useCart();
  const [form, setForm] = useState<Form>({ name: "", phone: "", email: "", address: "", city: "", note: "", payment: "cod", shipping: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [options, setOptions] = useState<HttpTypes.StoreCartShippingOption[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Placed | null>(null);
  // Cổng nào đã được cấu hình khoá ở backend (MoMo / VNPAY).
  const [gateways, setGateways] = useState<Record<string, boolean>>({});
  useEffect(() => {
    sdk.client.fetch<Record<string, boolean>>("/store/payment-gateways").then(setGateways).catch(() => setGateways({}));
  }, []);

  useEffect(() => { hydrate(); }, [hydrate]);

  // Lấy phương thức giao hàng (giá phụ thuộc tổng tiền hàng) mỗi khi giỏ thay đổi.
  const itemTotal = Number(cart?.item_total ?? 0);
  useEffect(() => {
    if (!cart?.id || !cart.items?.length) return;
    let alive = true;
    sdk.store.fulfillment.listCartOptions({ cart_id: cart.id }).then(({ shipping_options }) => {
      if (!alive) return;
      setOptions(shipping_options);
      setForm((f) => (f.shipping && shipping_options.some((o) => o.id === f.shipping) ? f : { ...f, shipping: shipping_options[0]?.id ?? "" }));
    }).catch(() => alive && setOptions([]));
    return () => { alive = false; };
  }, [cart?.id, cart?.items?.length, itemTotal]);

  if (!mounted || (cartId && !cart && !placed)) return <p className="py-20 text-center text-fg2">Đang tải giỏ hàng…</p>;

  if (placed) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center md:p-12">
        <p className="eyebrow">Đã đặt hàng</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Cảm ơn bạn!</h1>
        <p className="mt-3 text-fg2">Đơn hàng <b>#{placed.displayId}</b> · {placed.count} sản phẩm · <b>{vnd(placed.total)}</b></p>
        <p className="mt-1 text-sm text-fg2">Thanh toán: {paymentLabel(placed.payment)}</p>
        <p className="mx-auto mt-5 max-w-md text-sm text-fg2">
          Email xác nhận đơn hàng sẽ được gửi tới <b>{placed.email}</b>. Alpha Coffee sẽ gọi xác nhận trong giờ làm việc.
        </p>
        <Link href="/cua-hang" className="btn btn-primary mt-6">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  const items = cart?.items ?? [];
  if (!items.length) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center md:p-12">
        <h1 className="text-3xl font-semibold">Giỏ hàng đang trống</h1>
        <p className="mt-2 text-fg2">Ghé cửa hàng chọn một túi cà phê rang mới nhé.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="btn">Trang chủ</Link>
          <Link href="/cua-hang" className="btn btn-primary">Cửa hàng</Link>
        </div>
      </div>
    );
  }

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const selected = options.find((o) => o.id === form.shipping);
  const shipping = Number(selected?.amount ?? 0);
  const total = itemTotal + shipping;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    if (!cart) return;
    setSubmitting(true);
    try {
      const address = {
        first_name: form.name.trim(),
        last_name: "",
        phone: form.phone.replace(/[\s.]/g, ""),
        address_1: form.address.trim(),
        city: form.city,
        province: form.city,
        country_code: "vn",
      };
      // 1. Thông tin khách + địa chỉ + ghi chú
      await sdk.store.cart.update(cart.id, {
        email: form.email.trim(),
        shipping_address: address,
        billing_address: address,
        metadata: { payment_method: form.payment, note: form.note.trim() },
      });
      // 2. Phương thức giao hàng
      const { cart: withShipping } = await sdk.store.cart.addShippingMethod(cart.id, { option_id: form.shipping });
      // 3. Phiên thanh toán
      const method = PAYMENTS.find((p) => p.id === form.payment)!;
      const { payment_collection } = await sdk.store.payment.initiatePaymentSession(withShipping, { provider_id: method.provider });
      if (method.gateway) {
        // MoMo / VNPAY: chuyển khách sang cổng; đơn được tạo khi khách quay về /thanh-toan/ket-qua (hoặc qua IPN).
        const session = payment_collection.payment_sessions?.find((s) => s.provider_id === method.provider);
        const url = (session?.data as Record<string, unknown> | undefined)?.payment_url;
        if (typeof url !== "string") throw new Error("Không tạo được liên kết thanh toán. Vui lòng thử lại.");
        const pending: PendingPayment = { cartId: cart.id, method: method.id, email: form.email.trim(), count: cartCount(cart) };
        sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
        window.location.assign(url);
        return;
      }
      // 4. COD / chuyển khoản: hoàn tất ngay -> tạo đơn hàng
      const result = await sdk.store.cart.complete(cart.id);
      if (result.type !== "order") throw new Error(result.error?.message ?? "Không hoàn tất được đơn hàng.");
      setPlaced({ displayId: result.order.display_id ?? 0, total: Number(result.order.total), count: cartCount(cart), payment: form.payment, email: form.email.trim() });
      reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Có lỗi xảy ra, vui lòng thử lại.");
      await refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`f-${k}`} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={`f-${k}`} className="field" value={form[k]} onChange={(e) => set(k, e.target.value as never)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...props} />
      {errors[k] && <p id={`e-${k}`} className="mt-1 text-sm text-danger">{errors[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-8 lg:grid-cols-[1.2fr_.8fr]">
      <div className="grid gap-6">
        <h2 className="text-xl font-semibold">Thông tin giao hàng</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {field("name", "Họ và tên *", { autoComplete: "name" })}
          {field("phone", "Số điện thoại *", { autoComplete: "tel", inputMode: "tel" })}
        </div>
        {field("email", "Email *", { autoComplete: "email", type: "email" })}
        {field("address", "Địa chỉ (số nhà, đường, phường/xã) *", { autoComplete: "street-address" })}
        <div>
          <label htmlFor="f-city" className="mb-1.5 block text-sm font-medium">Tỉnh / thành phố *</label>
          <select id="f-city" className="field" value={form.city} onChange={(e) => set("city", e.target.value)} aria-invalid={!!errors.city}>
            <option value="">— Chọn —</option>
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {errors.city && <p className="mt-1 text-sm text-danger">{errors.city}</p>}
        </div>
        <div>
          <label htmlFor="f-note" className="mb-1.5 block text-sm font-medium">Ghi chú</label>
          <textarea id="f-note" className="field min-h-20" value={form.note} onChange={(e) => set("note", e.target.value)} placeholder="Giờ nhận hàng, xay theo yêu cầu…" />
        </div>

        <fieldset id="f-shipping" tabIndex={-1}>
          <legend className="mb-3 pt-4 text-xl font-semibold">Giao hàng</legend>
          <div className="grid gap-2.5">
            {options.length === 0 && <p className="text-sm text-fg3">Đang tải phương thức giao hàng…</p>}
            {options.map((o) => (
              <label key={o.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${form.shipping === o.id ? "border-fg bg-surface ring-1 ring-fg" : "border-line bg-surface hover:border-fg3"}`}>
                <input type="radio" name="shipping" className="mt-1 h-4 w-4 accent-[#1c1917]" checked={form.shipping === o.id} onChange={() => set("shipping", o.id)} />
                <span className="flex-1"><span className="block font-medium">{o.name}</span><span className="text-sm text-fg2">{o.type?.description}</span></span>
                <span className="font-medium">{Number(o.amount) === 0 ? "Miễn phí" : vnd(Number(o.amount))}</span>
              </label>
            ))}
          </div>
          {errors.shipping && <p className="mt-1 text-sm text-danger">{errors.shipping}</p>}
        </fieldset>

        <fieldset>
          <legend className="mb-3 pt-4 text-xl font-semibold">Thanh toán</legend>
          <div className="grid gap-2.5">
            {PAYMENTS.map((p) => {
              const available = !p.gateway || gateways[p.id];
              return available ? (
                <label key={p.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${form.payment === p.id ? "border-fg bg-surface ring-1 ring-fg" : "border-line bg-surface hover:border-fg3"}`}>
                  <input type="radio" name="payment" className="mt-1 h-4 w-4 accent-[#1c1917]" checked={form.payment === p.id} onChange={() => set("payment", p.id)} />
                  <span><span className="block font-medium">{p.label}</span><span className="text-sm text-fg2">{p.note}</span></span>
                </label>
              ) : (
                <div key={p.id} className="flex items-center justify-between rounded-2xl border border-dashed border-line p-3.5 text-fg3">
                  <span>{p.label}</span><span className="text-xs">Sắp có</span>
                </div>
              );
            })}
          </div>
        </fieldset>
      </div>

      <aside className="rounded-3xl bg-muted p-6 md:p-8 lg:sticky lg:top-24">
        <h2 className="mb-4 text-xl font-semibold">Đơn hàng ({cartCount(cart)})</h2>
        <ul className="divide-y divide-line">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3 py-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface">
                {i.thumbnail && <Image src={i.thumbnail} alt="" fill sizes="56px" className="object-cover" />}
                <span className="absolute top-1 right-1 grid h-5 min-w-5 place-items-center rounded-full bg-fg px-1 text-[11px] text-white">{i.quantity}</span>
              </div>
              <div className="min-w-0 flex-1"><p className="truncate font-medium">{i.product_title}</p><p className="truncate text-[13px] text-fg2">{lineVariant(i)}</p></div>
              <span className="font-medium">{vnd(Number(i.subtotal ?? i.unit_price * i.quantity))}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid gap-2 border-t border-line pt-4 text-[15px]">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{vnd(itemTotal)}</dd></div>
          <div className="flex justify-between"><dt>Phí giao hàng</dt><dd>{selected ? (shipping ? vnd(shipping) : "Miễn phí") : "—"}</dd></div>
          {itemTotal < FREE_SHIP && <p className="text-xs text-fg2">Giao tiêu chuẩn miễn phí cho đơn từ {vnd(FREE_SHIP)}.</p>}
          <div className="mt-2 flex justify-between border-t border-line pt-4 text-xl font-semibold"><dt>Tổng</dt><dd>{vnd(total)}</dd></div>
        </dl>
        {serverError && <p role="alert" className="mt-4 rounded-xl border border-danger/30 bg-white p-3 text-sm text-danger">{serverError}</p>}
        <button type="submit" className="btn btn-primary btn-lg mt-6 w-full" disabled={submitting}>
          {submitting ? "Đang xử lý…" : PAYMENTS.find((p) => p.id === form.payment)?.gateway ? `Thanh toán qua ${form.payment === "momo" ? "MoMo" : "VNPAY"}` : "Đặt hàng"}
        </button>
        <p className="mt-3 text-center text-xs text-fg3">Giá đã gồm VAT. Đơn được lưu trong hệ thống Alpha Coffee.</p>
      </aside>
    </form>
  );
}
