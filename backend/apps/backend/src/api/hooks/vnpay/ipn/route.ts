import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { processPaymentWorkflow } from "@medusajs/medusa/core-flows"

/**
 * IPN của VNPAY (VNPAY gọi bằng GET). Đăng ký URL này với VNPAY: <backend>/hooks/vnpay/ipn
 * Phản hồi theo quy ước RspCode của VNPAY:
 * 00 xác nhận thành công · 01 không tìm thấy đơn · 02 đã xác nhận trước đó · 04 sai số tiền · 97 sai checksum · 99 lỗi khác
 */
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const paymentModule = req.scope.resolve(Modules.PAYMENT)
  const reply = (RspCode: string, Message: string) => res.status(200).json({ RspCode, Message })

  try {
    const result = await paymentModule.getWebhookActionAndData({
      provider: "vnpay_vnpay",
      payload: { data: req.query as Record<string, unknown>, rawData: req.url ?? "", headers: req.headers as Record<string, unknown> },
    })
    if (!result.data) {
      return reply(result.action === "not_supported" ? "01" : "97", result.action === "not_supported" ? "Order not found" : "Invalid signature")
    }

    const [session] = await paymentModule.listPaymentSessions({ id: result.data.session_id })
    if (!session) {
      return reply("01", "Order not found")
    }
    if (Math.round(Number(session.amount)) !== Math.round(Number(result.data.amount))) {
      return reply("04", "invalid amount")
    }
    if (session.authorized_at || session.status === "authorized" || session.status === "captured") {
      return reply("02", "Order already confirmed")
    }
    if (result.action === "captured") {
      await processPaymentWorkflow(req.scope).run({ input: result })
    }
    return reply("00", "Confirm Success")
  } catch (e) {
    logger.error(`[vnpay] IPN lỗi: ${e instanceof Error ? e.message : String(e)}`)
    return reply("99", "Unknow error")
  }
}
