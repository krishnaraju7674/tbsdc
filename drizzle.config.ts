import { defineConfig } from "drizzle-kit"
export default defineConfig({
  dialect: "postgresql",
  schema: ["./db/schema.ts", "./db/rental.ts","./db/community.ts"],
  out: "./db/migrations",
})
