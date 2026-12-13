import Medusa from "@medusajs/js-sdk";

export const MEDUSA_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? "http://localhost:9000";

/** Client Medusa dùng chung (server + trình duyệt). Store API cần publishable key. */
export const sdk = new Medusa({
  baseUrl: MEDUSA_URL,
  publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
  debug: false,
});
