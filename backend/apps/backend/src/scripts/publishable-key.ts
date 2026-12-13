import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

/**
 * In publishable API key (khoá công khai cho storefront) để đặt vào
 * web/.env.local -> NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY.
 * Chạy: npx medusa exec ./src/scripts/publishable-key.ts
 */
export default async function printPublishableKey({ container }: ExecArgs) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "api_key",
    fields: ["token", "title", "type"],
    filters: { type: "publishable" },
  })
  for (const key of data) {
    console.log(`PUBLISHABLE_KEY ${key.title}: ${key.token}`)
  }
}
