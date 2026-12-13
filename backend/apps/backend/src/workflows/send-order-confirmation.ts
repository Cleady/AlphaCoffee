import { WorkflowResponse, createWorkflow, transform } from "@medusajs/framework/workflows-sdk"
import { sendNotificationsStep, useQueryGraphStep } from "@medusajs/medusa/core-flows"
import { toOrderEmailData } from "../lib/email/order-email-data"

export type SendOrderConfirmationInput = { id: string }

/** Gửi email xác nhận đơn hàng (template "order-confirmation", kênh email). */
export const sendOrderConfirmationWorkflow = createWorkflow(
  "send-order-confirmation",
  (input: SendOrderConfirmationInput) => {
    const { data: orders } = useQueryGraphStep({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "created_at",
        "metadata",
        "item_total",
        "shipping_total",
        "discount_total",
        "total",
        "items.product_title",
        "items.variant_title",
        "items.quantity",
        "items.unit_price",
        "items.total",
        "items.thumbnail",
        "items.metadata",
        "shipping_address.*",
        "shipping_methods.name",
        "payment_collections.payment_sessions.provider_id",
      ],
      filters: { id: input.id },
    })

    const notifications = transform({ orders }, ({ orders }) =>
      orders
        .filter((o) => Boolean(o?.email))
        .map((o) => ({
          to: o.email as string,
          channel: "email",
          template: "order-confirmation",
          data: { order: toOrderEmailData(o as unknown as Record<string, unknown>) },
          resource_id: o.id,
          resource_type: "order",
          trigger_type: "order.placed",
          // Không gửi trùng nếu sự kiện order.placed bị xử lý lại.
          idempotency_key: `order-confirmation-${o.id}`,
        }))
    )

    sendNotificationsStep(notifications)

    return new WorkflowResponse(notifications)
  }
)
