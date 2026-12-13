import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows"

const PROVIDERS = ["pp_system_default", "pp_momo_momo", "pp_vnpay_vnpay"]

/** Bật MoMo và VNPAY (bên cạnh thanh toán thủ công) cho các vùng bán hàng tại Việt Nam. */
export default async function vnPaymentProviders({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "countries.iso_2", "payment_providers.id"],
  })

  for (const region of regions) {
    if (!region.countries?.some((c) => c?.iso_2 === "vn")) {
      continue
    }
    const current = (region.payment_providers ?? []).map((p) => p!.id)
    const next = Array.from(new Set([...current, ...PROVIDERS]))
    await updateRegionsWorkflow(container).run({
      input: { selector: { id: region.id }, update: { payment_providers: next } },
    })
    logger.info(`Payment providers for region "${region.name}": ${next.join(", ")}`)
  }
}
