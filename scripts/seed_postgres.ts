/**
 * Seeds the target Postgres database (DATABASE_URL env) with Phase 1 sample data.
 * Usage: DATABASE_URL="postgres://..." bun scripts/seed_postgres.ts
 */
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "fs";
import { join } from "path";

const data = JSON.parse(
  readFileSync(join(__dirname, "seed-data.json"), "utf-8")
) as Array<Record<string, unknown>>;

const db = new PrismaClient();

async function main() {
  const existing = await db.listing.count();
  if (existing > 0) {
    console.log(`Target DB already has ${existing} listings — skipping seed.`);
    return;
  }
  for (const item of data) {
    await db.listing.create({
      data: {
        id: item.id as number,
        title: item.title as string,
        descriptionPublic: item.descriptionPublic as string,
        itemType: item.itemType as string,
        category: item.category as string,
        eventDate: item.eventDate as string,
        locationText: item.locationText as string,
        status: (item.status as string) ?? "active",
        hiddenDetails: (item.hiddenDetails as string) ?? "",
        imagePath: (item.imagePath as string) ?? null,
        acceptsFollowUpChat: (item.acceptsFollowUpChat as boolean) ?? true,
        createdAt: new Date(item.createdAt as string),
        updatedAt: new Date(item.updatedAt as string),
      },
    });
  }
  console.log(`Seeded ${data.length} listings.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
