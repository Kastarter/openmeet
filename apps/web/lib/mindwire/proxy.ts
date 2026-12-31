import "server-only";

import { z } from "zod";
import { MessagingError, messagingNotFound } from "@/lib/messaging/errors";
import { fetchDaemon, type MindwireComputer } from "./config";
import { agentSettings, type MindwireChatDto } from "./contracts";
import { readBoundedJson, readDaemonJson } from "./read-json";

// The SDK sends 384 KiB chunks, or at most 700 KiB of base64 inline on older daemons.
const maxBodyBytes = 1024 * 1024;
const recordId = /^[a-f0-9]{32}$/;
const file = z.object({
  name: z.string().min(1).max(240).regex(/^[^/\\]+$/).refine((name) => name !== "." && name !== ".."),
  mime: z.string().max(128).regex(/^[\w!#$&^.+-]+\/[\w!#$&^.+-]+$/),
  bytes: z.int().positive().max(16 * 1024 * 1024),
});
const chunk = file.extend({
  offset: z.int().nonnegative(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  data: z.base64().min(1).max(512 * 1024),
});
// Never accept a daemon filesystem path as an attachment.
const attachments = z.array(z.union([
  file.extend({ artifactId: z.string().regex(recordId) }),
  file.omit({ bytes: true }).extend({ data: z.base64().min(1).max(700 * 1024) }),
])).max(8).optional();
const requestId = z.string().min(1).max(128).optional();
const turn = z.object({
  chatId: z.string(),
  message: z.string(),
  requestId,
  queueIfRunning: z.boolean().optional(),
  options: z.object({ attachments }).optional(),
});
const input = z.object({ text: z.string(), requestId, attachments });
const answer = z.object({ text: z.string().optional(), options: z.array(z.string()).optional() });
const respond = answer.extend({
  interactionId: z.string().optional(),
  decision: z.string().optional(),
  answers: z.record(z.string(), answer).optional(),
});
const page = z.object({
  before: z.string().regex(recordId).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
const cursor = z.object({ after: z.coerce.number().int().nonnegative().optional() });

function validate<T>(schema: z.ZodType<T>, value: unknown) {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new MessagingError("Invalid Mindwire request.", 400, "invalid_arguments");
  }
  return result.data;
}

async function readBody<T>(request: Request, schema: z.ZodType<T>) {
  if (!request.body || request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new MessagingError("Mindwire requires JSON.", 415, "unsupported_media_type");
  }
  return validate(schema, await readBoundedJson(request.body, maxBodyBytes));
}

const headers = {
  "Cache-Control": "no-store, no-transform",
  "X-Content-Type-Options": "nosniff",
};

/** Only the operations used by @mindwire-ai/react, scoped to the authenticated chat. */
export async function proxyMindwire(
  request: Request,
  path: string[],
  computer: MindwireComputer,
  chat: MindwireChatDto,
  onAccepted?: (message: string) => Promise<void>,
) {
  async function send(route: string, method = "GET", body?: unknown, stream = false) {
    const accept = stream ? "text/event-stream" : "application/json";
    // Ordinary requests have a deadline for the full body. SSE only needs a
    // deadline for opening the stream, then stays attached until the tab leaves.
    const opening = stream ? new AbortController() : null;
    const timer = opening ? setTimeout(() => opening.abort(), 25_000) : undefined;
    const response = await fetchDaemon(computer, route, {
      method,
      headers: { Accept: accept, ...(body !== undefined && { "Content-Type": "application/json" }) },
      body: JSON.stringify(body),
      signal: AbortSignal.any([request.signal, opening?.signal ?? AbortSignal.timeout(25_000)]),
    }).finally(() => clearTimeout(timer));
    if (!response.ok) {
      await response.body?.cancel();
      if (response.status === 404) throw messagingNotFound();
      if (response.status === 409) {
        throw new MessagingError("The turn has changed. Refresh the chat and try again.", 409, "mindwire_conflict");
      }
      // Keep adapter status semantics (including rejected inputs); never reflect daemon errors.
      const status = [400, 405, 408, 413, 422, 429, 501, 503].includes(response.status) ? response.status : 502;
      throw new MessagingError("Mindwire could not complete this request.", status, "mindwire_error");
    }
    if (response.body && response.headers.get("Content-Type")?.split(";")[0].trim() !== accept) {
      await response.body.cancel();
      throw new MessagingError("Unexpected response from Mindwire.", 502, "mindwire_error");
    }
    return new Response(response.body, {
      status: response.status,
      headers: { ...headers, "Content-Type": accept, ...(stream && { "X-Accel-Buffering": "no" }) },
    });
  }

  const { method } = request;
  const [group, id, action, fileId] = path;
  const query = Object.fromEntries(new URL(request.url).searchParams);
  if (method === "POST" && group === "turns" && path.length === 1) {
    const { options, ...body } = await readBody(request, turn);
    if (body.chatId !== chat.id) throw messagingNotFound();
    const result = await send(`/turns?agent=${chat.agent}`, method, {
      ...body,
      cwd: computer.cwd,
      options: { attachments: options?.attachments, settings: agentSettings[chat.agent] },
    });
    // Metadata is best effort. A failed title update must never cause a duplicate turn.
    await onAccepted?.(body.message).catch(() => console.warn("Mindwire chat title update failed."));
    return result;
  }
  if (group === "chats" && id === chat.id) {
    const base = `/chats/${encodeURIComponent(chat.id)}`;
    if (method === "GET" && path.length === 3 && action === "run") return send(`${base}/run`);
    if (method === "GET" && path.length === 3 && action === "messages") {
      const { limit, before } = validate(page, query);
      const params = new URLSearchParams({ paged: "true", limit: String(limit), agent: chat.agent });
      if (before) params.set("before", before);
      return send(`${base}/messages?${params}`);
    }
    if (method === "PUT" && path.length === 4 && action === "attachments" && recordId.test(fileId)) {
      return send(`${base}/attachments/${fileId}`, method, await readBody(request, chunk));
    }
  }
  // Run and artifact URLs don't contain the chat ID. Verify it before returning
  // the record or forwarding an operation, even for a dedicated daemon.
  const isRecord = method === "GET" && path.length === 2;
  const isRunAction = group === "runs" && path.length === 3 && (
    (method === "GET" && (action === "snapshot" || action === "stream")) ||
    (method === "POST" && (action === "cancel" || action === "respond" || action === "input"))
  );
  if ((group !== "runs" && group !== "artifacts") || !recordId.test(id) || !(isRecord || isRunAction)) {
    throw messagingNotFound();
  }
  const base = `/${group}/${id}`;
  // An artifact can carry a 16 MiB file encoded as base64, plus metadata.
  const record = await readDaemonJson(await send(base), group === "artifacts" ? 23 * 1024 * 1024 : undefined);
  const owner = z.object({ id: z.literal(id), chatId: z.literal(chat.id) });
  if (!owner.safeParse(record).success) throw messagingNotFound();
  if (isRecord) return Response.json(record, { headers });
  if (action === "stream") {
    const { after } = validate(cursor, query);
    return send(`${base}/stream${after === undefined ? "" : `?after=${after}`}`, method, undefined, true);
  }
  if (action === "input") return send(`${base}/input`, method, await readBody(request, input));
  if (action === "respond") return send(`${base}/respond`, method, await readBody(request, respond));
  return send(`${base}/${action}`, method);
}
