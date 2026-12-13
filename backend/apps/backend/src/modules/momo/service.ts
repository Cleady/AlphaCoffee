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
import { sessionIdFromRef, toGatewayRef, vndInteger } from "../../lib/gateway-ref"
import {
  MOMO_SANDBOX_ENDPOINT,
  buildCreateRequest,
  buildQueryRequest,
  buildRefundRequest,
  statusFromResultCode,
  type MomoCredentials,
} from "./lib"

export type MomoOptions = Partial<MomoCredentials> & {
  endpoint?: string
  /** URL trang kết quả trên storefront. */
  redirectUrl?: string
  /** URL IPN công khai của backend: <backend>/hooks/payment/momo_momo */
  ipnUrl?: string
}

type MomoData = {
  session_id?: string
  order_id?: string
  request_id?: string
  amount?: number
  payment_url?: string
  deeplink?: string
  qr_code_url?: string
  trans_id?: number
  result_code?: number
  pay_type?: string
}

const MIN_AMOUNT = 1000
const MAX_AMOUNT = 50_000_000

export default class MomoProviderService extends AbstractPaymentProvider<MomoOptions> {
  static identifier = "momo"

  protected logger_: Logger
  protected options_: MomoOptions

  constructor(container: { logger: Logger }, options: MomoOptions) {
    super(container, options)
    this.logger_ = container.logger
    this.options_ = options
  }

  get configured(): boolean {
    const o = this.options_
    return Boolean(o.partnerCode && o.accessKey && o.secretKey && o.redirectUrl && o.ipnUrl)
  }

  private requireConfig() {
    if (!this.configured) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "MoMo chưa được cấu hình (MOMO_PARTNER_CODE, MOMO_ACCESS_KEY, MOMO_SECRET_KEY).")
    }
    const o = this.options_ as Required<MomoOptions>
    return { ...o, endpoint: o.endpoint || MOMO_SANDBOX_ENDPOINT, creds: { partnerCode: o.partnerCode, accessKey: o.accessKey, secretKey: o.secretKey } }
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    const o = this.requireConfig()
    const res = await fetch(`${o.endpoint}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })
    return (await res.json()) as T
  }

  private async createOrder(sessionId: string, amount: number): Promise<MomoData> {
    const o = this.requireConfig()
    if (amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `MoMo chỉ nhận đơn từ ${MIN_AMOUNT.toLocaleString("vi-VN")}đ đến ${MAX_AMOUNT.toLocaleString("vi-VN")}đ.`)
    }
    const orderId = toGatewayRef(sessionId)
    const requestId = `${orderId}r${crypto.randomBytes(3).toString("hex")}`
    const body = buildCreateRequest(o.creds, {
      requestId,
      orderId,
      amount,
      orderInfo: `Thanh toan don hang Alpha Coffee ${orderId}`,
      redirectUrl: o.redirectUrl,
      ipnUrl: o.ipnUrl,
    })
    const r = await this.post<{ resultCode: number; message: string; payUrl?: string; deeplink?: string; qrCodeUrl?: string }>("/create", body)
    if (r.resultCode !== 0 || !r.payUrl) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `MoMo từ chối tạo giao dịch: ${r.resultCode} ${r.message}`)
    }
    // Các khoá đọc lại về sau luôn được ghi rõ để dữ liệu client gửi kèm không thể cài sẵn giá trị.
    return {
      session_id: sessionId,
      order_id: orderId,
      request_id: requestId,
      amount,
      payment_url: r.payUrl,
      deeplink: r.deeplink,
      qr_code_url: r.qrCodeUrl,
      trans_id: undefined,
      result_code: undefined,
      pay_type: undefined,
    }
  }

  async initiatePayment({ amount, currency_code, data }: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    if (currency_code.toLowerCase() !== "vnd") {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "MoMo chỉ hỗ trợ VND.")
    }
    const session = await this.createOrder(String(data?.session_id ?? ""), vndInteger(amount))
    return { id: session.order_id!, data: session, status: "pending" }
  }

  async updatePayment({ amount, data }: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const d = (data ?? {}) as MomoData
    const next = vndInteger(amount)
    if (d.session_id && d.amount !== next) {
      return { data: await this.createOrder(d.session_id, next), status: "pending" }
    }
    return { data: d as Record<string, unknown>, status: "pending" }
  }

  /** Tra cứu trạng thái thật tại MoMo (gọi server-to-server, không tin tham số trả về trên URL). */
  private async query(d: MomoData): Promise<{ status: PaymentSessionStatus; data: MomoData }> {
    const o = this.requireConfig()
    if (!d.order_id) {
      return { status: "pending", data: d }
    }
    const r = await this.post<{ resultCode: number; message: string; amount?: number; transId?: number; payType?: string; orderId?: string }>(
      "/query",
      buildQueryRequest(o.creds, d.order_id, `${d.order_id}q${crypto.randomBytes(3).toString("hex")}`)
    )
    const status = statusFromResultCode(Number(r.resultCode))
    const updated: MomoData = { ...d, result_code: r.resultCode, trans_id: r.transId, pay_type: r.payType }
    if ((status === "captured" || status === "authorized") && Number(r.amount) !== d.amount) {
      this.logger_.error(`[momo] ${d.order_id}: số tiền ${r.amount} khác ${d.amount}`)
      return { status: "error", data: updated }
    }
    if (status === "error") {
      this.logger_.info(`[momo] ${d.order_id}: ${r.resultCode} ${r.message}`)
    }
    return { status, data: updated }
  }

  async authorizePayment({ data }: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const { status, data: next } = await this.query((data ?? {}) as MomoData)
    return { status, data: next as Record<string, unknown> }
  }

  async getPaymentStatus({ data }: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const { status, data: next } = await this.query((data ?? {}) as MomoData)
    return { status, data: next as Record<string, unknown> }
  }

  async capturePayment({ data }: CapturePaymentInput): Promise<CapturePaymentOutput> {
    // requestType "captureWallet" tự thu tiền; không cần gọi /confirm.
    return { data }
  }

  async refundPayment({ amount, data }: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const o = this.requireConfig()
    const d = (data ?? {}) as MomoData
    if (!d.order_id || !d.trans_id) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Thiếu mã giao dịch MoMo để hoàn tiền.")
    }
    const value = vndInteger(amount)
    const refundOrderId = `${d.order_id}R${Date.now().toString(36)}`
    const r = await this.post<{ resultCode: number; message: string; transId?: number }>(
      "/refund",
      buildRefundRequest(o.creds, {
        orderId: refundOrderId,
        requestId: refundOrderId,
        amount: value,
        transId: d.trans_id,
        description: `Hoan tien ${d.order_id}`,
      })
    )
    if (r.resultCode !== 0) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `MoMo từ chối hoàn tiền: ${r.resultCode} ${r.message}`)
    }
    return { data: { ...d, last_refund: { amount: value, order_id: refundOrderId, trans_id: r.transId } } }
  }

  async cancelPayment({ data }: CancelPaymentInput): Promise<CancelPaymentOutput> {
    return { data }
  }

  async deletePayment({ data }: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return { data }
  }

  async retrievePayment({ data }: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    return { data }
  }

  /**
   * IPN của MoMo (POST /hooks/payment/momo_momo). Không tin nội dung IPN: chỉ lấy orderId
   * rồi tra cứu trạng thái thật bằng API /query đã ký trước khi xác nhận thanh toán.
   */
  async getWebhookActionAndData(payload: ProviderWebhookPayload["payload"]): Promise<WebhookActionResult> {
    const body = (payload.data ?? {}) as Record<string, unknown>
    const orderId = typeof body.orderId === "string" ? body.orderId : ""
    const sessionId = sessionIdFromRef(orderId)
    if (!sessionId) {
      return { action: "not_supported" }
    }
    const amount = Number(body.amount)
    const { status } = await this.query({ order_id: orderId, amount })
    if (status === "captured") {
      return { action: "captured", data: { session_id: sessionId, amount } }
    }
    if (status === "authorized") {
      return { action: "authorized", data: { session_id: sessionId, amount } }
    }
    if (status === "pending") {
      return { action: "pending", data: { session_id: sessionId, amount } }
    }
    return { action: "failed", data: { session_id: sessionId, amount } }
  }
}
