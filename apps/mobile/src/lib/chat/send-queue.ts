/**
 * Client ids whose send or upload is queued or in flight. Rows not in here
 * that still say "sending" were orphaned by a restart (settleStalePending),
 * and a retry of an id in here is ignored, so nothing posts twice.
 */
const sendsInFlight = new Set<string>();
export const isSendInFlight = (clientId: string) => sendsInFlight.has(clientId);

/** Every send to one conversation goes out in order, one at a time (TanStack mutation scope). */
export const sendScope = (roomId: string, threadId?: string | null) => ({ id: threadId ? `send:${roomId}:${threadId}` : `send:${roomId}` });

/** Marks a send queued from onMutate until onSettled. */
export function markSendInFlight(clientId: string, inFlight: boolean) {
  if (inFlight) sendsInFlight.add(clientId);
  else sendsInFlight.delete(clientId);
}
