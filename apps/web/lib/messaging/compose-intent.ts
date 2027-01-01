/**
 * Only a deliberate action in this tab may hand text to the assistant. Keep
 * it out of URLs, persistent storage, request logs and shared links. A copied
 * link (or a reload) can still open the room, but cannot send anything.
 */
interface ComposeIntent {
  mode: "draft" | "send";
  text: string;
}

let pending: (ComposeIntent & { expiresAt: number; id: string; roomId: string }) | null = null;

export function assistantChatPath(roomId: string, text: string, mode: ComposeIntent["mode"]) {
  const id = crypto.randomUUID();
  pending = { expiresAt: Date.now() + 60_000, id, mode, roomId, text };
  return `/chat?${new URLSearchParams({ compose: id, room: roomId })}`;
}

export function takeComposeIntent(id: string, roomId: string): ComposeIntent | null {
  if (!pending || pending.id !== id || pending.roomId !== roomId) return null;
  const { expiresAt, mode, text } = pending;
  pending = null;
  return expiresAt > Date.now() ? { mode, text } : null;
}
