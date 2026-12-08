import { config } from "dotenv";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";

import { PrismaClient } from "../src/generated/prisma/client";
import { SYSTEM_ITEM_TYPES } from "../src/lib/item-types";
import { DEMO_USER, SEED_COLLECTIONS } from "./seed-data";

config({ path: [".env.local", ".env"], quiet: true });

const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is not set");

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

type TypeIds = Map<string, string>;

// System types have userId = null, which Prisma's upsert can't match on,
// so find-then-update/create keeps the seed idempotent.
async function seedSystemItemTypes(): Promise<TypeIds> {
  const typeIds: TypeIds = new Map();

  for (const { name, icon, color } of SYSTEM_ITEM_TYPES) {
    const existing = await prisma.itemType.findFirst({
      where: { name, userId: null, isSystem: true },
      select: { id: true },
    });

    const type = existing
      ? await prisma.itemType.update({ where: { id: existing.id }, data: { icon, color } })
      : await prisma.itemType.create({ data: { name, icon, color, isSystem: true } });

    typeIds.set(name, type.id);
  }

  console.log(`Seeded ${typeIds.size} system item types`);
  return typeIds;
}

async function seedDemoUser() {
  const password = await bcrypt.hash(DEMO_USER.password, 12);
  const data = { name: DEMO_USER.name, password, isPro: DEMO_USER.isPro, emailVerified: new Date() };

  const user = await prisma.user.upsert({
    where: { email: DEMO_USER.email },
    update: data,
    create: { email: DEMO_USER.email, ...data },
  });

  console.log(`Seeded demo user ${user.email}`);
  return user;
}

const CONTENT_TYPES = new Map<string, "TEXT" | "URL" | "FILE">(
  SYSTEM_ITEM_TYPES.map((t) => [t.name, t.contentType]),
);

// Replaces the demo user's collections and items on every run, so reruns don't duplicate them.
async function seedCollections(userId: string, typeIds: TypeIds) {
  let itemCount = 0;

  await prisma.$transaction(
    async (tx) => {
      await tx.item.deleteMany({ where: { userId } });
      await tx.collection.deleteMany({ where: { userId } });

      for (const { name, description, isFavorite = false, items } of SEED_COLLECTIONS) {
        const collection = await tx.collection.create({
          data: { name, description, isFavorite, userId },
        });

        for (const { type, ...item } of items) {
          await tx.item.create({
            data: {
              ...item,
              contentType: CONTENT_TYPES.get(type) ?? "TEXT",
              userId,
              itemTypeId: typeIds.get(type)!,
              collections: { create: { collectionId: collection.id } },
            },
          });
          itemCount++;
        }
      }
    },
    { timeout: 30_000 },
  );

  console.log(`Seeded ${SEED_COLLECTIONS.length} collections with ${itemCount} items`);
}

async function main() {
  const typeIds = await seedSystemItemTypes();
  const user = await seedDemoUser();
  await seedCollections(user.id, typeIds);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
