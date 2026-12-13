import Image from "next/image";
import Link from "next/link";
import StepsCarousel from "@/components/StepsCarousel";
import BagDesigner from "@/components/BagDesigner";
import ProductCard from "@/components/ProductCard";
import { Deco } from "@/components/Scene";
import HeroBeans from "@/components/HeroBeans";
import RoastFilm from "@/components/RoastFilm";
import { roastVideo } from "@/lib/data/assets";
import { photo } from "@/data/catalog";
import { getBagProduct, listProducts } from "@/lib/data/products";

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const TRUST = [
  {
    t: "100%",
    d: "Trái chín chọn lọc",
    icon: <path d="M20 4C9 4 4 10 4 18c0 .7.1 1.4.2 2C6 13 11 9 16 8c-5 3-8 7-9.5 12h1.7C11 15 15 12 20 11V4Z" fill="currentColor" stroke="none" />,
  },
  {
    t: "Giao nhanh",
    d: "Toàn quốc",
    icon: (
      <>
        <path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8z" />
        <circle cx="6.5" cy="17.5" r="1.8" fill="currentColor" />
        <circle cx="17" cy="17.5" r="1.8" fill="currentColor" />
      </>
    ),
  },
  {
    t: "Thanh toán",
    d: "MoMo · VNPAY · COD",
    icon: <path d="M12 2.5 4.5 5.5v6c0 4.6 3.1 8.6 7.5 10 4.4-1.4 7.5-5.4 7.5-10v-6L12 2.5Zm-1.3 13.2-3.6-3.6 1.4-1.4 2.2 2.2 4.8-4.8 1.4 1.4-6.2 6.2Z" fill="currentColor" stroke="none" />,
  },
];

/** Hạt lơ lửng cho màn hình nhỏ — toạ độ theo % khung ảnh 1672×941. Màn lớn dùng <HeroBeans/>. */
const FLOAT_BEANS = [
  { name: "bean-medium", x: 34, y: 4, w: 3.6, r: -24, d: 7.5 },
  { name: "bean-back", x: 50, y: -4, w: 2.4, r: 18, d: 6.5 },
  { name: "bean-dark", x: 61, y: 3, w: 2.6, r: 32, d: 8 },
  { name: "bean-side", x: 27, y: 52, w: 3.4, r: 8, d: 7 },
  { name: "bean-light", x: 97, y: 30, w: 2.5, r: -30, d: 6.8 },
] as const;

function Steam() {
  return (
    <>
      <Deco name="roaster-steam" sizes="120px" className="steam absolute top-[30%] left-[80%] w-[4.6%]" style={{ ["--o" as string]: 0.55 }} />
      <Deco name="roaster-steam" sizes="120px" className="steam absolute top-[27%] left-[83.5%] w-[3.6%] -scale-x-100" style={{ ["--o" as string]: 0.4, ["--delay" as string]: "2.6s" }} />
    </>
  );
}

/** Màn lớn: khung theo đúng ảnh thiết kế 1672×941 — mảng cong, máy rang và hạt cùng hệ toạ độ. */
function HeroArtDesktop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 max-lg:hidden">
      {/* Khối ảnh neo mép phải (khung 1672×941 thiết kế). Màn rộng hơn tỷ lệ thiết kế thì phần dư nằm giữa chữ và ảnh. */}
      <div className="absolute inset-y-0 right-0 w-[calc(var(--u)*1672)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG vector nền, không cần tối ưu */}
        <img src="/images/scene/home-espresso-curve.svg" alt="" className="absolute inset-0 h-full w-full" />
        {/* Máy rang + bao + cành: ảnh gốc bị cắt ở mép phải nên áp sát mép; đáy mờ dần để không lộ vết cắt.
            Rộng 1321 px thiết kế; cửa sổ càng rộng hơn tỷ lệ thiết kế thì ảnh càng to ra (lấy 80% phần dư), tối đa 1600. */}
        <div className="absolute top-[calc(var(--u)*19)] right-0 aspect-[1672/941] w-[min(calc(var(--u)*1321_+_(100vw_-_var(--u)*1672)*0.8),calc(var(--u)*1600))] [mask-image:linear-gradient(to_bottom,#000_80%,transparent_98%)]">
          <Deco name="hero-composite" priority sizes="80vw" className="absolute inset-0 h-full w-full" />
          <Steam />
        </div>
        <HeroBeans side="right" />
        {/* Cuộn để khám phá: bên phải hàng thẻ, trên mảng tối */}
        <div className="absolute top-[calc(var(--u)*728)] left-[calc(var(--u)*1460)] flex w-[calc(var(--u)*106)] flex-col items-center gap-[calc(var(--u)*12)] text-center text-[max(11px,calc(var(--u)*13))] leading-tight text-white/90">
          <span>
            Cuộn để
            <br />
            khám phá
          </span>
          <span className="h-[calc(var(--u)*40)] w-px bg-white/50" />
          <span className="grid h-[calc(var(--u)*34)] w-[calc(var(--u)*22)] place-items-start justify-center rounded-full border border-white/60 pt-[calc(var(--u)*6)]">
            <span className="h-[calc(var(--u)*6)] w-[calc(var(--u)*3)] animate-bounce rounded-full bg-white/80" />
          </span>
        </div>
      </div>
      {/* Hạt bên trái đi theo khối chữ (neo mép trái) */}
      <div className="absolute inset-y-0 left-0 w-[calc(var(--u)*1672)]">
        <HeroBeans side="left" />
      </div>
    </div>
  );
}

/** Màn nhỏ: ảnh đặt dưới chữ, cắt bớt mép trái. */
function HeroArtMobile() {
  return (
    <div aria-hidden className="pointer-events-none relative h-[340px] overflow-hidden sm:h-[440px] lg:hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG vector nền, không cần tối ưu */}
      <img src="/images/scene/home-espresso-curve.svg" alt="" className="absolute inset-y-0 right-0 aspect-[1672/941] h-full max-w-none" />
      <div className="absolute right-[-18%] bottom-0 aspect-[1672/941] h-[96%]">
        <Deco name="hero-composite" sizes="180vw" className="absolute inset-0 h-full w-full" />
        <Steam />
        {FLOAT_BEANS.map((b, i) => (
          <div key={i} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%` }}>
            <Deco name={b.name} sizes="80px" className="bob w-full drop-shadow-[0_10px_12px_rgba(26,20,17,.35)]" style={{ ["--r" as string]: `${b.r}deg`, ["--d" as string]: `${b.d}s`, ["--delay" as string]: `${-i * 1.3}s` }} />
          </div>
        ))}
        <Deco name="bean-defocused" sizes="160px" className="absolute top-[-6%] left-[92%] w-[5%] -rotate-[40deg] opacity-80" />
      </div>
    </div>
  );
}

export default async function Home() {
  const [products, bag] = await Promise.all([listProducts(), getBagProduct()]);
  const film = roastVideo();
  const featured = [...products].sort((a, b) => a.popularity - b.popularity).slice(0, 3);

  return (
    <>
      {/* ---------------- HERO ----------------
          Từ lg: mọi kích thước tính theo "px thiết kế" (var(--u) = 100vw/1672) để khớp ảnh mẫu 1672×941. */}
      <section className="relative -mt-[var(--header-h)] overflow-hidden pt-[var(--header-h)] lg:h-[calc(var(--u)*941)] lg:pt-0">
        <div className="relative z-20 mx-auto h-full max-w-[1440px] px-5 md:px-10 lg:mx-0 lg:max-w-[calc(var(--u)*1672)] lg:px-[calc(var(--u)*113)]">
          <div className="relative z-20 max-w-[640px] pt-10 pb-8 lg:max-w-none lg:pt-[calc(var(--u)*143)] lg:pb-0">
            <p className="flex items-center gap-3 text-[14px] text-fg2 lg:gap-[calc(var(--u)*10)] lg:text-[max(12px,calc(var(--u)*14.5))]">
              <span className="h-px w-6 bg-fg3 lg:w-[calc(var(--u)*16)]" aria-hidden />
              Specialty Coffee · Từ trái chín đến tách cà phê
              <span className="h-px w-6 bg-fg3 max-sm:hidden lg:w-[calc(var(--u)*16)]" aria-hidden />
            </p>
            <h1 className="mt-5 text-[clamp(44px,8vw,64px)] leading-[1] font-semibold tracking-[-.02em] lg:mt-[calc(var(--u)*20)] lg:text-[calc(var(--u)*82)] lg:leading-[.98]">
              Từ trái chín
              <br />
              <span className="text-accent">đến tách cà phê.</span>
            </h1>
            <p className="mt-6 max-w-[400px] text-[16px] leading-relaxed text-fg2 lg:mt-[calc(var(--u)*22)] lg:max-w-[calc(var(--u)*470)] lg:text-[max(13px,calc(var(--u)*16))] lg:leading-[1.45]">
              Khám phá hương vị cà phê specialty Lâm Đồng & Đắk Lắk — hái chọn lọc trái chín, phơi tự nhiên, rang mới mỗi tuần.
            </p>
            <Link
              href="/cua-hang"
              className="btn btn-primary btn-lg mt-8 gap-3 !px-7 lg:mt-[calc(var(--u)*24)] lg:h-[max(38px,calc(var(--u)*44))] lg:gap-[calc(var(--u)*12)] lg:!px-[calc(var(--u)*26)] lg:text-[max(13px,calc(var(--u)*15))]"
            >
              Mua ngay <Arrow />
            </Link>
            <ul className="mt-12 hidden max-w-[560px] grid-cols-3 sm:grid lg:mt-[calc(var(--u)*84)] lg:-ml-[calc(var(--u)*38)] lg:w-[max(470px,calc(var(--u)*600))] lg:max-w-none lg:grid-cols-[max(140px,calc(var(--u)*175))_max(150px,calc(var(--u)*195))_1fr]">
              {TRUST.map((x, i) => (
                <li key={x.t} className={`flex items-center gap-3 lg:gap-[calc(var(--u)*14)] ${i ? "border-l border-line pl-5 lg:pl-[calc(var(--u)*30)]" : ""}`}>
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="shrink-0 text-fg lg:h-[calc(var(--u)*34)] lg:w-[calc(var(--u)*34)]" aria-hidden>{x.icon}</svg>
                  <span className="leading-tight whitespace-nowrap">
                    <span className="block text-[14px] font-semibold lg:text-[max(12px,calc(var(--u)*15))]">{x.t}</span>
                    <span className="block text-[12.5px] text-fg2 lg:text-[max(11px,calc(var(--u)*13))]">{x.d}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

        </div>
        {/* Hình ảnh: mảng cong espresso + máy rang, bao đay, cành cà phê, hạt bay (ảnh thật) */}
        <HeroArtDesktop />
        <HeroArtMobile />
      </section>

      {/* ------- Thẻ tối + sản phẩm nổi bật (đè lên phần dưới hero, như ảnh mẫu y=652) ------- */}
      <section className="relative z-30 mx-auto -mt-2 max-w-[1440px] px-5 md:px-10 lg:mr-0 lg:-mt-[calc(var(--u)*305)] lg:ml-[calc(var(--u)*84)] lg:w-[calc(var(--u)*1281)] lg:max-w-none lg:px-0">
        <div className="grid gap-5 lg:grid-cols-[calc(var(--u)*421)_1fr] lg:items-end lg:gap-[calc(var(--u)*18)]">
          <div className="relative min-h-[300px] overflow-hidden rounded-[22px] bg-espresso p-8 text-white md:p-10 lg:h-[calc(var(--u)*260)] lg:min-h-0 lg:rounded-[calc(var(--u)*20)] lg:px-[calc(var(--u)*32)] lg:pt-[calc(var(--u)*34)] lg:pb-[calc(var(--u)*28)]">
            <div className="absolute inset-0 bg-[radial-gradient(70%_80%_at_90%_80%,#3a271c_0%,#17110d_70%)]" />
            <Deco name="bean-dark" sizes="240px" className="absolute -right-10 -bottom-14 w-[150px] rotate-[28deg] opacity-80 drop-shadow-[0_20px_30px_rgba(0,0,0,.6)] sm:-right-6 sm:-bottom-10 sm:w-[210px] sm:opacity-95 lg:-right-[calc(var(--u)*14)] lg:-bottom-[calc(var(--u)*34)] lg:w-[calc(var(--u)*165)]" />
            <Deco name="bean-defocused" sizes="120px" className="absolute top-6 right-8 w-[64px] -rotate-12 opacity-70 lg:top-[calc(var(--u)*40)] lg:right-[calc(var(--u)*70)] lg:w-[calc(var(--u)*62)]" />
            <div className="relative flex h-full flex-col">
              <p className="text-[15px] text-white/70 lg:text-[max(12px,calc(var(--u)*15))]">Cà phê của chúng tôi</p>
              <h2 className="mt-3 text-[clamp(30px,3vw,40px)] leading-[1.08] lg:mt-[calc(var(--u)*12)] lg:text-[calc(var(--u)*34)]">
                Hơn cả
                <br />
                <span className="text-[#c99a72]">một thức uống.</span>
              </h2>
              <p className="mt-5 max-w-[250px] text-[14px] leading-relaxed text-white/70 lg:mt-[calc(var(--u)*14)] lg:max-w-[calc(var(--u)*215)] lg:text-[max(11px,calc(var(--u)*13))] lg:leading-[1.45]">Là hành trình của hương vị, một khoảng lặng bình yên và một phần ngày mới của bạn.</p>
              <Link href="/cua-hang" className="mt-auto inline-flex items-center gap-2 pt-6 text-[14.5px] text-white underline underline-offset-4 hover:text-[#c99a72] lg:pt-0 lg:text-[max(12px,calc(var(--u)*13.5))]">
                Khám phá sản phẩm <Arrow />
              </Link>
            </div>
          </div>
          <div className="rounded-[26px] bg-surface/70 p-3 shadow-[0_30px_60px_-30px_rgba(26,20,17,.35)] backdrop-blur-md lg:h-[calc(var(--u)*276)] lg:rounded-[calc(var(--u)*24)] lg:p-[calc(var(--u)*8)]">
            <div className="grid gap-3 sm:grid-cols-3 lg:h-full lg:gap-[calc(var(--u)*6)]">
              {featured.map((p) => <ProductCard key={p.slug} p={p} variant="hero" />)}
            </div>
          </div>
        </div>
        <ul className="mt-8 grid grid-cols-3 gap-3 sm:hidden">
          {TRUST.map((x) => (
            <li key={x.t} className="text-center">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="mx-auto" aria-hidden>{x.icon}</svg>
              <span className="mt-1.5 block text-[12.5px] font-semibold">{x.t}</span>
              <span className="block text-[11.5px] text-fg2">{x.d}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- HẠT QUA LỬA: phễu → trống → ngả vàng → hóa nâu → nổ → xả → đóng túi ---------------- */}
      <div className="mt-16 lg:mt-[calc(var(--u)*70)]">
        {film && <RoastFilm video={film} />}
      </div>

      <StepsCarousel />

      <section className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="relative overflow-hidden rounded-[28px]">
          <Image src={photo(4820818)} alt="Xưởng rang Alpha Coffee" width={1600} height={900} sizes="(max-width:1440px) 100vw, 1440px" className="h-[440px] w-full object-cover md:h-[540px]" />
          <div className="absolute inset-0 bg-gradient-to-r from-espresso/85 via-espresso/40 to-transparent" />
          <div className="absolute inset-0 flex max-w-xl flex-col justify-end p-8 text-white md:p-14">
            <p className="text-[14px] text-white/70">Xưởng rang Đà Lạt</p>
            <h2 className="mt-3 text-[clamp(30px,3.8vw,50px)] leading-[1.06]">
              Rang mới
              <br />
              <span className="text-[#c99a72]">mỗi thứ Hai.</span>
            </h2>
            <p className="mt-4 text-white/75">Kiểm soát nhiệt độ và thời gian theo từng lô hạt, đóng túi van một chiều ngay sau khi làm nguội.</p>
            <Link href="/cua-hang" className="btn btn-lg mt-7 w-fit gap-3 border-white bg-white !px-7 hover:bg-white/90">Xem cà phê <Arrow /></Link>
          </div>
        </div>
      </section>

      <BagDesigner bag={bag} />
    </>
  );
}
