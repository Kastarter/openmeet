import { processQueuedMeetingEmailOutboxJobs } from "@/lib/meeting-email-outbox";
import { jobBatchLimit } from "@/lib/http/operator";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = await jobBatchLimit(request, 10, 25);
  if (limit instanceof Response) return limit;
  const results = await processQueuedMeetingEmailOutboxJobs(limit);
  return Response.json({ processed: results.length, results }, {
    headers: { "Cache-Control": "no-store" },
  });
}
