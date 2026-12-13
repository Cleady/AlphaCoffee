import crypto from "node:crypto"
import { AbstractPaymentProvider, MedusaError } from "@medusajs/framework/utils"
import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  Logger,
  PaymentSessionStatus,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"
import { sessionIdFromRef, toGatewayRef, vnDateTime, vndInteger } from "../../lib/gateway-ref"
import {
  VNPAY_SANDBOX_API_URL,
  VNPAY_SANDBOX_PAY_URL,
  buildPaymentUrl,
  buildQueryDr,
  buildRefund,
  verifyQueryDrResponse,
  verifyReturnParams,
} from "./lib"

export type VnpayOptions = {
  tmnCode?: string
  hashSecret?: string
  payUrl?: string
  apiUrl?: string
  /** URL trang kết quả trên storefront, vd http://localhost:3000/thanh-toan/ket-qua */
  returnUrl?: string
  /** IP máy chủ gửi kèm API querydr/refund. */
  serverIp?: string
}

type VnpayData = {
  session_id?: string
  txn_ref?: string
  create_date?: string
  amount?: number
  payment_url?: string
  transaction_no?: string
  bank_code?: string
  pay_date?: string
  status?: string
}

export default class VnpayProviderService extends AbstractPaymentProvider<VnpayOptions> {
  static identifier = "vnpay"

  protected logger_: Logger
  protected options_: VnpayOptions

  constructor(container: { logger: Logger }, options: VnpayOptions) {
    super(container, options)
    this.logger_ = container.logger
    this.options_ = options
  }

  /** Provider luôn được đăng ký; nếu thiếu cấu hình thì chỉ báo lỗi khi khách chọn VNPAY. */
  get configured(): boolean {
    return Boolean(this.options_.tmnCode && this.options_.hashSecret && this.options_.returnUrl)
  }

  private requireConfig() {
    if (!this.configured) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "VNPAY chưa được cấu hình (VNPAY_TMN_CODE, VNPAY_HASH_SECRET).")
    }
    return this.options_ as Required<Pick<VnpayOptions, "tmnCode" | "hashSecret" | "returnUrl">> & VnpayOptions
  }

  private createSession(sessionId: string, amount: number, ipAddr: string): VnpayData {
    const o = this.requireConfig()
    const now = new Date()
    const txnRef = toGatewayRef(sessionId, now.getTime())
    const createDate = vnDateTime(now)
    const paymentUrl = buildPaymentUrl({
      tmnCode: o.tmnCode,
      hashSecret: o.hashSecret,
      payUrl: o.payUrl || VNPAY_SANDBOX_PAY_URL,
      amount,
      txnRef,
      orderInfo: `Thanh toan don hang Alpha Coffee ${txnRef}`,
      returnUrl: o.returnUrl,
      ipAddr,
      createDate,
      expireDate: vnDateTime(new Date(now.getTime() + 15 * 60 * 1000)),
    })
    // Các khoá đọc lại về sau luôn được ghi rõ (kể cả null) để dữ liệu client gửi kèm không thể cài sẵn giá trị.
    return {
      session_id: sessionId,
      txn_ref: txnRef,
      create_date: createDate,
      amount,
      payment_url: paymentUrl,
      transaction_no: undefined,
      bank_code: undefined,
      pay_date: undefined,
      status: undefined,
    }
  }

  async initiatePayment({ amount, currency_code, data }: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    if (currency_code.toLowerCase() !== "vnd") {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "VNPAY chỉ hỗ trợ VND.")
    }
    const sessionId = String(data?.session_id ?? "")
    // IP khách do storefront gửi kèm (không tin tưởng: chỉ nhận đúng định dạng IP).
    const ip = typeof data?.ip === "string" && /^[0-9a-fA-F:.]{7,45}$/.test(data.ip) ? data.ip : "127.0.0.1"
    const session = this.createSession(sessionId, vndInteger(amount), ip)
    return { id: session.txn_ref!, data: session, status: "pending" }
  }

  async updatePayment({ amount, data }: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const d = (data ?? {}) as VnpayData
    const next = vndInteger(amount)
    if (d.session_id && d.amount !== next) {
      // Số tiền đổi -> tạo mã giao dịch và URL mới.
      return { data: this.createSession(d.session_id, next, "127.0.0.1"), status: "pending" }
    }
    return { data: d as Record<string, unknown>, status: "pending" }
  }

  /** Tra cứu trạng thái giao dịch thật tại VNPAY (không tin tham số trên URL trả về). */
  private async query(d: VnpayData): Promise<{ status: PaymentSessionStatus; data: VnpayData }> {
    const o = this.requireConfig()
    if (!d.txn_ref || !d.create_date) {
      return { status: "pending", data: d }
    }
    const body = buildQueryDr(
      {
        vnp_RequestId: crypto.randomBytes(12).toString("hex"),
        vnp_TmnCode: o.tmnCode,
        vnp_TxnRef: d.txn_ref,
        vnp_OrderInfo: `Truy van giao dich ${d.txn_ref}`,
        vnp_TransactionDate: d.create_date,
        vnp_CreateDate: vnDateTime(),
        vnp_IpAddr: o.serverIp || "127.0.0.1",
      },
      o.hashSecret
    )
    const res = await fetch(o.apiUrl || VNPAY_SANDBOX_API_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })
    const r = (await res.json()) as Record<string, unknown>
    if (r.vnp_ResponseCode === "91") {
      return { status: "pending", data: d } // VNPAY chưa ghi nhận giao dịch (khách chưa thanh toán)
    }
    if (r.vnp_ResponseCode !== "00") {
      this.logger_.warn(`[vnpay] querydr ${d.txn_ref}: ${String(r.vnp_ResponseCode)} ${String(r.vnp_Message)}`)
      return { status: "pending", data: d }
    }
    if (!verifyQueryDrResponse(r, o.hashSecret)) {
      this.logger_.error(`[vnpay] querydr ${d.txn_ref}: checksum phản hồi không hợp lệ`)
      return { status: "error", data: d }
    }
    const updated: VnpayData = {
      ...d,
      transaction_no: String(r.vnp_TransactionNo ?? ""),
      bank_code: String(r.vnp_BankCode ?? ""),
      pay_date: String(r.vnp_PayDate ?? ""),
      status: String(r.vnp_TransactionStatus ?? ""),
    }
    const paidAmount = Number(r.vnp_Amount) / 100
    if (r.vnp_TransactionStatus === "00") {
      if (paidAmount !== d.amount) {
        this.logger_.error(`[vnpay] ${d.txn_ref}: số tiền ${paidAmount} khác ${d.amount}`)
        return { status: "error", data: updated }
      }
      return { status: "captured", data: updated }
    }
    if (r.vnp_TransactionStatus === "01") {
      return { status: "pending", data: updated }
    }
    return { status: "error", data: updated }
  }

  async authorizePayment({ data }: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const { status, data: next } = await this.query((data ?? {}) as VnpayData)
    return { status, data: next as Record<string, unknown> }
  }

  async getPaymentStatus({ data }: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const { status, data: next } = await this.query((data ?? {}) as VnpayData)
    return { status, data: next as Record<string, unknown> }
  }

  async capturePayment({ data }: CapturePaymentInput): Promise<CapturePaymentOutput> {
    // VNPAY thu tiền ngay khi khách thanh toán; không có bước capture riêng.
    return { data }
  }

  async refundPayment({ amount, data }: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const o = this.requireConfig()
    const d = (data ?? {}) as VnpayData
    const value = vndInteger(amount)
    if (!d.txn_ref || !d.create_date) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Thiếu thông tin giao dịch VNPAY để hoàn tiền.")
    }
    const body = buildRefund(
      {
        vnp_RequestId: crypto.randomBytes(12).toString("hex"),
        vnp_TmnCode: o.tmnCode,
        vnp_TransactionType: value >= (d.amount ?? 0) ? "02" : "03",
        vnp_TxnRef: d.txn_ref,
        vnp_Amount: value,
        vnp_TransactionNo: d.transaction_no ?? "",
        vnp_TransactionDate: d.create_date,
        vnp_CreateBy: "alpha-coffee-admin",
        vnp_CreateDate: vnDateTime(),
        vnp_IpAddr: o.serverIp || "127.0.0.1",
        vnp_OrderInfo: `Hoan tien giao dich ${d.txn_ref}`,
      },
      o.hashSecret
    )
    const res = await fetch(o.apiUrl || VNPAY_SANDBOX_API_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })
    const r = (await res.json()) as Record<string, unknown>
    if (r.vnp_ResponseCode !== "00") {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `VNPAY từ chối hoàn tiền: ${String(r.vnp_ResponseCode)} ${String(r.vnp_Message)}`)
    }
    return { data: { ...d, last_refund: { amount: value, transaction_no: r.vnp_TransactionNo, response_id: r.vnp_ResponseId } } }
  }

  async cancelPayment({ data }: CancelPaymentInput): Promise<CancelPaymentOutput> {
    return { data } // URL thanh toán tự hết hạn sau 15 phút
  }

  async deletePayment({ data }: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return { data }
  }

  async retrievePayment({ data }: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    return { data }
  }

  /** Dữ liệu IPN (đã chuyển từ route GET /hooks/vnpay/ipn). Chỉ chấp nhận khi checksum hợp lệ. */
  async getWebhookActionAndData(payload: ProviderWebhookPayload["payload"]): Promise<WebhookActionResult> {
    const o = this.requireConfig()
    const q = (payload.data ?? {}) as Record<string, unknown>
    if (!verifyReturnParams(q, o.hashSecret)) {
      return { action: "failed" }
    }
    const sessionId = sessionIdFromRef(String(q.vnp_TxnRef ?? ""))
    if (!sessionId) {
      return { action: "not_supported" }
    }
    const amount = Number(q.vnp_Amount) / 100
    if (q.vnp_ResponseCode === "00" && q.vnp_TransactionStatus === "00") {
      return { action: "captured", data: { session_id: sessionId, amount } }
    }
    return { action: "failed", data: { session_id: sessionId, amount } }
  }
}
