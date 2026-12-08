import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Prisma 7 doesn't load env files itself
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // CLI and migrations use the direct (unpooled) Neon connection.
    // process.env (not env()) so `prisma generate` works without a database URL.
    url: process.env.DATABASE_URL_UNPOOLED,
  },
});
