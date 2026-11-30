// The one message for things that truly need a real server or another site
// (signing out, a real OAuth redirect, downloading a file to disk).

import { toast } from "@openmeet/ui";

let lastShown = 0;

export function notAvailable(what?: string) {
  const now = Date.now();
  if (now - lastShown < 800) return;
  lastShown = now;
  toast(what ? `${what} is not available in the demo` : "Not available in the demo", {
    description: "This demo runs in your browser on fake data.",
  });
}
