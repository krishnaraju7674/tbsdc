import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"
function connect() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required for live inventory")
  const sql = postgres(process.env.DATABASE_URL, {
    max: 2,
    prepare: false,
    idle_timeout: 15,
    connect_timeout: 10,
  })
  return drizzle(sql, { schema })
}
let db: ReturnType<typeof connect> | undefined
export function database() {
  return (db ??= connect())
}
