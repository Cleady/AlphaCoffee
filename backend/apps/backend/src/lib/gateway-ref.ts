import { MedusaError } from "@medusajs/framework/utils"

/**
 * Mã giao dịch gửi sang cổng thanh toán (VNPay vnp_TxnRef, MoMo orderId).
 * Dạng: <ULID của payment session> + "x" + <thời điểm base36>, chỉ gồm chữ và số.
 * ULID dùng chữ hoa nên ký tự "x" thường đầu tiên luôn là dấu phân cách,
 * nhờ đó suy ngược được payment session từ IPN / kết quả trả về.
 */
const SESSION_PREFIX = "payses_"

export function toGatewayRef(sessionId: string, now = Date.now()): string {
  const core = sessionId.startsWith(SESSION_PREFIX)
    ? sessionId.slice(SESSION_PREFIX.length)
    : sessionId.replace(/[^0-9A-Za-z]/g, "")
  return `${core}x${now.toString(36)}`
}

export function sessionIdFromRef(ref: string): string | null {
  const i = ref.indexOf("x")
  if (i <= 0) {
    return null
  }
  const core = ref.slice(0, i)
  return /^[0-9A-Z]{26}$/.test(core) ? `${SESSION_PREFIX}${core}` : null
}

/** Ngày giờ theo múi giờ Việt Nam (GMT+7), định dạng yyyyMMddHHmmss. */
export function vnDateTime(d: Date = new Date()): string {
  const t = new Date(d.getTime() + 7 * 60 * 60 * 1000)
  const p = (n: number) => String(n).padStart(2, "0")
  return (
    t.getUTCFullYear() +
    p(t.getUTCMonth() + 1) +
    p(t.getUTCDate()) +
    p(t.getUTCHours()) +
    p(t.getUTCMinutes()) +
    p(t.getUTCSeconds())
  )
}

/** Số tiền VND dạng số nguyên (VND không có đơn vị lẻ). */
export function vndInteger(amount: unknown): number {
  const n = Number(
    typeof amount === "object" && amount !== null && "numeric" in amount
      ? (amount as { numeric: number }).numeric
      : amount
  )
  if (!Number.isFinite(n) || n <= 0) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, `Số tiền không hợp lệ: ${String(amount)}`)
  }
  return Math.round(n)
}
