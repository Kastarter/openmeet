import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  rateLimitResponseHeaders,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
  consumeRateLimit,
} from "@/lib/rate-limit";
import { normalizeGlobalSearchQuery, searchGlobal } from "@/lib/search/global";

export const runtime = "nodejs";

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" } as const;

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { headers: PRIVATE_HEADERS, status: 401 });
  }
  if (user.sessionScope === "invite") {
    return NextResponse.json({ error: "Full portal access is required." }, { headers: PRIVATE_HEADERS, status: 403 });
  }

  const query = normalizeGlobalSearchQuery(new URL(request.url).searchParams.get("q") ?? "");
  if (!query) {
    return NextResponse.json({ error: "q is required." }, { headers: PRIVATE_HEADERS, status: 400 });
  }

  const rateLimit = await consumeRateLimit({
    ...RATE_LIMIT_POLICIES.globalSearch,
    headers: request.headers,
    userId: user.id,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: RATE_LIMIT_MESSAGES.globalSearch },
      {
        headers: { ...PRIVATE_HEADERS, ...rateLimitResponseHeaders(rateLimit) },
        status: 429,
      },
    );
  }

  const groups = await searchGlobal(user, query);
  return NextResponse.json(
    { groups, query },
    { headers: { ...PRIVATE_HEADERS, ...rateLimitResponseHeaders(rateLimit) } },
  );
}
