/** /api/teams returns the same JSON to the portal and the native client. */
export interface TeamsView {
  activeId: string;
  teams: { id: string; name: string; role: "admin" | "member" }[];
  invitations: { id: string; name: string; expiresAt: string }[];
  sent: { id: string; email: string; expiresAt: string }[];
}

export type TeamAction =
  | { action: "create"; name: string }
  | { action: "switch"; teamId: string }
  | { action: "invite"; email: string }
  | { action: "revoke" | "accept" | "decline"; invitationId: string };
