export function canDemoteOrgAdmin(activeAdminCount: number) {
  return Number.isSafeInteger(activeAdminCount) && activeAdminCount > 1;
}

export function canDeactivateOrgMember(
  actorUserId: string,
  targetUserId: string,
) {
  return Boolean(actorUserId && targetUserId && actorUserId !== targetUserId);
}
