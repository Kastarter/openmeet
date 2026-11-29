import "server-only";

import { cache } from "react";
import { prisma } from "@/lib/prisma";

/**
 * The person's saved IANA time zone, or null when they have none. Cached per
 * request with React `cache()`, so the portal layout (TimeZoneSync) and the
 * page under it (admin, settings) read it with one query. Outside a server
 * component render (route handlers) each call is its own query.
 */
export const getUserTimeZone = cache(async (userId: string): Promise<string | null> => {
  const profile = await prisma.user.findUnique({ select: { timeZone: true }, where: { id: userId } });
  return profile?.timeZone ?? null;
});
