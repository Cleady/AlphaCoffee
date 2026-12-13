// PostgreSQL chạy ngay trong dự án (gói npm embedded-postgres) cho môi trường dev.
// Không cài gì vào hệ thống; dữ liệu nằm ở ./.pgdata. Thông tin kết nối lấy từ DATABASE_URL trong .env.
// Chạy: npm run db   (giữ cửa sổ này mở trong lúc dev; Ctrl+C để dừng)
import EmbeddedPostgres from "embedded-postgres"
import fs from "node:fs"
import path from "node:path"

if (fs.existsSync(".env")) process.loadEnvFile(".env")

const url = new URL(process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5433/alpha_coffee")
const dbName = url.pathname.slice(1)
const databaseDir = path.resolve(".pgdata")

const pg = new EmbeddedPostgres({
  databaseDir,
  port: Number(url.port || 5433),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  authMethod: "scram-sha-256",
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: () => {},
  onError: (e) => console.error("[postgres]", String(e).trim()),
})

const stop = async () => {
  console.log("\nĐang dừng PostgreSQL...")
  await pg.stop().catch(() => {})
  process.exit(0)
}
process.on("SIGINT", stop)
process.on("SIGTERM", stop)

if (!fs.existsSync(path.join(databaseDir, "PG_VERSION"))) {
  console.log("Khởi tạo cụm PostgreSQL mới tại", databaseDir)
  await pg.initialise()
}
await pg.start()
await pg.createDatabase(dbName).catch((e) => {
  if (!/already exists/i.test(String(e?.message ?? e))) throw e
})
console.log(`PostgreSQL đang chạy: localhost:${url.port || 5433}, database "${dbName}". Ctrl+C để dừng.`)
setInterval(() => {}, 1 << 30)
