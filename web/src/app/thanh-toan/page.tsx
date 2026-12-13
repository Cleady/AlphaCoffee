import type { Metadata } from "next";
import Checkout from "@/components/Checkout";

export const metadata: Metadata = { title: "Thanh toán", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-7 md:py-14">
      <h1 className="mb-8 text-[clamp(34px,4.5vw,56px)] leading-none font-semibold tracking-tight">Thanh toán</h1>
      <Checkout />
    </div>
  );
}
