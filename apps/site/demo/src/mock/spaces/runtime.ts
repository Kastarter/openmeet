// Wires the in-browser collab "server": the seeder for new documents, and the
// simulated teammates while a Space's canvas is open.

import { onDocumentOpenChange, setSeeder } from "./collab-registry";
import { seedFromStore } from "./seed-content";
import { startTeammates } from "./teammates";

let started = false;

export function startSpaceRuntime() {
  if (started) return;
  started = true;
  setSeeder(seedFromStore);
  const stops = new Map<string, () => void>();
  onDocumentOpenChange((name, open) => {
    if (!name.startsWith("space:")) return;
    if (open && !stops.has(name)) stops.set(name, startTeammates(name.slice("space:".length)));
    if (!open) {
      stops.get(name)?.();
      stops.delete(name);
    }
  });
}
