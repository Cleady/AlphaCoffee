import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

const STOREFRONT_URL = process.env.STOREFRONT_URL || "http://localhost:3000"
const BACKEND_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
/** Trang storefront nhận khách quay về từ MoMo/VNPAY. */
const PAYMENT_RETURN_URL = `${STOREFRONT_URL}/thanh-toan/ket-qua`

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    }
  },
  modules: [
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        // Provider luôn được đăng ký (pp_momo_momo, pp_vnpay_vnpay); thiếu khoá thì chỉ báo lỗi khi khách chọn.
        providers: [
          {
            resolve: "./src/modules/momo",
            id: "momo",
            options: {
              partnerCode: process.env.MOMO_PARTNER_CODE,
              accessKey: process.env.MOMO_ACCESS_KEY,
              secretKey: process.env.MOMO_SECRET_KEY,
              endpoint: process.env.MOMO_ENDPOINT,
              redirectUrl: PAYMENT_RETURN_URL,
              ipnUrl: `${BACKEND_URL}/hooks/payment/momo_momo`,
            },
          },
          {
            resolve: "./src/modules/vnpay",
            id: "vnpay",
            options: {
              tmnCode: process.env.VNPAY_TMN_CODE,
              hashSecret: process.env.VNPAY_HASH_SECRET,
              payUrl: process.env.VNPAY_PAYMENT_URL,
              apiUrl: process.env.VNPAY_API_URL,
              returnUrl: PAYMENT_RETURN_URL,
              serverIp: process.env.VNPAY_SERVER_IP,
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            // Email (xác nhận đơn hàng). Không có SMTP_URL thì lưu email vào .emails/ để xem trước.
            resolve: "./src/modules/smtp-notification",
            id: "smtp",
            options: {
              channels: ["email"],
              from: process.env.EMAIL_FROM,
              smtpUrl: process.env.SMTP_URL,
              outboxDir: ".emails",
              storefrontUrl: STOREFRONT_URL,
              supportPhone: process.env.STORE_SUPPORT_PHONE,
              supportEmail: process.env.STORE_SUPPORT_EMAIL,
              bankInfo: process.env.STORE_BANK_INFO,
            },
          },
          {
            // Khai báo lại provider mặc định cho thông báo trong Admin (kênh feed).
            resolve: "@medusajs/medusa/notification-local",
            id: "local",
            options: { channels: ["feed"] },
          },
        ],
      },
    },
  ],
})
