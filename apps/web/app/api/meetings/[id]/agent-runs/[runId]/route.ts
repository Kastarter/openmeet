import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth";
import { getMeetingAgentRun, stopMeetingAgentRun } from "@/lib/meeting-agent/service";

export const runtime = "nodejs";

/**
 * A shared meeting agent answer, as seen by the person who asked it: GET for
 * its status (the chat shows Stop while it runs), PATCH `{action: "stop"}` to
 * stop it. Anyone else, and link guests, get 404.
 */

interface RouteContext {
  params: Promise<{ id: string; runId: string }>;
}

const NO_STORE = { "Cache-Control": "no-store" } as const;
const idSchema = z.string().trim().min(1).max(200);
const stopSchema = z.object({ action: z.literal("stop") });

function notFound() {
  return NextResponse.json({ error: "Not found." }, { headers: NO_STORE, status: 404 });
}

async function resolve(context: RouteContext) {
  const [user, params] = await Promise.all([getCurrentUser(), context.params]);
  const meetingId = idSchema.safeParse(params.id);
  const runId = idSchema.safeParse(params.runId);
  if (!user || user.guest || !meetingId.success || !runId.success) return null;
  return { meetingId: meetingId.data, runId: runId.data, userId: user.id };
}

function serialize(run: { id: string; replyMessageId: string | null; status: string }) {
  return NextResponse.json(
    { run: { id: run.id, replyMessageId: run.replyMessageId, status: run.status } },
    { headers: NO_STORE },
  );
}

export async function GET(_request: Request, context: RouteContext) {
  const target = await resolve(context);
  if (!target) return notFound();
  const run = await getMeetingAgentRun(target);
  return run ? serialize(run) : notFound();
}

export async function PATCH(request: Request, context: RouteContext) {
  const target = await resolve(context);
  if (!target) return notFound();
  const body = stopSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: 'action must be "stop".' }, { headers: NO_STORE, status: 400 });
  }
  const run = await stopMeetingAgentRun(target);
  return run ? serialize(run) : notFound();
}
