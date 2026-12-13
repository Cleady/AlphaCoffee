import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-6xl font-semibold tracking-tight text-fg3">404</p>
      <h1 className="mt-3 text-3xl font-semibold">Hạt cà phê này lạc mất rồi</h1>
      <p className="mt-2 text-fg2">Trang bạn tìm không tồn tại hoặc đã được chuyển đi.</p>
      <Link href="/cua-hang" className="btn btn-primary mt-6">Về cửa hàng</Link>
    </div>
  );
}
