import { createStartingSoonNotifications } from "@/lib/notifications/service";
import { jobBatchLimit } from "@/lib/http/operator";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = await jobBatchLimit(request, 100, 500);
  if (limit instanceof Response) return limit;
  const results = await createStartingSoonNotifications({ limit });
  return Response.json(results, {
    headers: { "Cache-Control": "no-store" },
  });
}
