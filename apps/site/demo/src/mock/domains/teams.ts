// The demo uses local session storage. No mail leaves the browser.
import type { TeamAction, TeamsView } from "@/lib/workspaces/contracts";
import { db, newId } from "../db";
import { httpError, route } from "../http";
import { ORGANIZATION } from "../people";
import { provide } from "../services";
import { DAY } from "../story";

type TeamDemo = Omit<TeamsView, "sent"> & {
  sent: Array<TeamsView["sent"][number] & { teamId: string }>;
};

const teams = db.define<TeamDemo>("teams", ({ now }) => ({
  activeId: ORGANIZATION.id,
  invitations: [{
    expiresAt: new Date(now + 5 * DAY).toISOString(),
    id: "demo-invitation",
    name: "Fieldstone Labs",
  }],
  sent: [],
  teams: [
    { id: ORGANIZATION.id, name: ORGANIZATION.name, role: "admin" },
    { id: "demo-project", name: "Project Atlas", role: "member" },
  ],
}));

export function currentTeam() {
  const state = teams();
  return state.teams.find((team) => team.id === state.activeId)!;
}

provide("teams.active", currentTeam);

export function teamsView(): TeamsView {
  const state = teams();
  return {
    ...state,
    sent: state.sent.filter(({ teamId }) => teamId === state.activeId)
      .map(({ email, expiresAt, id }) => ({ email, expiresAt, id })),
  };
}

route("GET", "/api/teams", teamsView);
route("POST", "/api/teams", ({ body }) => {
  const state = teams();
  const input = body as TeamAction & { activeId: string };
  if (input.activeId !== state.activeId) httpError(409);
  switch (input.action) {
    case "create": {
      const team = { id: newId("team"), name: input.name, role: "admin" as const };
      state.teams.push(team);
      state.activeId = team.id;
      break;
    }
    case "switch":
      if (!state.teams.some(({ id }) => id === input.teamId)) httpError(404);
      state.activeId = input.teamId;
      break;
    case "invite":
      if (currentTeam().role !== "admin") httpError(403);
      if (teamsView().sent.some(({ email }) => email === input.email)) {
        httpError(409, { error: "There is already an invitation for that email." });
      }
      state.sent.push({
        email: input.email,
        expiresAt: new Date(Date.now() + 7 * DAY).toISOString(),
        id: newId("invitation"),
        teamId: state.activeId,
      });
      break;
    case "revoke":
      if (currentTeam().role !== "admin") httpError(403);
      state.sent = state.sent.filter(({ id, teamId }) => teamId !== state.activeId || id !== input.invitationId);
      break;
    case "accept":
    case "decline": {
      const invite = state.invitations.find(({ id }) => id === input.invitationId);
      if (!invite) httpError(404);
      state.invitations = state.invitations.filter(({ id }) => id !== invite.id);
      if (input.action === "accept") {
        state.activeId = newId("team");
        state.teams.push({ id: state.activeId, name: invite.name, role: "member" });
      }
      break;
    }
  }
  db.commit();
  db.flush();
  return { activeId: state.activeId, ...(input.action === "invite" ? { emailed: false } : {}) };
});
