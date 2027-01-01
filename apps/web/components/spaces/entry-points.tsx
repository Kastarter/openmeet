"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Button, Tooltip, toast } from "@openmeet/ui";
import { RoomEvent, type Participant } from "livekit-client";
import { LayoutDashboard, Loader2, Shapes } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { MeetingDockButton } from "@/components/meeting/meeting-dock";
import { getActiveMeetingRoom, useMeetingRoomEvent } from "@/components/meeting/livekit-room";

/**
 * Ways into a meeting's Space: the call dock, the meeting's Files, file cards
 * in a meeting's chat and the notes page. Each one lands on /m/[slug]/space,
 * which creates the Space on first open.
 */

export function spacePath(slug: string, itemId?: string | null) {
  return `/m/${encodeURIComponent(slug)}/space${itemId ? `?item=${encodeURIComponent(itemId)}` : ""}`;
}

/* -------------------------------------------------------------------------- */
/* Call dock                                                                  */
/* -------------------------------------------------------------------------- */

const SPACE_TOPIC = "openmeet.space";
const encoder = new TextEncoder();
const decoder = new TextDecoder();

/**
 * The call's Space button. It opens the Space for you (the call keeps
 * running in the corner) and asks everyone else in the call to join you there.
 */
export function SpaceDockButton({ slug }: { slug: string }) {
  const router = useRouter();

  useMeetingRoomEvent(
    RoomEvent.DataReceived,
    (payload: Uint8Array, participant?: Participant, _kind?: unknown, topic?: string) => {
      if (topic !== SPACE_TOPIC || !participant || payload.byteLength > 200) return;
      try {
        const message = JSON.parse(decoder.decode(payload)) as { kind?: string };
        if (message.kind !== "space-open") return;
      } catch {
        return;
      }
      toast(`${participant.name || "Someone"} opened the Space`, {
        action: { label: "Join", onClick: () => router.push(`${spacePath(slug)}`) },
        description: "Everyone sees the same files, cursors and comments.",
        duration: 15_000,
        id: "space-open",
      });
    },
    true,
  );

  return (
    <MeetingDockButton
      label="Open Space"
      onClick={() => {
        const room = getActiveMeetingRoom();
        if (room?.state === "connected") {
          void room.localParticipant
            .publishData(encoder.encode(JSON.stringify({ kind: "space-open" })), { reliable: true, topic: SPACE_TOPIC })
            .catch(() => undefined);
        }
        router.push(`/m/${encodeURIComponent(slug)}/space?summon=1`);
      }}
      testId="room-space-button"
    >
      {/* Not a grid: the layout switcher next to it already uses one. */}
      <Shapes className="size-5" />
    </MeetingDockButton>
  );
}

/* -------------------------------------------------------------------------- */
/* Notes page                                                                 */
/* -------------------------------------------------------------------------- */

export function SpaceLinkButton({ slug }: { slug: string }) {
  return (
    <Button
      appearance="outline"
      nativeButton={false}
      render={<Link href={spacePath(slug)} />}
      size="sm"
      startIcon={<LayoutDashboard className="size-4" />}
      variant="secondary"
    >
      Space
    </Button>
  );
}

/* -------------------------------------------------------------------------- */
/* Meeting Files                                                              */
/* -------------------------------------------------------------------------- */

function slugFromPath(pathname: string | null) {
  const match = /^\/m\/([^/]+)/.exec(pathname ?? "");
  return match ? decodeURIComponent(match[1]) : null;
}

/** "Open in Space" for a meeting file (puts it on the canvas if needed). */
export function OpenAttachmentInSpaceButton({
  attachmentId,
  className,
  filename,
  meetingId,
}: {
  attachmentId: string;
  className?: string;
  filename: string;
  meetingId: string;
}) {
  const router = useRouter();
  const slug = slugFromPath(usePathname());
  const [busy, setBusy] = useState(false);
  if (!slug) return null;
  return (
    <Tooltip
      content="Open in Space"
      position="top"
      trigger={
        <button
          aria-label={`Open ${filename} in Space`}
          className={className}
          data-testid="open-in-space"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const response = await workspaceFetch(
                `/api/meetings/${encodeURIComponent(meetingId)}/space/items?slug=${encodeURIComponent(slug)}`,
                {
                  body: JSON.stringify({ attachmentId }),
                  headers: { "Content-Type": "application/json" },
                  method: "POST",
                },
              );
              const body = (await response.json().catch(() => ({}))) as { error?: string; item?: { id: string } };
              if (response.status === 403) {
                router.push(spacePath(slug));
                return;
              }
              if (!response.ok || !body.item) throw new Error(body.error ?? "Could not open the Space.");
              router.push(spacePath(slug, body.item.id));
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Could not open the Space.");
            } finally {
              setBusy(false);
            }
          }}
          title="Open in Space"
          type="button"
        >
          {busy ? <Loader2 aria-hidden="true" className="animate-spin" size={16} /> : <LayoutDashboard aria-hidden="true" size={16} />}
        </button>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Chat file cards                                                            */
/* -------------------------------------------------------------------------- */

const ChatSpaceContext = createContext<{ enabled: boolean } | null>(null);

/** Marks a chat as a meeting's chat, so its file cards offer "Open in Space". */
export function ChatSpaceScope({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  const value = useMemo(() => ({ enabled }), [enabled]);
  return <ChatSpaceContext.Provider value={value}>{children}</ChatSpaceContext.Provider>;
}

const CHAT_FILE_PATTERN = /^\/api\/messaging\/rooms\/([^/]+)\/messages\/([^/]+)\/files\/([^/?#]+)/;

export function OpenChatFileInSpaceButton({ name, url }: { name: string; url: string }) {
  const scope = useContext(ChatSpaceContext);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const match = CHAT_FILE_PATTERN.exec(url);
  if (!scope?.enabled || !match) return null;
  return (
    <button
      aria-label={`Open ${name} in Space`}
      className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      data-testid="chat-open-in-space"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const response = await workspaceFetch(`${match[0]}/space`, { method: "POST" });
          const body = (await response.json().catch(() => ({}))) as { data?: { href: string }; message?: string };
          if (!response.ok || !body.data?.href) throw new Error(body.message ?? "Could not open the Space.");
          router.push(body.data.href);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Could not open the Space.");
        } finally {
          setBusy(false);
        }
      }}
      title="Open in Space"
      type="button"
    >
      {busy ? <Loader2 aria-hidden="true" className="animate-spin" size={16} /> : <LayoutDashboard aria-hidden="true" size={16} />}
    </button>
  );
}
