import "server-only";

import { z } from "zod";
import { openAgentSecret, sealAgentSecret } from "@/lib/agents/secret-box";
import { MessagingError, messagingForbidden, messagingNotFound } from "@/lib/messaging/errors";
import { handleMessagingApi, readMessagingJson } from "@/lib/messaging/http";
import { prisma } from "@/lib/prisma";
import { agentSchema, canUseMindwire, checkAgent, projectKey, verifyComputer, type MindwireComputer } from "./config";
import type { MindwireChatDto } from "./contracts";

interface Access {
  computer: MindwireComputer;
  scope: { userId: string; project: string; agent: { in: string[] } };
}

export function handleViewer(
  request: Request,
  action: (userId: string) => Promise<Response>,
) {
  const upload = request.method === "PUT";
  const read = request.method === "GET";
  return handleMessagingApi(async (user) => {
    // All SDK requests carry this non-simple header, even bodyless Stop.
    if (request.headers.get("X-OpenMeet-Mindwire") !== "1") throw messagingForbidden();
    if (!canUseMindwire(user)) throw messagingForbidden();
    return action(user.id);
  }, {
    rateLimit: {
      scope: upload ? "mindwire-upload" : read ? "mindwire-read" : "mindwire-write",
      limit: upload ? 400 : read ? 180 : 30,
    },
  });
}

export async function connect(userId: string, request: Request) {
  const computer = await verifyComputer(await readMessagingJson(request), request.signal);
  const sealed = sealAgentSecret(JSON.stringify(computer));
  const { count } = await prisma.mindwireConnection.createMany({
    data: [{ userId, sealed }], skipDuplicates: true,
  });
  if (!count) throw new MessagingError("Already connected.", 409, "already_connected");
}

export async function disconnect(userId: string, request: Request) {
  const row = await prisma.mindwireConnection.findUnique({ where: { userId } });
  if (!row) return;
  const project = z.object({ project: z.string() }).safeParse(await readMessagingJson(request));
  if (!project.success || project.data.project !== projectKey(JSON.parse(openAgentSecret(row.sealed)))) {
    throw new MessagingError("The project changed. Refresh before disconnecting.", 409, "project_changed");
  }
  await prisma.mindwireConnection.deleteMany({ where: { userId, sealed: row.sealed } });
}

export async function getAccess(userId: string): Promise<Access | null> {
  const row = await prisma.mindwireConnection.findUnique({ where: { userId } });
  if (!row) return null;
  const computer: MindwireComputer = JSON.parse(openAgentSecret(row.sealed));
  return {
    computer,
    scope: { userId, project: projectKey(computer), agent: { in: computer.agents } },
  };
}

export function handleMindwire(request: Request, action: (access: Access) => Promise<Response>) {
  return handleViewer(request, async (userId) => {
    const access = await getAccess(userId);
    if (!access) throw messagingNotFound();
    return action(access);
  });
}

const select = { id: true, title: true, agent: true } as const;

function toDto(row: { id: string; title: string; agent: string }): MindwireChatDto {
  return { ...row, agent: agentSchema.parse(row.agent) };
}

export async function listChats({ scope }: Access) {
  const rows = await prisma.mindwireChat.findMany({ where: scope, select, orderBy: { updatedAt: "desc" } });
  return rows.map(toDto);
}

export async function findChat({ scope }: Access, id: string) {
  const row = await prisma.mindwireChat.findFirst({ where: { ...scope, id }, select });
  if (!row) throw messagingNotFound();
  return toDto(row);
}

const newChat = z.object({
  agent: agentSchema,
  project: z.string(),
  title: z.string().trim().max(120).default(""),
}).strict();

export async function createChat({ computer, scope }: Access, request: Request) {
  const parsed = newChat.safeParse(await readMessagingJson(request));
  if (!parsed.success) throw new MessagingError("Invalid Mindwire chat.", 400, "invalid_arguments");
  const { agent, title, project } = parsed.data;
  if (project !== scope.project) {
    throw new MessagingError("The project changed. Refresh before connecting.", 409, "project_changed");
  }
  if (!computer.agents.includes(agent)) throw messagingForbidden();
  const { status } = await checkAgent(computer, agent, request.signal);
  if (status !== "ready") throw new MessagingError("Check the CLI on the Mindwire host.", 409, "agent_not_ready");
  return toDto(await prisma.mindwireChat.create({
    data: { userId: scope.userId, project: scope.project, agent, title },
    select,
  }));
}

export async function recordTurn({ scope }: Access, chat: MindwireChatDto, message: string) {
  // A racing first turn must not overwrite another title.
  const title = chat.title || Array.from(message.trim().replace(/\s+/g, " ")).slice(0, 80).join("");
  await prisma.mindwireChat.updateMany({
    where: { ...scope, id: chat.id, title: chat.title },
    data: { title, updatedAt: new Date() },
  });
}

export async function removeChat({ scope }: Access, id: string) {
  const result = await prisma.mindwireChat.deleteMany({ where: { ...scope, id } });
  if (!result.count) throw messagingNotFound();
}
