import type { Metadata } from "next";
import { Be_Vietnam_Pro, Playfair_Display } from "next/font/google";
import { Header, Footer, CartDrawer, Toast } from "@/components/SiteChrome";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "Alpha Coffee — From Cherry to Cup", template: "%s · Alpha Coffee" },
  description: "Cà phê specialty Lâm Đồng & Đắk Lắk. Tự tay thu hoạch và rang mẻ cà phê của bạn trong xưởng rang 3D.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // suppressHydrationWarning: tiện ích trình duyệt (vd. Grammarly) và Lenis tự thêm thuộc tính/class vào <html>, <body>
  return (
    <html lang="vi" className={`${beVietnam.variable} ${playfair.variable} h-full`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col font-sans" suppressHydrationWarning>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
        <Toast />
        <SmoothScroll />
      </body>
    </html>
  );
}
