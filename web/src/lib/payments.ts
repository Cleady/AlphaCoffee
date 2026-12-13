// Hình thức thanh toán trên storefront và payment provider tương ứng trong Medusa.
export const PAYMENTS = [
  { id: "cod", provider: "pp_system_default", gateway: false, label: "Thanh toán khi nhận hàng (COD)", note: "Trả tiền mặt cho shipper." },
  { id: "bank", provider: "pp_system_default", gateway: false, label: "Chuyển khoản ngân hàng", note: "Nhận thông tin chuyển khoản qua điện thoại/email sau khi đặt." },
  { id: "momo", provider: "pp_momo_momo", gateway: true, label: "Ví MoMo", note: "Chuyển sang MoMo: quét QR hoặc mở ứng dụng MoMo để thanh toán." },
  { id: "vnpay", provider: "pp_vnpay_vnpay", gateway: true, label: "VNPAY (ATM / thẻ / QR ngân hàng)", note: "Chuyển sang cổng VNPAY để thanh toán bằng thẻ hoặc ứng dụng ngân hàng." },
] as const;

export type PaymentId = (typeof PAYMENTS)[number]["id"];
export const paymentLabel = (id: string) => PAYMENTS.find((p) => p.id === id)?.label ?? id;

/** Lưu tạm khi chuyển khách sang cổng thanh toán, để trang kết quả biết cần hoàn tất giỏ nào. */
export const PENDING_KEY = "alpha-pending-payment";
export type PendingPayment = { cartId: string; method: PaymentId; email: string; count: number };
