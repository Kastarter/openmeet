import "server-only";

import { createHash } from "node:crypto";
import { posix, win32 } from "node:path";
import { z } from "zod";
import type { CurrentUser } from "@/lib/auth";
import { agentOutboundFetch } from "@/lib/agents/url-safety";
import { MessagingError } from "@/lib/messaging/errors";
import { agentNames, type MindwireAgent, type MindwireAgentDto } from "./contracts";
import { readDaemonJson } from "./read-json";

export const agentSchema = z.enum(Object.keys(agentNames) as MindwireAgent[]);

export function canUseMindwire(user: Pick<CurrentUser, "sessionScope" | "betterAuthSession">) {
  // The shared access code does not prove ownership of the email entered.
  return process.env.OPENMEET_MINDWIRE_ENABLED === "1" && user.sessionScope === "full" && !!user.betterAuthSession;
}

const connection = z.object({
  url: z.url().max(2000).transform((value, context) => {
    const url = new URL(value);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      (url.protocol !== "https:" && !(url.protocol === "http:" && local)) ||
      url.username || url.password || url.search || url.hash || url.pathname !== "/"
    ) {
      context.addIssue({ code: "custom", message: "Use a Mindwire server origin." });
      return z.NEVER;
    }
    return url.origin;
  }),
  token: z.string().trim().min(1).max(4096).regex(/^[!-~]+$/),
  cwd: z.string().trim().max(2000).refine((path) =>
    !/[\x00-\x1f]/.test(path) && (posix.isAbsolute(path) || (win32.isAbsolute(path) && /^[a-z]:/i.test(path)))),
}).strict();

export type MindwireComputer = z.infer<typeof connection> & { agents: MindwireAgent[] };

export function projectKey({ url, cwd }: MindwireComputer) {
  // Changing projects must not silently resume work elsewhere. Token rotation is safe.
  return createHash("sha256").update(JSON.stringify([url, cwd])).digest("hex");
}

export async function fetchDaemon(
  computer: Pick<MindwireComputer, "url" | "token">,
  path: string,
  init: RequestInit,
) {
  const headers = new Headers(init.headers);
  if (computer.token) headers.set("Authorization", `Bearer ${computer.token}`);
  try {
    // Revalidate DNS on every connection. Never follow redirects with credentials.
    return await agentOutboundFetch(computer.url + path, { ...init, headers, cache: "no-store", redirect: "error" });
  } catch {
    throw new MessagingError("Cannot reach the Mindwire daemon.", 502, "mindwire_unavailable");
  }
}

const catalog = z.object({ agents: z.array(z.object({ id: z.string() })) });

export async function verifyComputer(input: unknown, signal: AbortSignal): Promise<MindwireComputer> {
  const parsed = connection.safeParse(input);
  if (!parsed.success) {
    throw new MessagingError("Enter the server URL, token and absolute folder path.", 400, "invalid_connection");
  }
  const computer = parsed.data;
  const init = { signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]) };
  const probe = await fetchDaemon({ url: computer.url, token: "" }, "/healthz", init);
  await probe.body?.cancel();
  if (probe.status !== 401) {
    throw new MessagingError("Mindwire must require authentication.", 400, "insecure_daemon");
  }
  const response = await fetchDaemon(computer, "/catalog", init);
  if (!response.ok) {
    await response.body?.cancel();
    throw new MessagingError("Check the Mindwire URL and API token.", 400, "mindwire_unauthorized");
  }
  const data = catalog.safeParse(await readDaemonJson(response));
  const agents = data.success ? data.data.agents.map(({ id }) => id)
    .filter((id): id is MindwireAgent => Object.hasOwn(agentNames, id)) : [];
  if (!agents.length) throw new MessagingError("No supported CLI agents found.", 400, "unsupported_daemon");
  return { ...computer, agents: [...new Set(agents)] };
}

const agentInfo = z.object({
  agentType: agentSchema,
  installedVersion: z.string().optional(),
  authStatus: z.object({ configured: z.boolean(), signedOut: z.boolean().optional() }).optional(),
  software: z.object({ compatibility: z.string(), needsSetup: z.boolean().optional() }).optional(),
});

export async function checkAgent(
  computer: MindwireComputer,
  id: MindwireAgent,
  signal: AbortSignal,
): Promise<MindwireAgentDto> {
  try {
    const response = await fetchDaemon(computer, `/agent?agent=${id}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    });
    if (!response.ok) {
      await response.body?.cancel();
      return { id, status: "unavailable" };
    }
    const info = agentInfo.parse(await readDaemonJson(response));
    if (info.agentType !== id || info.software?.compatibility === "incompatible") return { id, status: "unavailable" };
    if (!info.installedVersion || info.software?.needsSetup || info.software?.compatibility === "not_installed") {
      return { id, status: "not_installed" };
    }
    const ready = info.authStatus?.configured && !info.authStatus.signedOut;
    return { id, status: ready ? "ready" : "sign_in" };
  } catch {
    return { id, status: "unavailable" };
  }
}
