// Session basics and the things that truly need a server.

import { route } from "../http";
import { serverAction } from "../actions";
import { notAvailable } from "../not-available";

route("GET", "/api/health", () => ({ ok: true, service: "openmeet", signIn: [] }));

// Signing out needs a real session.
serverAction("app/actions.ts#logoutAction", () => {
  notAvailable("Signing out");
  return undefined;
});
