import { MedusaContainer } from "@medusajs/framework"
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductOptionsWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows"
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies"
import {
  BAG_ORIGINS,
  BAG_PRODUCT,
  COFFEES,
  FREE_SHIP_THRESHOLD,
  GRINDS,
  SIZES,
  photo,
  roundVnd,
} from "../lib/alpha-catalog"

/**
 * Dữ liệu ban đầu của Alpha Coffee: cửa hàng (VND), vùng Việt Nam, kho Đà Lạt,
 * phương thức giao hàng, và danh mục cà phê. Chạy một lần khi `medusa db:migrate`.
 */
export default async function initialDataSeed({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  )

  logger.info("Seeding Alpha Coffee store...")
  const {
    result: [salesChannel],
  } = await createSalesChannelsWorkflow(container).run({
    input: {
      salesChannelsData: [
        { name: "Website Alpha Coffee", description: "Storefront Next.js" },
      ],
    },
  })

  const {
    result: [publishableApiKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        { title: "Storefront Alpha Coffee", type: "publishable", created_by: "" },
      ],
    },
  })

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableApiKey.id, add: [salesChannel.id] },
  })

  await createStoresWorkflow(container).run({
    input: {
      stores: [
        {
          name: "Alpha Coffee",
          supported_currencies: [
            { currency_code: "vnd", is_default: true, is_tax_inclusive: true },
          ],
          default_sales_channel_id: salesChannel.id,
        },
      ],
    },
  })

  logger.info("Seeding region Viet Nam...")
  const {
    result: [region],
  } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Việt Nam",
          currency_code: "vnd",
          countries: ["vn"],
          payment_providers: ["pp_system_default"],
          metadata: DEFAULT_REGION_STORE_POLICIES,
        },
      ],
    },
  })

  await createTaxRegionsWorkflow(container).run({
    input: [{ country_code: "vn", provider_id: "tp_system" }],
  })

  logger.info("Seeding stock location & fulfillment...")
  const {
    result: [stockLocation],
  } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        {
          name: "Xưởng rang Alpha - Đà Lạt",
          address: { city: "Đà Lạt", country_code: "VN", address_1: "" },
        },
      ],
    },
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })

  // Shipping profile mặc định do migration của core tạo sẵn.
  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  const shippingProfile = shippingProfiles[0]

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Giao hàng toàn quốc",
    type: "shipping",
    service_zones: [
      { name: "Việt Nam", geo_zones: [{ country_code: "vn", type: "country" }] },
    ],
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  })

  const storeRules = [
    { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
    { attribute: "is_return", value: "false", operator: "eq" as const },
  ]
  const freeOver = [
    { attribute: "item_total", operator: "gte" as const, value: FREE_SHIP_THRESHOLD },
  ]

  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Giao tiêu chuẩn",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Tiêu chuẩn",
          description: "Giao trong 2-4 ngày. Miễn phí cho đơn từ 300.000đ.",
          code: "standard",
        },
        prices: [
          { currency_code: "vnd", amount: 30000 },
          { currency_code: "vnd", amount: 0, rules: freeOver },
          { region_id: region.id, amount: 30000 },
          { region_id: region.id, amount: 0, rules: freeOver },
        ],
        rules: storeRules,
      },
      {
        name: "Giao nhanh 24h",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Nhanh",
          description: "Giao trong 24h tại TP.HCM và Hà Nội.",
          code: "express",
        },
        prices: [
          { currency_code: "vnd", amount: 45000 },
          { region_id: region.id, amount: 45000 },
        ],
        rules: storeRules,
      },
    ],
  })

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: stockLocation.id, add: [salesChannel.id] },
  })

  logger.info("Seeding coffee catalog...")
  const { result: categories } = await createProductCategoriesWorkflow(
    container
  ).run({
    input: {
      product_categories: [
        { name: "Arabica", handle: "arabica", is_active: true },
        { name: "Robusta", handle: "robusta", is_active: true },
        { name: "Phối trộn", handle: "phoi-tron", is_active: true },
        { name: "Tự thiết kế", handle: "tu-thiet-ke", is_active: true },
      ],
    },
  })
  const categoryId = (handle: string) =>
    categories.find((c) => c.handle === handle)!.id

  const { result: options } = await createProductOptionsWorkflow(container).run({
    input: {
      product_options: [
        { title: "Khối lượng", values: SIZES.map((s) => s.id) },
        { title: "Cách xay", values: [...GRINDS] },
        { title: "Vùng trồng", values: BAG_ORIGINS.map((o) => o.name) },
      ],
    },
  })
  const optionId = (title: string) => options.find((o) => o.title === title)!.id

  const coffeeProducts = COFFEES.map((c) => {
    const grinds = c.roast === "green" ? ["Nguyên hạt"] : [...GRINDS]
    return {
      title: c.name,
      subtitle: c.origin,
      handle: c.handle,
      description: c.description,
      status: ProductStatus.PUBLISHED,
      category_ids: [
        categoryId(c.species === "blend" ? "phoi-tron" : c.species),
      ],
      shipping_profile_id: shippingProfile.id,
      thumbnail: photo(c.images[0]),
      images: c.images.map((id) => ({ url: photo(id) })),
      options: [{ id: optionId("Khối lượng") }, { id: optionId("Cách xay") }],
      metadata: {
        origin: c.origin,
        species: c.species,
        process: c.process,
        altitude: c.altitude,
        roast: c.roast,
        notes: c.notes,
        brew: c.brew,
        badge: c.badge ?? null,
        popularity: c.popularity,
      },
      variants: SIZES.flatMap((s) =>
        grinds.map((g) => ({
          title: `${s.id} / ${g}`,
          sku: `${c.sku}-${s.id.toUpperCase()}-${g === "Nguyên hạt" ? "WB" : g === "Pour-over" ? "PO" : g.slice(0, 3).toUpperCase()}`,
          weight: s.grams,
          options: { "Khối lượng": s.id, "Cách xay": g },
          prices: [{ currency_code: "vnd", amount: roundVnd(c.price * s.factor) }],
        }))
      ),
      sales_channels: [{ id: salesChannel.id }],
    }
  })

  const bagProduct = {
    title: BAG_PRODUCT.title,
    handle: BAG_PRODUCT.handle,
    description: BAG_PRODUCT.description,
    status: ProductStatus.PUBLISHED,
    category_ids: [categoryId("tu-thiet-ke")],
    shipping_profile_id: shippingProfile.id,
    thumbnail: photo(BAG_PRODUCT.image),
    images: [{ url: photo(BAG_PRODUCT.image) }],
    options: [
      { id: optionId("Vùng trồng") },
      { id: optionId("Khối lượng") },
      { id: optionId("Cách xay") },
    ],
    metadata: { custom_bag: true },
    variants: BAG_ORIGINS.flatMap((o) =>
      SIZES.flatMap((s) =>
        GRINDS.map((g) => ({
          title: `${o.name} / ${s.id} / ${g}`,
          sku: `BAG-${o.code}-${s.id.toUpperCase()}-${GRINDS.indexOf(g)}`,
          weight: s.grams,
          options: { "Vùng trồng": o.name, "Khối lượng": s.id, "Cách xay": g },
          prices: [
            {
              currency_code: "vnd",
              amount: roundVnd((BAG_PRODUCT.basePrice + o.delta) * s.factor),
            },
          ],
        }))
      )
    ),
    sales_channels: [{ id: salesChannel.id }],
  }

  await createProductsWorkflow(container).run({
    input: { products: [...coffeeProducts, bagProduct] },
  })

  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id"],
  })
  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: inventoryItems.map((item) => ({
        location_id: stockLocation.id,
        stocked_quantity: 500,
        inventory_item_id: item.id,
      })),
    },
  })

  logger.info(
    `Seeded Alpha Coffee: ${COFFEES.length + 1} products, region Viet Nam (VND).`
  )
}
