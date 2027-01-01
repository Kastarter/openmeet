import { getVerifiedSessionId } from "@/lib/auth";
import { isMultiTenant } from "@/lib/identity-config";
import { workspaceSessionIsCurrent } from "@/lib/workspaces/membership";
import { handleMessagingApi } from "@/lib/messaging/http";
import { subscribeToMessagingRoom } from "@/lib/messaging/service";

export const dynamic = "force-dynamic";
export const maxDuration = 300;
export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

const encoder = new TextEncoder();

// Each live SSE stream holds a Node function instance AND a dedicated
// Rocket.Chat WebSocket for its whole lifetime, so an unbounded fan-out (one
// user with many tabs) is the most expensive thing this service does. Cap
// concurrent streams per user. This registry is per-instance/best-effort — a
// cross-instance cap needs shared state (Redis) — but it stops the common
// runaway case where a single user pins many streams on one warm instance.
const MAX_STREAMS_PER_USER = (() => {
  const raw = Number(process.env.MESSAGING_SSE_MAX_PER_USER);
  return Number.isInteger(raw) && raw > 0 ? raw : 3;
})();
const activeStreamsByUser = new Map<string, number>();

function serverEvent(event: string, data: unknown) {
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export async function GET(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const cloud = isMultiTenant();
    const sessionId = cloud ? await getVerifiedSessionId(user) : null;
    if (cloud && !sessionId) return new Response(null, { status: 401 });

    const activeForUser = activeStreamsByUser.get(user.id) ?? 0;
    if (activeForUser >= MAX_STREAMS_PER_USER) {
      return new Response(
        JSON.stringify({
          error: "messaging_too_many_streams",
          message: "Too many open message streams. Close other tabs and retry.",
        }),
        {
          headers: { "Cache-Control": "no-store", "Content-Type": "application/json" },
          status: 429,
        },
      );
    }
    activeStreamsByUser.set(user.id, activeForUser + 1);
    let released = false;
    const releaseSlot = () => {
      if (released) return;
      released = true;
      const remaining = (activeStreamsByUser.get(user.id) ?? 1) - 1;
      if (remaining <= 0) activeStreamsByUser.delete(user.id);
      else activeStreamsByUser.set(user.id, remaining);
    };

    const stream = new TransformStream<Uint8Array, Uint8Array>();
    const writer = stream.writable.getWriter();
    let closed = false;
    let live = false;
    let closeSubscription: () => void = () => undefined;
    let heartbeat: ReturnType<typeof setInterval> | undefined;

    const write = (chunk: Uint8Array) => {
      if (closed) return;
      void writer.write(chunk).catch(() => {
        close();
      });
    };
    const close = () => {
      if (closed) return;
      closed = true;
      if (heartbeat) clearInterval(heartbeat);
      request.signal.removeEventListener("abort", close);
      closeSubscription();
      releaseSlot();
      void writer.close().catch(() => undefined);
    };

    // The stream can survive a team switch, a revoked session, or suspension.
    // Validate before forwarding content and also retire idle connections.
    const sendIfCurrent = async (chunk: Uint8Array) => {
      if (closed) return;
      if (sessionId && !(await workspaceSessionIsCurrent({ ...user, sessionId }).catch(() => false))) {
        close();
        return;
      }
      write(chunk);
    };

    let subscription: Awaited<ReturnType<typeof subscribeToMessagingRoom>>;
    try {
      subscription = await subscribeToMessagingRoom(
        user,
        roomId,
        (event) => sendIfCurrent(serverEvent("message", event)),
        (error) => {
          if (!live) return;
          write(serverEvent("upstream-error", { code: error.code, message: error.message }));
          close();
        },
      );
    } catch (error) {
      // Never leak the reserved slot if the upstream subscription fails to open.
      releaseSlot();
      throw error;
    }
    closeSubscription = subscription.close;
    live = true;

    if (closed) {
      closeSubscription();
    } else if (request.signal.aborted) {
      close();
    } else {
      request.signal.addEventListener("abort", close, { once: true });
      write(serverEvent("ready", { roomId }));
      heartbeat = setInterval(() => void sendIfCurrent(encoder.encode(": heartbeat\n\n")), 15_000);
    }

    return new Response(stream.readable, {
      headers: {
        "Cache-Control": "no-cache, no-store, no-transform",
        Connection: "keep-alive",
        "Content-Type": "text/event-stream; charset=utf-8",
        "X-Accel-Buffering": "no",
      },
    });
  });
}
