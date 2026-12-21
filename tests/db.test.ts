import { it, expect } from "vitest"
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist"
import { PGlite } from "@electric-sql/pglite"
import { drizzle } from "drizzle-orm/pglite"
import { migrate } from "drizzle-orm/pglite/migrator"
import { eq } from "drizzle-orm"
import { cars } from "../db/schema"
import { samples } from "../db/samples"
it("runs migrations, protects draft inventory, and persists real-car edits", async () => {
  const pg = new PGlite({ extensions: { btree_gist } })
  const db = drizzle(pg)
  try {
    await migrate(db, { migrationsFolder: "db/migrations" })
    await db.insert(cars).values(samples)
    const reserve = (at: string, status: string) =>
      pg.query(
        "INSERT INTO reservations(car,\"start\",\"end\",until,status,expires) VALUES ($1,$2,$2::timestamptz+interval '1 hour',$2::timestamptz+interval '90 minutes',$3,now()+interval '10 minutes')",
        [samples[0].id, "2099-01-01 " + at + "Z", status],
      )
    const race = await Promise.allSettled([reserve("09:00", "hold"), reserve("09:00", "hold")])
    expect(race.filter((v) => v.status === "fulfilled")).toHaveLength(1)
    await expect(reserve("10:29", "service")).rejects.toMatchObject({ code: "23P01" })
    await reserve("10:30", "service")
    await pg.exec("UPDATE reservations SET status='expired' WHERE status='hold'")
    await reserve("09:00", "confirmed")
    await db.insert(cars).values(samples).onConflictDoNothing()
    expect(await db.select().from(cars)).toHaveLength(samples.length)
    await expect(db.update(cars).set({ published: true })).rejects.toThrow()
    const test = { ...samples[0], slug: "test", sample: false, id: crypto.randomUUID() }
    await db.insert(cars).values(test)
    await db
      .update(cars)
      .set({ published: true, images: ["test.webp"], weekday: 100, weekend: 200, weekendDays: [2] })
      .where(eq(cars.id, test.id))
    expect(await db.select().from(cars).where(eq(cars.published, true))).toMatchObject([
      { slug: "test", weekend: 200 },
    ])
    await expect(db.update(cars).set({ weekendDays: [9] })).rejects.toThrow()
    await expect(db.update(cars).set({ weekday: -1 })).rejects.toThrow()
    await db.delete(cars).where(eq(cars.id, test.id))
    expect(await db.select().from(cars).where(eq(cars.published, true))).toHaveLength(0)
  } finally {
    await pg.close()
  }
})
