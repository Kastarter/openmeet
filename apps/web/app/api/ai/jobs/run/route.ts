import { processQueuedAiGenerationJobs } from "@/lib/ai/pipeline";
import { jobBatchLimit } from "@/lib/http/operator";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = await jobBatchLimit(request, 2, 5);
  if (limit instanceof Response) return limit;
  const results = await processQueuedAiGenerationJobs(limit);
  return Response.json({ processed: results.length, results }, {
    headers: { "Cache-Control": "no-store" },
  });
}
