import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { processQueuedAiGenerationJobs } from "@/lib/ai/pipeline";

export const runtime = "nodejs";

function secretsMatch(provided: string, expected: string) {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

export async function POST(request: Request) {
  const expectedSecret =
    process.env.AI_JOB_RUNNER_SECRET ??
    (process.env.NODE_ENV === "production"
      ? undefined
      : process.env.CAPTIONS_FINALIZE_SECRET);
  const authorization = request.headers.get("authorization") ?? "";
  const providedSecret = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : "";

  if (!expectedSecret) {
    return NextResponse.json(
      { error: "AI job runner authorization is not configured." },
      { status: 500 },
    );
  }

  if (!providedSecret) {
    return NextResponse.json({ error: "Authorization is required." }, { status: 401 });
  }

  if (!secretsMatch(providedSecret, expectedSecret)) {
    return NextResponse.json({ error: "Authorization is invalid." }, { status: 403 });
  }

  let requestedLimit = 2;

  try {
    const body = await request.json() as { limit?: unknown };
    const parsedLimit = Number(body.limit);

    if (Number.isSafeInteger(parsedLimit)) {
      requestedLimit = Math.min(5, Math.max(1, parsedLimit));
    }
  } catch {
    // An empty body uses the conservative default.
  }

  const results = await processQueuedAiGenerationJobs(requestedLimit);
  return NextResponse.json({ processed: results.length, results });
}
