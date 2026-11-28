import "server-only";

import type { IncomingMessage, ServerResponse } from "node:http";
import { Server } from "@hocuspocus/server";
import * as Y from "yjs";

import { prisma } from "@/lib/prisma";
import { openMeetingAttachmentObject } from "@/lib/storage";

import { seedDocFromFile, seedSheetFromFile } from "./import";
import { parseDocName, parseSpaceSignal, sanitizeRect, type SpaceSignal } from "./shared";
import { ensureSheetDoc } from "./sheet-model";
import { type CollabClaims, verifyCollabToken, verifyInternalSignalToken } from "./token";

/**
 * The Spaces collab server: Hocuspocus (Yjs over WebSocket) with
 *
 * - auth on connect from a token minted by the Next app (lib/spaces/token.ts),
 *   pinned to one Space; "comment" tokens are read-only at the server, so a
 *   guest's edits are refused here, not just hidden in the UI;
 * - awareness identity (name, colour, id) rewritten from the token, so nobody
 *   can show up as someone else;
 * - persistence of Yjs state in Postgres (CollabDocument), with the canvas
 *   layout mirrored into SpaceItem rows;
 * - one-time import of the file a doc or sheet card was made from;
 * - an internal HTTP API for the Next app: /internal/signal (rebroadcast a
 *   change to everyone on a canvas) and /internal/state (current Yjs state for
 *   exports). Both need a server-minted token.
 *
 * scripts/collab-server.mjs runs it. An agent that edits files later joins as
 * one more Yjs peer through the same server.
 */

interface CollabContext {
  /** Absent for the server's own direct connections (OpenMeet AI). */
  user?: CollabClaims;
}

const MAX_IMPORT_BYTES = 25 * 1024 * 1024;

async function readAttachmentBytes(storageKey: string) {
  const object = await openMeetingAttachmentObject(storageKey);
  const bytes = new Uint8Array(await new Response(object.body as BodyInit).arrayBuffer());
  if (bytes.byteLength > MAX_IMPORT_BYTES) throw new Error("File is too large to import.");
  return bytes;
}

async function seedItemDocument(document: Y.Doc, itemId: string) {
  const item = await prisma.spaceItem.findUnique({
    select: {
      attachment: { select: { contentType: true, filename: true, storageKey: true } },
      kind: true,
    },
    where: { id: itemId },
  });
  if (!item) return;
  if (item.attachment) {
    try {
      const bytes = await readAttachmentBytes(item.attachment.storageKey);
      const file = { bytes, contentType: item.attachment.contentType, filename: item.attachment.filename };
      if (item.kind === "doc") await seedDocFromFile(document, file);
      if (item.kind === "sheet") seedSheetFromFile(document, file);
    } catch (error) {
      console.error("[collab] import failed; starting empty", {
        error: error instanceof Error ? error.message : String(error),
        itemId,
      });
    }
  }
  if (item.kind === "sheet") ensureSheetDoc(document);
}

async function mirrorLayout(spaceId: string, document: Y.Doc) {
  const layout = document.getMap<unknown>("layout");
  const updates: Array<{ id: string; rect: NonNullable<ReturnType<typeof sanitizeRect>> }> = [];
  layout.forEach((value, id) => {
    const rect = sanitizeRect(value);
    if (rect && id.length <= 64) updates.push({ id, rect });
  });
  if (updates.length === 0) return;
  const known = new Set(
    (
      await prisma.spaceItem.findMany({
        select: { id: true },
        where: { id: { in: updates.map((update) => update.id) }, spaceId },
      })
    ).map((row) => row.id),
  );
  await prisma.$transaction(
    updates
      .filter((update) => known.has(update.id))
      .map((update) =>
        prisma.spaceItem.update({
          data: { h: update.rect.h, w: update.rect.w, x: update.rect.x, y: update.rect.y, z: update.rect.z },
          where: { id: update.id },
        }),
      ),
  );
}

function bearer(request: IncomingMessage) {
  const header = request.headers.authorization ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

async function readBody(request: IncomingMessage, limit = 64 * 1024) {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += (chunk as Buffer).length;
    if (size > limit) throw new Error("Body too large.");
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function send(response: ServerResponse, status: number, body?: string | Uint8Array, type = "application/json") {
  response.writeHead(status, { "Cache-Control": "no-store", "Content-Type": type });
  response.end(body);
}

export function createCollabServer(options: { host: string; port: number }) {
  const server: Server<CollabContext> = new Server<CollabContext>({
    address: options.host,
    debounce: 1_000,
    maxDebounce: 6_000,
    name: "openmeet-collab",
    port: options.port,
    quiet: true,
    stopOnSignals: false,
    timeout: 30_000,
    websocketOptions: { maxPayload: 16 * 1024 * 1024 },

    async onAuthenticate({ connectionConfig, documentName, token }) {
      let claims: CollabClaims;
      try {
        claims = await verifyCollabToken(token);
      } catch {
        throw new Error("Not authorized.");
      }
      const parsed = parseDocName(documentName);
      if (!parsed) throw new Error("Unknown document.");
      if (parsed.type === "space") {
        if (parsed.id !== claims.spaceId) throw new Error("Not authorized.");
      } else {
        const item = await prisma.spaceItem.findFirst({
          select: { kind: true },
          where: { id: parsed.id, spaceId: claims.spaceId },
        });
        if (!item || item.kind === "file") throw new Error("Not authorized.");
      }
      connectionConfig.readOnly = claims.role !== "edit";
      return { user: claims };
    },

    async onLoadDocument({ document, documentName }) {
      const parsed = parseDocName(documentName);
      if (!parsed) return document;
      const stored = await prisma.collabDocument.findUnique({ select: { state: true }, where: { name: documentName } });
      if (stored) {
        Y.applyUpdate(document, new Uint8Array(stored.state));
      } else if (parsed.type === "item") {
        await seedItemDocument(document, parsed.id);
      }
      return document;
    },

    async onStoreDocument({ document, documentName }) {
      const parsed = parseDocName(documentName);
      if (!parsed) return;
      let spaceId = parsed.id;
      if (parsed.type === "item") {
        const item = await prisma.spaceItem.findUnique({ select: { spaceId: true }, where: { id: parsed.id } });
        if (!item) return; // The card was removed; drop its state.
        spaceId = item.spaceId;
      }
      const state = Buffer.from(Y.encodeStateAsUpdate(document));
      await prisma.collabDocument.upsert({
        create: { name: documentName, spaceId, state },
        update: { state },
        where: { name: documentName },
      });
      if (parsed.type === "space") await mirrorLayout(spaceId, document);
    },

    async beforeHandleAwareness({ context, states }) {
      const user = context?.user;
      if (!user) return;
      for (const state of states.values()) {
        if (!state) continue;
        state.user = { color: user.color, id: user.userId, name: user.name, role: user.role };
      }
    },

    async onStateless({ connection, document, documentName, payload }) {
      // Clients may only summon others to what they are looking at; every
      // other signal comes from the Next app through /internal/signal.
      const signal = parseSpaceSignal(payload);
      const user = (connection.context as CollabContext | undefined)?.user;
      if (!signal || signal.t !== "summon" || !user || !documentName.startsWith("space:")) return;
      document.broadcastStateless(
        JSON.stringify({ by: user.userId, itemId: signal.itemId, name: user.name, t: "summon" } satisfies SpaceSignal),
      );
    },

    async onRequest({ request, response }) {
      const url = new URL(request.url ?? "/", "http://collab.internal");
      if (request.method === "GET" && url.pathname === "/health") {
        send(response, 200, JSON.stringify({ documents: server.hocuspocus.getDocumentsCount(), ok: true }));
        throw null;
      }
      if (url.pathname === "/internal/signal" && request.method === "POST") {
        try {
          const { spaceId } = await verifyInternalSignalToken(bearer(request));
          const body = JSON.parse(await readBody(request)) as { signal?: unknown; spaceId?: unknown };
          const signal = parseSpaceSignal(JSON.stringify(body.signal ?? null));
          if (!signal || body.spaceId !== spaceId) {
            send(response, 400, JSON.stringify({ error: "Bad signal." }));
            throw null;
          }
          const document = server.hocuspocus.documents.get(`space:${spaceId}`);
          document?.broadcastStateless(JSON.stringify(signal));
          send(response, document ? 204 : 404);
        } catch (error) {
          if (error !== null) send(response, 401, JSON.stringify({ error: "Not authorized." }));
        }
        throw null;
      }
      if (url.pathname === "/internal/apply" && request.method === "POST") {
        // OpenMeet AI writes (suggestions) as one more Yjs peer: the update is
        // applied to the live document, so everyone sees it and it persists.
        try {
          const { spaceId } = await verifyInternalSignalToken(bearer(request));
          const name = url.searchParams.get("name") ?? "";
          const parsed = parseDocName(name);
          if (parsed?.type !== "item") {
            send(response, 400, JSON.stringify({ error: "Bad document." }));
            throw null;
          }
          const item = await prisma.spaceItem.findFirst({ select: { kind: true }, where: { id: parsed.id, spaceId } });
          if (!item || item.kind === "file") {
            send(response, 403);
            throw null;
          }
          const update = Buffer.from(await readBody(request, 4 * 1024 * 1024), "base64");
          const connection = await server.hocuspocus.openDirectConnection(name, {});
          await connection.transact((document) => Y.applyUpdate(document, new Uint8Array(update), "openmeet-ai"));
          await connection.disconnect();
          send(response, 204);
        } catch (error) {
          if (error !== null) send(response, 401, JSON.stringify({ error: "Not authorized." }));
        }
        throw null;
      }
      if (url.pathname === "/internal/state" && request.method === "GET") {
        try {
          const { spaceId } = await verifyInternalSignalToken(bearer(request));
          const name = url.searchParams.get("name") ?? "";
          const document = server.hocuspocus.documents.get(name);
          if (!document || !parseDocName(name)) {
            send(response, 404);
            throw null;
          }
          const parsed = parseDocName(name);
          if (parsed?.type === "space" && parsed.id !== spaceId) {
            send(response, 403);
            throw null;
          }
          if (parsed?.type === "item") {
            const item = await prisma.spaceItem.findFirst({ select: { id: true }, where: { id: parsed.id, spaceId } });
            if (!item) {
              send(response, 403);
              throw null;
            }
          }
          send(response, 200, Y.encodeStateAsUpdate(document), "application/octet-stream");
        } catch (error) {
          if (error !== null) send(response, 401, JSON.stringify({ error: "Not authorized." }));
        }
        throw null;
      }
    },
  });

  return server;
}
