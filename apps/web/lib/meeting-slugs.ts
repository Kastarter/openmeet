import "server-only";

import { randomBytes, randomInt } from "node:crypto";
import { prisma } from "@/lib/prisma";

const INSTANT_ADJECTIVES = [
  "bright",
  "clear",
  "focused",
  "fresh",
  "swift",
  "steady",
  "sharp",
  "open",
] as const;

const INSTANT_NOUNS = [
  "briefing",
  "huddle",
  "room",
  "sync",
  "table",
  "talk",
  "workshop",
  "session",
] as const;

const MEETING_SLUG_ATTEMPTS = 10;

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");

  return slug || "meeting";
}

function randomReadableSlugBase() {
  return `${INSTANT_ADJECTIVES[randomInt(INSTANT_ADJECTIVES.length)]}-${
    INSTANT_NOUNS[randomInt(INSTANT_NOUNS.length)]
  }`;
}

export async function createUniqueMeetingSlug(base?: string) {
  const readableBase = base ? slugify(base) : randomReadableSlugBase();

  for (let attempt = 0; attempt < MEETING_SLUG_ATTEMPTS; attempt += 1) {
    // Meeting links are bearer capabilities. Keep the friendly prefix, but protect
    // the capability with a full 128 bits of CSPRNG entropy.
    const slug = `${readableBase}-${randomBytes(16).toString("base64url")}`;
    const existing = await prisma.meeting.findUnique({
      select: { id: true },
      where: { slug },
    });

    if (!existing) {
      return slug;
    }
  }

  throw new Error("Could not allocate a unique meeting slug.");
}
