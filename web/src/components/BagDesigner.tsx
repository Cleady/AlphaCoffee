"use client";
import { useState } from "react";
import BeanCanvas from "./BeanCanvas";
import { BAG_ORIGINS, GRINDS, SIZES, findVariant, roastNameFromPercent, vnd, type BagProduct } from "@/data/catalog";
import { useCart } from "@/lib/cart";

/** Thiết kế túi: biến thể Vùng trồng × Khối lượng × Cách xay lấy từ Medusa; mức rang lưu ở metadata dòng hàng. */
export default function BagDesigner({ bag }: { bag?: BagProduct }) {
  const [origin, setOrigin] = useState<string>(BAG_ORIGINS[0]);
  const [roast, setRoast] = useState(60);
  const [grind, setGrind] = useState<string>("Phin");
  const [size, setSize] = useState<string>("250g");
  const add = useCart((s) => s.add);
  const busy = useCart((s) => s.busy);
  const roastName = roastNameFromPercent(roast);
  const variant = bag && findVariant(bag.variants, size, grind, origin);

  return (
    <section id="thiet-ke" className="mx-auto grid max-w-[1320px] items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:px-8 md:py-28">
      <div className="relative min-h-[380px] overflow-hidden rounded-[28px] bg-[radial-gradient(120%_90%_at_50%_10%,#ffffff_0%,#f1f0ee_55%,#e4e2df_100%)] md:min-h-[560px]">
        <div className="absolute inset-0">
          <BeanCanvas roast={(roast / 100) * 1.5} layout="pile" label="Đống hạt cà phê 3D theo mức rang đã chọn — kéo để xoay" />
        </div>
        <div className="absolute bottom-5 left-5 min-w-[220px] rounded-2xl bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
          <p className="eyebrow !text-[11px]">Túi của bạn</p>
          <p className="mt-0.5 text-xl font-semibold tracking-tight">{origin}</p>
          <p className="text-[13px] text-fg2">{roastName} · {grind} · {size}</p>
        </div>
      </div>
      <div>
        <p className="eyebrow">Tự chọn túi</p>
        <h2 className="mt-3 mb-8 text-[clamp(30px,4vw,48px)] leading-[1.05] font-semibold tracking-tight">Thiết kế túi cà phê của riêng bạn.</h2>
        <Group label="Vùng trồng">
          {BAG_ORIGINS.map((x) => <button key={x} className="seg" aria-pressed={x === origin} onClick={() => setOrigin(x)}>{x}</button>)}
        </Group>
        <div className="mb-6">
          <label htmlFor="roast" className="mb-3 flex justify-between text-sm font-medium">Mức rang <span className="font-normal text-fg2">{roastName}</span></label>
          <input id="roast" type="range" min={0} max={100} value={roast} onChange={(e) => setRoast(+e.target.value)} className="roast-range" aria-valuetext={roastName} />
          <div className="mt-2 flex justify-between text-xs text-fg3"><span>Nhân xanh</span><span>Sáng</span><span>Vừa</span><span>Đậm</span></div>
        </div>
        <Group label="Cách xay">
          {GRINDS.map((g) => <button key={g} className="seg" aria-pressed={g === grind} onClick={() => setGrind(g)}>{g}</button>)}
        </Group>
        <Group label="Khối lượng">
          {SIZES.map((s) => <button key={s.id} className="seg" aria-pressed={s.id === size} onClick={() => setSize(s.id)}>{s.id}</button>)}
        </Group>
        <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
          <div>
            <div className="text-sm text-fg2">Tổng</div>
            <p className="text-3xl font-semibold tracking-tight">{variant ? vnd(variant.price) : "—"}</p>
          </div>
          <button
            className="btn btn-primary btn-lg"
            disabled={!variant || busy}
            onClick={() =>
              variant &&
              add({
                variantId: variant.id,
                label: `Túi ${origin} · ${roastName}`,
                metadata: { roast_percent: roast, roast_name: roastName },
              })
            }
          >
            Thêm vào giỏ
          </button>
        </div>
        {!bag && <p className="mt-3 text-sm text-danger">Chưa tải được sản phẩm “Túi tự thiết kế” từ cửa hàng.</p>}
      </div>
    </section>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <p className="mb-3 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>{children}</div>
    </div>
  );
}
