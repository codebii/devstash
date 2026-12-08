import { config } from "dotenv";
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../src/generated/prisma/client";
import { SYSTEM_ITEM_TYPES } from "../src/lib/item-types";

config({ path: [".env.local", ".env"], quiet: true });

const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is not set");

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

// System types have userId = null, which Prisma's upsert can't match on,
// so find-then-update/create keeps the seed idempotent.
async function seedSystemItemTypes() {
  for (const { name, icon, color } of SYSTEM_ITEM_TYPES) {
    const existing = await prisma.itemType.findFirst({
      where: { name, userId: null, isSystem: true },
      select: { id: true },
    });

    if (existing) {
      await prisma.itemType.update({ where: { id: existing.id }, data: { icon, color } });
    } else {
      await prisma.itemType.create({ data: { name, icon, color, isSystem: true } });
    }
  }

  console.log(`Seeded ${SYSTEM_ITEM_TYPES.length} system item types`);
}

seedSystemItemTypes()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
