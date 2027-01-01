import "server-only";

import { timingSafeEqual } from "node:crypto";
import { isMultiTenant, isStrongServerSecret } from "@/lib/identity-config";
import { isJsonRequest, readBoundedText } from "./request";

type OperatorRole = "jobs" | "captions" | "ingest";

function credential(role: OperatorRole) {
  switch (role) {
    case "ingest": return process.env.RECORDINGS_INGEST_SECRET;
    case "captions": return process.env.CAPTIONS_FINALIZE_SECRET;
    case "jobs":
      return process.env.AI_JOB_RUNNER_SECRET ??
        (process.env.NODE_ENV === "production" || isMultiTenant() ? undefined : process.env.CAPTIONS_FINALIZE_SECRET);
  }
}

function reject(status: number, error: string) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

/** These endpoints act across teams. Accept the designated operator credential
 * only, before reading any payload or querying the database. */
export function authorizeOperator(request: Request, role: OperatorRole): Response | null {
  const secret = credential(role)?.trim();
  if (!secret || (isMultiTenant() && !isStrongServerSecret(secret))) {
    return reject(503, "This service is not configured.");
  }
  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!token) return reject(401, "Authorization is required.");
  const provided = Buffer.from(token);
  const expected = Buffer.from(secret);
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return reject(403, "Authorization is invalid.");
  }
  return null;
}

/** Empty worker requests use a conservative default. Malformed input must
 * never be interpreted as a command to process an entire default batch. */
export async function jobBatchLimit(request: Request, fallback: number, maximum: number) {
  const denied = authorizeOperator(request, "jobs");
  if (denied) return denied;
  try {
    const raw = await readBoundedText(request, 2048);
    if (raw === null) return reject(413, "Payload too large.");
    if (!raw) return fallback;
    if (!isJsonRequest(request)) return reject(415, "Expected JSON.");
    const body: unknown = JSON.parse(raw);
    if (body && typeof body === "object" && !Array.isArray(body)) {
      if (Object.keys(body).length === 0) return fallback;
      if ("limit" in body && Object.keys(body).length === 1 &&
          typeof body.limit === "number" && Number.isSafeInteger(body.limit) && body.limit > 0) {
        return Math.min(maximum, body.limit);
      }
    }
  } catch {
    // A truncated body and invalid JSON are both invalid worker requests.
  }
  return reject(400, "Invalid batch request.");
}
