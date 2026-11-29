/**
 * Client ids whose send is queued or in flight. A row can look failed (a
 * paused send while offline is "stale" after 30 s, see settleStalePending)
 * while its mutation still runs; retrying it then would post it twice.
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
