import { NextResponse } from "next/server";
import { WebhookReceiver } from "livekit-server-sdk";
import { getLiveKitConfig } from "@/lib/livekit";
import { applyEgressInfo } from "@/lib/recording/live-recordings";

export const runtime = "nodejs";

/**
 * LiveKit server webhooks (own LiveKit only). Configure the server with
 * `webhook.urls: [<portal>/api/livekit/webhook]` and the same API key the
 * portal uses; the signed Authorization header is verified here. Only egress
 * events are acted on: `egress_ended` finishes the Recording row.
 */
export async function POST(request: Request) {
  const config = getLiveKitConfig();
  if (!config) {
    return NextResponse.json({ error: "livekit_not_configured" }, { status: 404 });
  }

  const body = await request.text();
  if (body.length > 256 * 1024) {
    return NextResponse.json({ error: "too_large" }, { status: 413 });
  }

  let event;
  try {
    event = await new WebhookReceiver(config.apiKey, config.apiSecret).receive(
      body,
      request.headers.get("authorization") ?? undefined,
    );
  } catch {
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  if ((event.event === "egress_ended" || event.event === "egress_updated") && event.egressInfo) {
    await applyEgressInfo(event.egressInfo);
  }

  return NextResponse.json({ ok: true });
}
