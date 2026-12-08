import { cache } from "react";
import { connection } from "next/server";

import { prisma } from "@/lib/db";

// Until auth exists, every page shows the seeded demo user's data.
const DEMO_USER_EMAIL = "demo@devstash.io";

// Defers to request time so user data is never baked into the static shell.
export const getCurrentUserId = cache(async (): Promise<string> => {
  await connection();

  const user = await prisma.user.findUnique({
    where: { email: DEMO_USER_EMAIL },
    select: { id: true },
  });
  if (!user) throw new Error(`Demo user ${DEMO_USER_EMAIL} not found. Run: npx prisma db seed`);

  return user.id;
});
