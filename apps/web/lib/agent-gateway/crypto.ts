import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

type JsonLike =
  | boolean
  | null
  | number
  | string
  | JsonLike[]
  | { [key: string]: JsonLike };

function canonicalize(value: unknown): JsonLike {
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : String(value);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, entry]) => entry !== undefined)
        .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }

  return String(value);
}

export function hashAgentSecret(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function hashAgentArguments(value: unknown) {
  return hashAgentSecret(JSON.stringify(canonicalize(value)));
}

export function issueAgentSecret(prefix: "ac" | "code" | "confirm" | "cs" | "rf" | "whsec") {
  return `om_${prefix}_${randomBytes(32).toString("base64url")}`;
}

export function issueAgentClientId() {
  return `om_client_${randomBytes(24).toString("base64url")}`;
}

export function agentSecretMatches(raw: string, expectedHash: string) {
  const actual = Buffer.from(hashAgentSecret(raw));
  const expected = Buffer.from(expectedHash);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function verifyPkceS256(verifier: string, expectedChallenge: string) {
  const actual = createHash("sha256").update(verifier).digest("base64url");
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expectedChallenge);

  return (
    actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
  );
}
