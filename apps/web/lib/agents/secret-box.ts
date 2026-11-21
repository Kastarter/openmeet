import "server-only";

import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

/**
 * Encrypts small agent secrets (MCP bearer tokens, OAuth client secrets, webhook
 * signing secrets) at rest with AES-256-GCM. The key comes from
 * AGENTS_SECRET_KEY, or is derived from BETTER_AUTH_SECRET when that is unset.
 */
function key() {
  const material =
    process.env.AGENTS_SECRET_KEY?.trim() || process.env.BETTER_AUTH_SECRET?.trim();
  if (!material) {
    throw new Error("AGENTS_SECRET_KEY or BETTER_AUTH_SECRET is required to store agent secrets.");
  }
  return Buffer.from(hkdfSync("sha256", material, "openmeet-agents", "agent-secret-box", 32));
}

export function sealAgentSecret(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), body.toString("base64url")].join(".");
}

export function openAgentSecret(sealed: string) {
  const [version, iv, tag, body] = sealed.split(".");
  if (version !== "v1" || !iv || !tag || body === undefined) {
    throw new Error("Unsupported agent secret format.");
  }
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(body, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}
