/**
 * Sends queued webhook retries from inside the web server. It starts from
 * instrumentation.ts when the server boots (so retries left by a restart
 * resume on their own) and again whenever a retry is queued. One loop per
 * process; rows are claimed with SKIP LOCKED, so several web processes are
 * safe.
 */

const POLL_MS = 5_000;

const loopGlobals = globalThis as typeof globalThis & {
  __openmeetAgentWebhookRetryLoop?: ReturnType<typeof setInterval>;
};

let running = false;
let lastErrorLoggedAt = 0;

async function tick() {
  if (running) return;
  running = true;
  try {
    const { processDueAgentWebhookRetries } = await import("@/lib/agents/webhook");
    // Drain in batches while there is a backlog.
    for (let round = 0; round < 5; round += 1) {
      if ((await processDueAgentWebhookRetries(10)) < 10) break;
    }
  } catch (caught) {
    // The database can be down for a while; say so once a minute, not every tick.
    if (Date.now() - lastErrorLoggedAt > 60_000) {
      lastErrorLoggedAt = Date.now();
      console.error("Agent webhook retries could not run", caught);
    }
  } finally {
    running = false;
  }
}

export function ensureAgentWebhookRetryLoop() {
  if (loopGlobals.__openmeetAgentWebhookRetryLoop) return;
  const timer = setInterval(() => void tick(), POLL_MS);
  timer.unref?.();
  loopGlobals.__openmeetAgentWebhookRetryLoop = timer;
  void tick();
}
