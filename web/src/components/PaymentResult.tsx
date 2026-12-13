"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { sdk } from "@/lib/medusa";
import { useCart } from "@/lib/cart";
import { vnd } from "@/data/catalog";
import { PENDING_KEY, paymentLabel, type PendingPayment } from "@/lib/payments";

type Result =
  | { kind: "success"; displayId: number; total: number }
  | { kind: "failed"; message: string };

const noop = () => () => {};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Khách quay về từ MoMo/VNPAY. Không dựa vào tham số trên URL để quyết định thành công:
 * gọi hoàn tất giỏ hàng -> backend tự tra cứu trạng thái thật tại cổng thanh toán.
 */
export default function PaymentResult() {
  const params = useSearchParams();
  const reset = useCart((s) => s.reset);
  const pendingRaw = useSyncExternalStore(noop, () => sessionStorage.getItem(PENDING_KEY), () => undefined);
  const pending: PendingPayment | null = pendingRaw ? JSON.parse(pendingRaw) : null;
  const [result, setResult] = useState<Result | null>(null);

  // MoMo resultCode 1006 / VNPAY vnp_ResponseCode 24: khách chủ động huỷ.
  const cancelled = params.get("resultCode") === "1006" || params.get("vnp_ResponseCode") === "24";
  const cartId = pending?.cartId;

  useEffect(() => {
    if (!cartId || cancelled) return;
    let alive = true;
    (async () => {
      for (let attempt = 0; attempt < 5 && alive; attempt++) {
        try {
          const res = await sdk.store.cart.complete(cartId);
          if (res.type === "order") {
            sessionStorage.removeItem(PENDING_KEY);
            reset();
            if (alive) setResult({ kind: "success", displayId: res.order.display_id ?? 0, total: Number(res.order.total) });
            return;
          }
          console.warn("[thanh-toan] complete:", res.error?.message);
        } catch (e) {
          console.warn("[thanh-toan] complete:", e instanceof Error ? e.message : e);
        }
        await sleep(2500); // cổng có thể xác nhận chậm vài giây
      }
      if (alive) setResult({ kind: "failed", message: "Cổng thanh toán chưa xác nhận giao dịch này (chưa thanh toán, bị huỷ hoặc thất bại)." });
    })();
    return () => { alive = false; };
  }, [cartId, cancelled, reset]);

  if (pendingRaw === undefined) return <Checking />;

  if (result?.kind === "success") {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center md:p-12">
        <p className="eyebrow">Thanh toán thành công</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Cảm ơn bạn!</h1>
        <p className="mt-3 text-fg2">Đơn hàng <b>#{result.displayId}</b> · {pending?.count ?? ""} sản phẩm · <b>{vnd(result.total)}</b></p>
        <p className="mt-1 text-sm text-fg2">Đã thanh toán qua {paymentLabel(pending?.method ?? "")}.</p>
        {pending?.email && <p className="mt-3 text-sm text-fg2">Email xác nhận sẽ được gửi tới <b>{pending.email}</b>.</p>}
        <Link href="/cua-hang" className="btn btn-primary mt-6">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  if (!pending) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center md:p-12">
        <h1 className="text-3xl font-semibold">Không tìm thấy giao dịch đang chờ</h1>
        <p className="mt-2 text-fg2">Nếu bạn đã thanh toán, đơn hàng vẫn được ghi nhận khi cổng thanh toán gửi xác nhận cho cửa hàng.</p>
        <Link href="/cua-hang" className="btn btn-primary mt-6">Về cửa hàng</Link>
      </div>
    );
  }

  if (cancelled || result?.kind === "failed") {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center md:p-12">
        <p className="eyebrow">Chưa thanh toán</p>
        <h1 className="mt-4 text-3xl font-semibold">{cancelled ? "Bạn đã huỷ thanh toán" : "Thanh toán chưa thành công"}</h1>
        {!cancelled && <p className="mt-2 text-sm font-semibold opacity-80">{result?.kind === "failed" ? result.message : ""}</p>}
        <p className="mt-3 text-fg2">Giỏ hàng của bạn vẫn được giữ nguyên. Bạn có thể thử lại hoặc chọn hình thức khác.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/thanh-toan" className="btn btn-primary">Thử lại</Link>
          <Link href="/cua-hang" className="btn">Về cửa hàng</Link>
        </div>
      </div>
    );
  }

  return <Checking method={paymentLabel(pending.method)} />;
}

function Checking({ method }: { method?: string }) {
  return (
    <div className="card mx-auto max-w-xl p-10 text-center md:p-12" aria-busy="true">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-line border-t-fg" />
      <h1 className="mt-5 text-2xl font-semibold">Đang xác nhận thanh toán…</h1>
      {method && <p className="mt-2 text-fg2">Cửa hàng đang kiểm tra giao dịch {method} của bạn.</p>}
    </div>
  );
}
