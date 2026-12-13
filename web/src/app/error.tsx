"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-6xl font-semibold tracking-tight text-fg3">Ối!</p>
      <h1 className="mt-3 text-3xl font-semibold">Máy rang đang nghỉ một chút</h1>
      <p className="mt-2 text-fg2">Không tải được dữ liệu cửa hàng. Vui lòng thử lại sau ít phút.</p>
      <button className="btn btn-primary mt-6" onClick={reset}>Thử lại</button>
    </div>
  );
}
