import { z } from "zod";

import { consumeRateLimit, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";
import { runSpaceAi, type SpaceAiEvent } from "@/lib/spaces/ai";
import { openSpaceRequest, readJsonBody, spaceError } from "@/lib/spaces/http";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const id = z.string().trim().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/);
/** A Yjs relative position, base64. */
const relative = z.string().max(400).regex(/^[A-Za-z0-9+/=]*$/).nullish();

const body = z.object({
  at: z.object({ x: z.number().finite().min(-1e6).max(1e6), y: z.number().finite().min(-1e6).max(1e6) }).optional(),
  focus: z
    .object({
      itemId: id,
      selection: z
        .discriminatedUnion("kind", [
          z.object({
            from: relative,
            kind: z.literal("text"),
            page: z.number().int().min(1).max(10_000).nullish(),
            text: z.string().max(8_000),
            to: relative,
          }),
          z.object({ kind: z.literal("cells"), range: z.string().max(24).regex(/^[A-Z]{1,3}[0-9]{1,6}(:[A-Z]{1,3}[0-9]{1,6})?$/), sheetId: id }),
        ])
        .nullish(),
      suggestionId: id.nullish(),
    })
    .nullish(),
  prompt: z.string().trim().min(1).max(4_000),
});

/**
 * OpenMeet AI on the Space canvas. Members only (guests view and comment),
 * rate limited per Space. Streams NDJSON `SpaceAiEvent`s.
 */
export async function POST(request: Request, { params }: RouteContext) {
  const { id: meetingId } = await params;
  const context = await openSpaceRequest(request, meetingId, { edit: true });
  if (context instanceof Response) return context;
  if (context.user.guest) return spaceError("Guests can't use OpenMeet AI.", 403);

  let input: z.infer<typeof body>;
  try {
    input = body.parse(await readJsonBody(request));
  } catch {
    return spaceError("Write a request for OpenMeet AI.", 400);
  }

  const override = Number(process.env.SPACE_AI_RATE_LIMIT);
  const limit = await consumeRateLimit({
    ...RATE_LIMIT_POLICIES.spaceAi,
    ...(Number.isInteger(override) && override > 0 ? { limit: override } : {}),
    headers: request.headers,
    userId: `space:${context.spaceId}`,
  });
  if (!limit.allowed) {
    return spaceError("OpenMeet AI is busy in this Space. Try again in a moment.", 429, {
      "Retry-After": String(Math.max(1, Math.ceil((limit.resetAt.getTime() - Date.now()) / 1000))),
    });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: SpaceAiEvent) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // The reader went away.
        }
      };
      try {
        await runSpaceAi({
          at: input.at,
          emit,
          focus: input.focus ?? null,
          meetingId: context.meeting.id,
          prompt: input.prompt,
          signal: request.signal,
          spaceId: context.spaceId,
          user: { email: context.user.email, id: context.user.id, name: context.user.name },
        });
      } catch (error) {
        if (!request.signal.aborted) console.error("Space AI failed", { error, meetingId });
        emit({ status: "failed", type: "done" });
      } finally {
        try {
          controller.close();
        } catch {
          // Already closed.
        }
      }
    },
  });
  return new Response(stream, {
    headers: { "Cache-Control": "no-store", "Content-Type": "application/x-ndjson", "X-Accel-Buffering": "no" },
  });
}
