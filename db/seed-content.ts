import { database } from "./connection"
import { pages } from "./community"
import { guides } from "../config/guides"
const db = database()
db.insert(pages)
  .values(guides)
  .onConflictDoNothing()
  .finally(() => db.$client.end())
