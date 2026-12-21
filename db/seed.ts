import { database } from "./connection"
import { cars } from "./schema"
import { samples } from "./samples"
const db = database()
db.insert(cars)
  .values(samples)
  .onConflictDoNothing()
  .then(() => console.log("Added any missing sample drafts. None are public."))
  .finally(() => db.$client.end())
