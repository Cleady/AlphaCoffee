import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

/**
 * Cho storefront biết cổng thanh toán nào đã cấu hình khoá (không trả về khoá).
 * GET /store/payment-gateways -> { momo: boolean, vnpay: boolean }
 */
export const GET = async (_req: MedusaRequest, res: MedusaResponse) => {
  const env = process.env
  res.json({
    momo: Boolean(env.MOMO_PARTNER_CODE && env.MOMO_ACCESS_KEY && env.MOMO_SECRET_KEY),
    vnpay: Boolean(env.VNPAY_TMN_CODE && env.VNPAY_HASH_SECRET),
  })
}
