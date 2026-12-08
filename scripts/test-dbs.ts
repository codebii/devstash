// Checks both Neon connections, the migration state and the seed data,
// displays the demo user's collections and items,
// then runs a write/read/delete round trip that cleans up after itself.
// Run with: npm run db:test
import { config } from "dotenv";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";

import { PrismaClient } from "../src/generated/prisma/client";
import { SYSTEM_ITEM_TYPES } from "../src/lib/item-types";
import { DEMO_USER, SEED_COLLECTIONS } from "../prisma/seed-data";

config({ path: [".env.local", ".env"], quiet: true });

function createClient(envVar: "DATABASE_URL" | "DATABASE_URL_UNPOOLED") {
  const connectionString = process.env[envVar];
  if (!connectionString) throw new Error(`${envVar} is not set`);
  return new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
}

function check(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
  console.log(`  ✔ ${message}`);
}

async function testConnection(label: string, prisma: PrismaClient) {
  const [{ version }] = await prisma.$queryRaw<{ version: string }[]>`SELECT version()`;
  check(true, `${label} connection: ${version.split(" on ")[0]}`);
}

async function testSchema(prisma: PrismaClient) {
  const migrations = await prisma.$queryRaw<{ migration_name: string; finished_at: Date | null }[]>`
    SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY started_at`;
  const pending = migrations.filter((m) => !m.finished_at);
  check(pending.length === 0, `${migrations.length} migration(s) applied, none failed or pending`);

  const systemTypes = await prisma.itemType.findMany({
    where: { isSystem: true, userId: null },
    select: { name: true },
  });
  const names = systemTypes.map((t) => t.name);
  const missing = SYSTEM_ITEM_TYPES.filter((t) => !names.includes(t.name)).map((t) => t.name);
  check(missing.length === 0, `all ${SYSTEM_ITEM_TYPES.length} system item types seeded`);
  check(systemTypes.length === SYSTEM_ITEM_TYPES.length, "no duplicate system item types");
}

function fetchDemoCollections(prisma: PrismaClient, userId: string) {
  return prisma.collection.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: {
      items: {
        orderBy: { addedAt: "asc" },
        include: { item: { include: { itemType: { select: { name: true } } } } },
      },
    },
  });
}

type DemoCollection = Awaited<ReturnType<typeof fetchDemoCollections>>[number];

function displayCollection({ name, description, items }: DemoCollection) {
  console.log(`\n    ${name} (${items.length}) — ${description}`);
  for (const { item } of items) {
    const detail = item.url ?? item.content?.split("\n")[0] ?? "";
    const preview = detail.length > 60 ? `${detail.slice(0, 57)}...` : detail;
    console.log(`      [${item.itemType.name}] ${item.title}`);
    console.log(`        ${preview}`);
  }
}

async function testDemoData(prisma: PrismaClient) {
  const user = await prisma.user.findUnique({ where: { email: DEMO_USER.email } });
  if (!user) throw new Error(`Demo user ${DEMO_USER.email} not found. Run: npx prisma db seed`);

  check(user.name === DEMO_USER.name && !user.isPro && !!user.emailVerified, `demo user ${user.email} found`);
  const passwordOk = !!user.password && (await bcrypt.compare(DEMO_USER.password, user.password));
  check(passwordOk && bcrypt.getRounds(user.password!) === 12, "demo password matches its bcrypt hash (12 rounds)");

  const collections = await fetchDemoCollections(prisma, user.id);
  for (const expected of SEED_COLLECTIONS) {
    const found = collections.find((c) => c.name === expected.name);
    const types = found?.items.map(({ item }) => item.itemType.name).sort().join(",");
    const expectedTypes = expected.items.map((i) => i.type).sort().join(",");
    check(types === expectedTypes, `${expected.name}: ${expected.items.length} items with the right types`);
  }

  const links = collections.flatMap((c) => c.items.map(({ item }) => item)).filter((i) => i.itemType.name === "link");
  check(links.every((l) => l.contentType === "URL" && l.url && !l.content), "links store a URL and no content");

  collections.forEach(displayCollection);
  console.log();
}

async function testRoundTrip(prisma: PrismaClient) {
  const snippetType = await prisma.itemType.findFirstOrThrow({
    where: { name: "snippet", isSystem: true, userId: null },
  });
  const email = `db-test-${Date.now()}@devstash.test`;

  const user = await prisma.user.create({
    data: {
      email,
      collections: { create: { name: "DB test collection" } },
      tags: { create: { name: "db-test" } },
    },
    include: { collections: true, tags: true },
  });

  try {
    const item = await prisma.item.create({
      data: {
        title: "DB test snippet",
        contentType: "TEXT",
        content: "console.log('hello');",
        userId: user.id,
        itemTypeId: snippetType.id,
        tags: { connect: { id: user.tags[0].id } },
        collections: { create: { collectionId: user.collections[0].id } },
      },
      include: { tags: true, collections: true, itemType: true },
    });
    check(
      item.itemType.name === "snippet" && item.tags.length === 1 && item.collections.length === 1,
      "created a user, item, tag and collection with relations",
    );
  } finally {
    await prisma.user.delete({ where: { id: user.id } });
  }

  const leftovers = await prisma.item.count({ where: { userId: user.id } })
    + await prisma.collection.count({ where: { userId: user.id } })
    + await prisma.tag.count({ where: { userId: user.id } });
  check(leftovers === 0, "deleting the user cascaded to items, collections and tags");
}

async function main() {
  const pooled = createClient("DATABASE_URL");
  const direct = createClient("DATABASE_URL_UNPOOLED");

  try {
    console.log("Connections");
    await testConnection("Pooled (app)", pooled);
    await testConnection("Direct (CLI)", direct);

    console.log("Schema and seed");
    await testSchema(pooled);

    console.log("Demo data");
    await testDemoData(pooled);

    console.log("Round trip");
    await testRoundTrip(pooled);

    console.log("\nAll database checks passed");
  } finally {
    await Promise.all([pooled.$disconnect(), direct.$disconnect()]);
  }
}

main().catch((error) => {
  console.error(`\n✘ ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
});
