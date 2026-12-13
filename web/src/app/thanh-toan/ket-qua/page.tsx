import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentResult from "@/components/PaymentResult";

export const metadata: Metadata = { title: "Kết quả thanh toán", robots: { index: false } };

export default function PaymentResultPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-7 md:py-20">
      <Suspense fallback={<p className="py-20 text-center font-semibold">Đang tải…</p>}>
        <PaymentResult />
      </Suspense>
    </div>
  );
}
