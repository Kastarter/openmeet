export const DEFAULT_ORGANIZATION_ID = "openmeet-default-organization";

/** Shared by the Next server, collaboration server and plain Node workers. */
export function sharedTeamsEnabled(value = process.env.OPENMEET_MULTI_TENANT) {
  const mode = value?.trim();
  if (mode && mode !== "0" && mode !== "1") {
    throw new Error("OPENMEET_MULTI_TENANT must be 0 or 1.");
  }
  return mode === "1";
}

export function assertDatabaseMode(activatedAt, value = process.env.OPENMEET_MULTI_TENANT) {
  if (activatedAt === undefined) throw new Error("Missing workspace installation. Run npm run db:deploy.");
  if (sharedTeamsEnabled(value)) {
    if (!activatedAt) throw new Error("Drain earlier versions and run npm run db:deploy with OPENMEET_MULTI_TENANT=1.");
  } else if (activatedAt) {
    throw new Error("Shared teams are active on this database. Set OPENMEET_MULTI_TENANT=1 on all services.");
  }
}
