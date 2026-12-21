import { database } from "./connection"
import { cars } from "./schema"
import { ownerFleet } from "./owner-fleet"
const db = database()
db.insert(cars)
  .values(ownerFleet)
  .onConflictDoNothing()
  .then(() => console.log("Added any missing owner fleet drafts. None are public."))
  .finally(() => db.$client.end())
