export function messagingPath(roomId: string | null, messageId: string | null = null) {
  const query = new URLSearchParams();
  if (roomId) query.set("room", roomId);
  if (roomId && messageId) query.set("msg", messageId);
  const suffix = query.toString();
  return suffix ? `/chat?${suffix}` : "/chat";
}

export function messagePermalinkPath(roomId: string, messageId: string) {
  return messagingPath(roomId, messageId);
}
