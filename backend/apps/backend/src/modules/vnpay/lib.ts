import crypto from "node:crypto"

/**
 * Hàm thuần cho VNPAY API 2.1.0, theo tài liệu sandbox chính thức:
 * https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html
 * https://sandbox.vnpayment.vn/apis/docs/truy-van-hoan-tien/querydr&refund.html
 */

export const VNPAY_SANDBOX_PAY_URL = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
export const VNPAY_SANDBOX_API_URL = "https://sandbox.vnpayment.vn/merchant_webapi/api/transaction"

export const hmacSha512 = (secret: string, data: string) =>
  crypto.createHmac("sha512", secret).update(data, "utf8").digest("hex")

/** Mã hoá giống hàm urlencode() của PHP (khoảng trắng thành "+") mà VNPAY dùng khi tính checksum. */
export function phpUrlencode(value: string): string {
  return encodeURIComponent(value)
    .replace(/[!'()*~]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%20/g, "+")
}

/** Chuỗi dữ liệu ký: các tham số vnp_* (trừ hash) sắp xếp tăng dần theo tên, nối key=value bằng "&". */
export function signData(params: Record<string, string>): string {
  return Object.keys(params)
    .filter((k) => k.startsWith("vnp_") && k !== "vnp_SecureHash" && k !== "vnp_SecureHashType")
    .filter((k) => params[k] !== undefined && params[k] !== null)
    .sort()
    .map((k) => `${phpUrlencode(k)}=${phpUrlencode(String(params[k]))}`)
    .join("&")
}

export type VnpayPayParams = {
  tmnCode: string
  hashSecret: string
  payUrl: string
  amount: number
  txnRef: string
  orderInfo: string
  returnUrl: string
  ipAddr: string
  createDate: string
  expireDate: string
  locale?: "vn" | "en"
}

export function buildPaymentUrl(p: VnpayPayParams): string {
  const params: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: p.tmnCode,
    vnp_Amount: String(p.amount * 100),
    vnp_CurrCode: "VND",
    vnp_TxnRef: p.txnRef,
    vnp_OrderInfo: p.orderInfo,
    vnp_OrderType: "other",
    vnp_Locale: p.locale ?? "vn",
    vnp_ReturnUrl: p.returnUrl,
    vnp_IpAddr: p.ipAddr,
    vnp_CreateDate: p.createDate,
    vnp_ExpireDate: p.expireDate,
  }
  const data = signData(params)
  return `${p.payUrl}?${data}&vnp_SecureHash=${hmacSha512(p.hashSecret, data)}`
}

/** Kiểm tra checksum của tham số VNPAY gửi về (Return URL / IPN). */
export function verifyReturnParams(query: Record<string, unknown>, hashSecret: string): boolean {
  const params: Record<string, string> = {}
  for (const [k, v] of Object.entries(query)) {
    if (k.startsWith("vnp_") && typeof v === "string") {
      params[k] = v
    }
  }
  const received = params.vnp_SecureHash
  if (!received) {
    return false
  }
  const expected = hmacSha512(hashSecret, signData(params))
  return timingSafeEqualHex(expected, received.toLowerCase())
}

export type QueryDrRequest = {
  vnp_RequestId: string
  vnp_Version: "2.1.0"
  vnp_Command: "querydr"
  vnp_TmnCode: string
  vnp_TxnRef: string
  vnp_OrderInfo: string
  vnp_TransactionDate: string
  vnp_CreateDate: string
  vnp_IpAddr: string
  vnp_SecureHash: string
}

export function buildQueryDr(input: Omit<QueryDrRequest, "vnp_SecureHash" | "vnp_Version" | "vnp_Command">, hashSecret: string): QueryDrRequest {
  const base = { ...input, vnp_Version: "2.1.0" as const, vnp_Command: "querydr" as const }
  const data = [
    base.vnp_RequestId,
    base.vnp_Version,
    base.vnp_Command,
    base.vnp_TmnCode,
    base.vnp_TxnRef,
    base.vnp_TransactionDate,
    base.vnp_CreateDate,
    base.vnp_IpAddr,
    base.vnp_OrderInfo,
  ].join("|")
  return { ...base, vnp_SecureHash: hmacSha512(hashSecret, data) }
}

const s = (v: unknown) => (v === undefined || v === null ? "" : String(v))

/** Kiểm tra checksum phản hồi querydr theo thứ tự trường trong tài liệu VNPAY. */
export function verifyQueryDrResponse(r: Record<string, unknown>, hashSecret: string): boolean {
  const data = [
    r.vnp_ResponseId, r.vnp_Command, r.vnp_ResponseCode, r.vnp_Message, r.vnp_TmnCode, r.vnp_TxnRef,
    r.vnp_Amount, r.vnp_BankCode, r.vnp_PayDate, r.vnp_TransactionNo, r.vnp_TransactionType,
    r.vnp_TransactionStatus, r.vnp_OrderInfo, r.vnp_PromotionCode, r.vnp_PromotionAmount,
  ].map(s).join("|")
  return typeof r.vnp_SecureHash === "string" && timingSafeEqualHex(hmacSha512(hashSecret, data), r.vnp_SecureHash.toLowerCase())
}

export type RefundRequestInput = {
  vnp_RequestId: string
  vnp_TmnCode: string
  vnp_TransactionType: "02" | "03"
  vnp_TxnRef: string
  vnp_Amount: number
  vnp_TransactionNo: string
  vnp_TransactionDate: string
  vnp_CreateBy: string
  vnp_CreateDate: string
  vnp_IpAddr: string
  vnp_OrderInfo: string
}

export function buildRefund(input: RefundRequestInput, hashSecret: string) {
  const base = { vnp_Version: "2.1.0", vnp_Command: "refund", ...input, vnp_Amount: String(input.vnp_Amount * 100) }
  const data = [
    base.vnp_RequestId, base.vnp_Version, base.vnp_Command, base.vnp_TmnCode, base.vnp_TransactionType,
    base.vnp_TxnRef, base.vnp_Amount, base.vnp_TransactionNo, base.vnp_TransactionDate, base.vnp_CreateBy,
    base.vnp_CreateDate, base.vnp_IpAddr, base.vnp_OrderInfo,
  ].join("|")
  return { ...base, vnp_SecureHash: hmacSha512(hashSecret, data) }
}

function timingSafeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8")
  const bb = Buffer.from(b, "utf8")
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb)
}
