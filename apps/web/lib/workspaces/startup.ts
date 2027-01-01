import "server-only";

import { assertCloudAuthConfiguration } from "@/lib/identity-config";
import { prisma } from "@/lib/prisma";
import { assertDatabaseMode } from "./database-mode.mjs";

/** Check deployment configuration before accepting requests or starting jobs. */
export async function verifyWorkspaceInstallation() {
  assertCloudAuthConfiguration();
  const installation = await prisma.workspaceInstallation.findUnique({
    select: { activatedAt: true },
    where: { id: 1 },
  });
  assertDatabaseMode(installation?.activatedAt);
}
