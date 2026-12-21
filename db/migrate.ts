import { migrate } from "drizzle-orm/postgres-js/migrator"
import { database } from "./connection"
const db = database()
migrate(db, { migrationsFolder: "./db/migrations" }).finally(() => db.$client.end())
