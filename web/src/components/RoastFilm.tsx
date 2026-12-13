"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/*
 * "Hạt qua lửa": một đoạn phim tự chạy (tắt tiếng, lặp lại) khi cuộn tới, tự dừng khi cuộn qua.
 * Chữ HTML và con số nhiệt độ chạy theo thời gian của video.
 * Video và ảnh tĩnh chuẩn bị bằng `npm run video` (xem public/images/README.md).
 */

export type RoastVideo = { mobile: boolean };

const BG = "#16100B";
const SRC = {
  desktop: { video: "/video/roast-16x9.mp4", poster: "/video/roast-16x9-poster.webp" },
  mobile: { video: "/video/roast-9x16.mp4", poster: "/video/roast-9x16-poster.webp" },
} as const;
const BAG_SRC = { kraft: "/images/scene/bag-kraft.webp", black: "/images/scene/bag-black.webp" } as const;

/** Mỗi cụm chữ gắn với một khoảng thời gian của video (tỷ lệ 0–1). Đổi mốc thì sửa cả STILLS trong scripts/prepare-video.mjs. */
const CAPS = [
  { a: 0, b: 0.13, no: "01", title: "Hạt qua lửa", text: "Theo một hạt nhân xanh từ phễu đồng vào lồng rang." },
  { a: 0.13, b: 0.27, no: "02", title: "Xuyên cửa nạp", text: "Hạt rơi qua cổ phễu, lồng rang mở ra như một đường hầm hổ phách." },
  { a: 0.27, b: 0.4, no: "03", title: "Ngả vàng", temp: "~150°C", text: "Hạt mất ẩm. Mùi cỏ tươi dịu xuống, gợi cỏ khô." },
  { a: 0.4, b: 0.52, no: "04", title: "Hóa nâu", temp: "160–180°C", text: "Bề mặt nhăn nhẹ, hạt nở ra. Hương gợi vỏ bánh mì nướng và hạt rang." },
  { a: 0.52, b: 0.64, no: "05", title: "Tiếng nổ đầu tiên", temp: "~196°C", text: "Rãnh giữa nứt mở, vỏ lụa bong ra. Hạt tiếp tục sẫm màu." },
  { a: 0.64, b: 0.77, no: "06", title: "Xả và làm nguội", text: "Mẻ rang đổ xuống khay đồng, cánh khuấy dàn đều để hạ nhiệt nhanh." },
  { a: 0.77, b: 1, no: "07", title: "Đóng túi", text: "Hạt nguội được rót vào túi kraft van một chiều, giữ trọn hương." },
] as const;
const FADE = 0.025; // hai cụm chữ chồng nhau ~2.5% thời lượng: cụm cũ mờ + trượt lên, cụm mới hiện ra

/** Nhiệt độ chạy liên tục 25 → 230°C, khớp các mốc trong chữ. */
const TEMP: [number, number][] = [[0, 25], [0.27, 120], [0.335, 150], [0.46, 172], [0.58, 196], [0.64, 205], [1, 230]];
const tempAt = (p: number) => {
  for (let i = 1; i < TEMP.length; i++) if (p <= TEMP[i][0]) return TEMP[i - 1][1] + ((p - TEMP[i - 1][0]) / (TEMP[i][0] - TEMP[i - 1][0])) * (TEMP[i][1] - TEMP[i - 1][1]);
  return 230;
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export default function RoastFilm({ video }: { video: RoastVideo }) {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduce(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return (
    <>
      {/* chuyển nền trang sang nền phim, không lộ mép */}
      <div aria-hidden className="h-[18vh] bg-[linear-gradient(180deg,transparent,#16100B)]" />
      {reduce ? <StaticStory /> : <AutoFilm video={video} />}
      <BagShowcase />
    </>
  );
}

/* ============================ phim tự chạy ============================ */
function AutoFilm({ video }: { video: RoastVideo }) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    const section = sectionRef.current!;
    const v = videoRef.current!;
    const caps = CAPS.map((_, i) => section.querySelector<HTMLElement>(`[data-cap="${i}"]`)!);
    const tempEl = section.querySelector<HTMLElement>("[data-temp]")!;
    const mqMobile = window.matchMedia("(max-width: 767px)");
    let raf = 0;
    let loaded = false;
    let inView = false;

    const pick = () => (mqMobile.matches && video.mobile ? SRC.mobile : SRC.desktop);
    const attach = () => {
      const s = pick();
      if (v.getAttribute("src") === s.video) return;
      v.poster = s.poster;
      v.src = s.video;
      v.load();
      if (inView && !userPaused.current) void v.play().catch(() => {});
    };

    /* chữ: luôn có đúng một cụm rõ, chồng nhau ngắn ở điểm nối */
    const render = () => {
      const p = v.duration ? clamp01(v.currentTime / v.duration) : 0;
      CAPS.forEach((c, i) => {
        const inA = i === 0 ? 1 : clamp01((p - (c.a - FADE / 2)) / FADE);
        const out = i === CAPS.length - 1 ? 0 : clamp01((p - (c.b - FADE / 2)) / FADE);
        const o = Math.min(inA, 1 - out);
        const el = caps[i];
        el.style.opacity = String(o);
        el.style.transform = `translateY(${out > 0 ? -out * 24 : (1 - inA) * 16}px)`;
        el.style.visibility = o > 0.001 ? "visible" : "hidden";
      });
      tempEl.textContent = `${Math.round(tempAt(p))}°C`;
    };
    const loop = () => {
      render();
      raf = v.paused ? 0 : requestAnimationFrame(loop);
    };
    const onPlay = () => {
      setPlaying(true);
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onPause = () => setPlaying(false);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("seeked", render);
    v.addEventListener("loadedmetadata", render);

    // tải khi còn cách ~1 màn hình; phát khi đã vào khung nhìn, dừng khi cuộn qua
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !loaded) {
          loaded = true;
          attach();
        }
      },
      { rootMargin: "100% 0px" },
    );
    const view = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (inView && !userPaused.current) void v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    near.observe(section);
    view.observe(section);
    const onMq = () => loaded && attach();
    mqMobile.addEventListener("change", onMq);
    render();
    return () => {
      cancelAnimationFrame(raf);
      near.disconnect();
      view.disconnect();
      mqMobile.removeEventListener("change", onMq);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("seeked", render);
      v.removeEventListener("loadedmetadata", render);
    };
  }, [video]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      void v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  return (
    <section ref={sectionRef} id="xuong-rang" aria-label="Hạt qua lửa — phim hành trình rang" className="relative h-svh min-h-[620px] overflow-hidden text-white" style={{ background: BG }}>
      <div className="absolute inset-x-0 top-0 h-full max-md:h-[64%]">
        <video ref={videoRef} muted playsInline loop preload="none" aria-hidden className="absolute inset-0 h-full w-full object-cover max-md:object-[50%_36%]" />
        {/* hoà mép khung vào nền trang */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_95%_at_55%_50%,transparent_55%,rgba(22,16,11,.9)_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[16%] bg-[linear-gradient(180deg,#16100B,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-[linear-gradient(0deg,#16100B,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[55%] bg-[linear-gradient(90deg,rgba(22,16,11,.78),transparent)] max-md:hidden" />
      </div>

      {/* chữ chạy theo video (cột trái · dưới khung trên điện thoại) */}
      <div className="absolute inset-x-0 top-[calc(var(--header-h)+6vh)] bottom-[8vh] mx-auto max-w-[1440px] px-5 md:px-10 max-md:top-[62%] max-md:bottom-6">
        <div className="relative h-full max-w-[520px]">
          {CAPS.map((c, i) => (
            <div key={c.no} data-cap={i} className="absolute inset-x-0 top-[8%] max-md:top-0" style={{ opacity: i ? 0 : 1, visibility: i ? "hidden" : "visible" }}>
              <p className="flex items-center gap-3 text-[14px] text-white/60">
                <span className="h-px w-6 bg-white/40" aria-hidden />
                {c.no}
                {"temp" in c && <span className="text-white/45">· {c.temp}</span>}
              </p>
              {i === 0 ? (
                <h2 className="mt-4 text-[clamp(44px,7.5vw,118px)] leading-[.94] font-semibold tracking-[-.025em]">
                  Hạt qua <span className="text-[#F2B84B]">lửa.</span>
                </h2>
              ) : (
                <h3 className="mt-3 font-display text-[clamp(32px,4.2vw,64px)] leading-[1.02] font-semibold">{c.title}</h3>
              )}
              <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-white/75 max-md:text-[15px]">{c.text}</p>
            </div>
          ))}
        </div>
        <p className="absolute right-5 bottom-0 font-display text-[clamp(28px,3vw,44px)] text-[#F2B84B] tabular-nums md:right-10" aria-label="Nhiệt độ lồng rang (minh hoạ)">
          <span data-temp>25°C</span>
        </p>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={!playing}
          className="absolute bottom-0 left-5 flex h-11 items-center gap-2.5 rounded-full border border-white/25 bg-white/5 px-4 text-[14px] text-white/85 backdrop-blur transition-colors hover:bg-white/15 md:left-10 max-md:bottom-auto max-md:top-[-56px] max-md:left-auto max-md:right-5"
        >
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4v16l13-8z" /></svg>
          )}
          {playing ? "Tạm dừng phim" : "Phát phim"}
        </button>
      </div>
    </section>
  );
}

/* ============================ phần kế tiếp: túi đã đóng ============================ */
function BagShowcase() {
  return (
    <section aria-label="Cà phê rang nguyên hạt" className="relative overflow-hidden text-white" style={{ background: `linear-gradient(180deg, ${BG} 0%, #23180f 70%, ${BG} 100%)` }}>
      <div className="relative mx-auto grid min-h-[86svh] max-w-[1440px] items-center gap-10 px-5 py-20 md:px-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="relative z-10 max-md:order-2">
          <p className="flex items-center gap-3 text-[14px] text-white/60">
            <span className="h-px w-6 bg-white/40" aria-hidden />
            Từ mẻ rang tuần này
          </p>
          <h2 className="mt-4 text-[clamp(40px,5vw,76px)] leading-[1] font-semibold tracking-[-.02em]">
            Cà phê rang
            <br />
            <span className="text-[#F2B84B]">nguyên hạt.</span>
          </h2>
          <p className="mt-5 max-w-md text-[16.5px] leading-relaxed text-white/75">Hương gợi bánh nướng, vị chua dịu, hậu vị gợi cacao. Mỗi túi in ngày rang và mã lô để truy xuất nguồn gốc.</p>
          <Link href="/cua-hang" className="btn btn-lg mt-8 gap-3 border-white bg-white !px-7 text-fg hover:bg-white/90">
            Mua ngay <span aria-hidden>→</span>
          </Link>
          <p className="mt-5 text-[12px] text-white/40">Mốc nhiệt trong phim là minh hoạ; với mẻ thương mại sẽ thay bằng số đo đầu dò và kết quả thử nếm.</p>
        </div>
        <div className="relative h-[60svh] max-md:order-1 max-md:h-[46svh]">
          <div aria-hidden className="absolute inset-[-10%] bg-[radial-gradient(closest-side,rgba(242,184,75,.18),transparent)]" />
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh bao bì đã nén sẵn */}
          <img src={BAG_SRC.black} alt="Túi Alpha Coffee Robusta Honey" loading="lazy" className="absolute right-[2%] bottom-[4%] h-[72%] w-auto object-contain drop-shadow-[0_3vmin_3vmin_rgba(0,0,0,.45)]" />
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh bao bì đã nén sẵn */}
          <img src={BAG_SRC.kraft} alt="Túi Alpha Coffee Signature Blend" loading="lazy" className="absolute bottom-[4%] left-[22%] h-[86%] w-auto object-contain drop-shadow-[0_3vmin_3vmin_rgba(0,0,0,.45)] max-md:left-[12%]" />
        </div>
      </div>
      <div aria-hidden className="h-[18vh] bg-[linear-gradient(180deg,#16100B,var(--color-bg))]" />
    </section>
  );
}

/* ============================ giảm chuyển động: 7 ảnh tĩnh ============================ */
function StaticStory() {
  return (
    <section id="xuong-rang" aria-label="Hạt qua lửa — hành trình rang" className="text-white" style={{ background: BG }}>
      <div className="mx-auto grid max-w-[1440px] gap-14 px-5 py-20 md:px-10">
        {CAPS.map((c, i) => (
          <article key={c.no} className="grid items-center gap-6 md:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-[14px] text-white/60">
                {c.no}
                {"temp" in c && ` · ${c.temp}`}
              </p>
              <h3 className="mt-2 font-display text-[clamp(30px,3.6vw,52px)] font-semibold">{c.title}</h3>
              <p className="mt-3 max-w-sm text-white/75">{c.text}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- khung tĩnh trích từ video */}
            <img src={`/video/stills/${String(i + 1).padStart(2, "0")}.webp`} alt={c.title} loading="lazy" decoding="async" width={1440} height={810} className="w-full rounded-[20px]" />
          </article>
        ))}
      </div>
    </section>
  );
}
