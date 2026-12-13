import type { Metadata } from "next";
import ShopGrid from "@/components/ShopGrid";
import { Deco } from "@/components/Scene";
import { listProducts } from "@/lib/data/products";

export const metadata: Metadata = {
  title: "Cửa hàng",
  description: "Cà phê specialty Arabica Cầu Đất, Robusta Đắk Lắk, Culi Gia Lai — rang mới mỗi tuần.",
};

export default async function ShopPage() {
  const products = await listProducts();
  return (
    <>
      {/* Banner: tiêu đề + cành cà phê 3D nằm ngang (header nằm đè lên như ảnh mẫu) */}
      <section className="relative -mt-[var(--header-h)] overflow-hidden bg-[linear-gradient(180deg,#f1eae2_0%,#f7f2ec_100%)] pt-[var(--header-h)]">
        <div aria-hidden className="pointer-events-none absolute inset-0 mx-auto max-w-[1600px]">
          <Deco name="coffee-branch" priority sizes="40vw" className="absolute top-[-12%] right-[-2%] w-[min(38vw,520px)] rotate-[-8deg] drop-shadow-[0_18px_22px_rgba(26,20,17,.22)] max-md:top-[30px] max-md:right-[-22%] max-md:w-[62vw] max-md:opacity-50" />
          <Deco name="bean-medium" sizes="80px" className="bob absolute top-[34%] right-[47%] w-[54px] max-md:hidden" style={{ ["--r" as string]: "-22deg" }} />
          <Deco name="bean-dark" sizes="80px" className="bob absolute top-[62%] right-[40%] w-[44px] max-md:hidden" style={{ ["--r" as string]: "28deg", ["--delay" as string]: "-2s" }} />
          <Deco name="bean-side" sizes="80px" className="bob absolute top-[20%] right-[36%] w-[50px] max-lg:hidden" style={{ ["--r" as string]: "12deg", ["--delay" as string]: "-4s" }} />
        </div>
        <div className="relative mx-auto max-w-[1440px] px-5 pt-4 pb-12 md:px-10 md:pb-16">
          <h1 className="text-[clamp(44px,6vw,84px)] leading-[1] font-semibold tracking-[-.02em]">
            Cửa hàng <span className="text-accent">Cà phê</span>
          </h1>
          <p className="mt-4 max-w-md text-[16px] text-fg2">Rang mới mỗi tuần tại Đà Lạt. Mỗi túi in ngày rang và mã lô để truy xuất nguồn gốc.</p>
        </div>
      </section>
      <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-14">
        <ShopGrid products={products} />
      </div>
    </>
  );
}
