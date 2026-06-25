import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npx ts-node ./prisma/seed.ts", // Khai báo lệnh chạy dữ liệu mẫu
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
