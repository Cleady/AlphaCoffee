import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendOrderConfirmationWorkflow } from "../workflows/send-order-confirmation"

/** Gửi email xác nhận khi có đơn hàng mới (COD, chuyển khoản, MoMo, VNPAY). */
export default async function orderPlacedHandler({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  await sendOrderConfirmationWorkflow(container).run({ input: { id: data.id } })
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
