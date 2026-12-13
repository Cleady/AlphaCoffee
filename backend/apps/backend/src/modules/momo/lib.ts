import crypto from "node:crypto"

/**
 * Hàm thuần cho MoMo Payment Gateway API v2 (HMAC-SHA256), theo mã mẫu chính thức của MoMo:
 * https://github.com/momo-wallet/payment (nodejs/MoMo.js) và https://github.com/momo-wallet/java
 */

export const MOMO_SANDBOX_ENDPOINT = "https://test-payment.momo.vn/v2/gateway/api"

export const hmacSha256 = (secret: string, data: string) =>
  crypto.createHmac("sha256", secret).update(data, "utf8").digest("hex")

export type MomoCredentials = {
  partnerCode: string
  accessKey: string
  secretKey: string
}

export type MomoCreateInput = {
  requestId: string
  orderId: string
  amount: number
  orderInfo: string
  redirectUrl: string
  ipnUrl: string
  requestType?: string
  extraData?: string
  lang?: "vi" | "en"
}

export function buildCreateRequest(c: MomoCredentials, i: MomoCreateInput) {
  const requestType = i.requestType ?? "captureWallet"
  const extraData = i.extraData ?? ""
  const raw =
    `accessKey=${c.accessKey}&amount=${i.amount}&extraData=${extraData}&ipnUrl=${i.ipnUrl}` +
    `&orderId=${i.orderId}&orderInfo=${i.orderInfo}&partnerCode=${c.partnerCode}` +
    `&redirectUrl=${i.redirectUrl}&requestId=${i.requestId}&requestType=${requestType}`
  return {
    partnerCode: c.partnerCode,
    accessKey: c.accessKey,
    requestId: i.requestId,
    amount: String(i.amount),
    orderId: i.orderId,
    orderInfo: i.orderInfo,
    redirectUrl: i.redirectUrl,
    ipnUrl: i.ipnUrl,
    extraData,
    requestType,
    signature: hmacSha256(c.secretKey, raw),
    lang: i.lang ?? "vi",
  }
}

export function buildQueryRequest(c: MomoCredentials, orderId: string, requestId: string) {
  const raw = `accessKey=${c.accessKey}&orderId=${orderId}&partnerCode=${c.partnerCode}&requestId=${requestId}`
  return { partnerCode: c.partnerCode, requestId, orderId, lang: "vi", signature: hmacSha256(c.secretKey, raw) }
}

export function buildRefundRequest(
  c: MomoCredentials,
  i: { orderId: string; requestId: string; amount: number; transId: number | string; description: string }
) {
  const raw =
    `accessKey=${c.accessKey}&amount=${i.amount}&description=${i.description}&orderId=${i.orderId}` +
    `&partnerCode=${c.partnerCode}&requestId=${i.requestId}&transId=${i.transId}`
  return {
    partnerCode: c.partnerCode,
    orderId: i.orderId,
    requestId: i.requestId,
    amount: i.amount,
    transId: Number(i.transId),
    lang: "vi",
    description: i.description,
    signature: hmacSha256(c.secretKey, raw),
  }
}

/**
 * Trạng thái giao dịch theo resultCode của MoMo:
 * 0 = thành công, 9000 = đã uỷ quyền (chờ capture), 1000/7000/7002 = đang chờ/xử lý.
 */
export function statusFromResultCode(code: number): "captured" | "authorized" | "pending" | "error" {
  if (code === 0) {
    return "captured"
  }
  if (code === 9000) {
    return "authorized"
  }
  if (code === 1000 || code === 7000 || code === 7002) {
    return "pending"
  }
  return "error"
}
