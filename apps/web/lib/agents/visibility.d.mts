export function agentsInJoinedRooms<T extends { installs: { roomId: string }[] }>(
  agents: readonly T[],
  joinedRoomIds: Iterable<string>,
): Omit<T, "installs">[];

export function privateAgentRefusal(
  agent: { createdById: string | null; createdBy?: { name?: string | null } | null; visibility: string },
  invokerId: string,
): string | null;
