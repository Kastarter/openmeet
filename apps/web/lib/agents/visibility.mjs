/**
 * Private agents installed only in private groups are visible to the
 * members of those groups. Returns the agents with an install in one of the
 * viewer's joined rooms, without their `installs` list.
 *
 * @template {{ installs: { roomId: string }[] }} T
 * @param {readonly T[]} agents
 * @param {Iterable<string>} joinedRoomIds
 */
export function agentsInJoinedRooms(agents, joinedRoomIds) {
  const joined = new Set(joinedRoomIds);
  return agents
    .filter((agent) => agent.installs.some((install) => joined.has(install.roomId)))
    .map((agent) => {
      const row = { ...agent };
      delete row.installs;
      return row;
    });
}

/**
 * A private agent serves only its creator. Returns the reply to post for
 * anyone else, or null when the invoker may use the agent. Checked where a
 * trigger is dispatched, before any rate-limit slot, placeholder or webhook.
 *
 * @param {{ createdById: string | null; createdBy?: { name?: string | null } | null; visibility: string }} agent
 * @param {string} invokerId
 */
export function privateAgentRefusal(agent, invokerId) {
  if (agent.visibility === "workspace" || invokerId === agent.createdById) return null;
  const owner = agent.createdBy?.name?.trim() || "its creator";
  return `I'm a private agent, so only ${owner} can use me. Ask ${owner} to share me with the workspace.`;
}
