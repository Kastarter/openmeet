"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { useCallback, useEffect, useState } from "react";

/**
 * Client seam for the two persisted meeting-notes annotation collections.
 *
 * There is deliberately no mock data here. `prisma/schema.prisma` currently has
 * no comment or clip model (grepped: `MeetingChatMessage`, `MeetingAttachment`,
 * `MeetingNote`, `WebinarQuestion` are the closest existing rows and none of them
 * fit), and this component does not own that file. So the UI talks to the real
 * routes below and, until they exist, reports `unavailable` and says so on screen
 * rather than inventing rows.
 *
 * Required follow-up (owner of prisma/schema.prisma + app/api):
 *   model MeetingNoteComment {
 *     id              String   @id @default(cuid())
 *     meetingId       String
 *     authorId        String
 *     body            String
 *     transcriptIndex Int?
 *     createdAt       DateTime @default(now())
 *     updatedAt       DateTime @default(now()) @updatedAt
 *     meeting Meeting @relation(fields: [meetingId], references: [id], onDelete: Cascade)
 *     author  User    @relation(fields: [authorId], references: [id], onDelete: Cascade)
 *     @@index([meetingId, createdAt])
 *   }
 *   model MeetingNoteClip {
 *     id              String   @id @default(cuid())
 *     meetingId       String
 *     capturedById    String
 *     recordingId     String?
 *     startSeconds    Float
 *     transcriptIndex Int?
 *     speaker         String?
 *     caption         String
 *     createdAt       DateTime @default(now())
 *     meeting   Meeting    @relation(fields: [meetingId], references: [id], onDelete: Cascade)
 *     capturedBy User      @relation(fields: [capturedById], references: [id], onDelete: Cascade)
 *     recording  Recording? @relation(fields: [recordingId], references: [id], onDelete: SetNull)
 *     @@index([meetingId, startSeconds])
 *   }
 *
 * Routes must authorize with the same participant scope the notes page already
 * uses (`visibleMeetingByIdWhere`), exactly like
 * `app/api/meetings/[meetingId]/chat` does.
 */

export const NOTE_COMMENTS_PATH = (meetingId: string) =>
  `/api/meetings/${encodeURIComponent(meetingId)}/note-comments`;

export const NOTE_CLIPS_PATH = (meetingId: string) =>
  `/api/meetings/${encodeURIComponent(meetingId)}/note-clips`;

export interface NoteComment {
  authorName: string;
  body: string;
  createdAt: string;
  id: string;
  transcriptIndex: number | null;
}

export interface NoteClip {
  capturedByName: string;
  caption: string;
  createdAt: string;
  id: string;
  speaker: string | null;
  startSeconds: number;
  transcriptIndex: number | null;
}

export type AnnotationStatus = "error" | "loading" | "ready" | "unavailable";

function stringOrNull(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function intOrNull(value: unknown) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.trunc(value)
    : null;
}

function parseComment(value: unknown): NoteComment | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const id = stringOrNull(record.id);
  const body = stringOrNull(record.body) ?? stringOrNull(record.text);
  if (!id || !body) return null;

  return {
    authorName:
      stringOrNull(record.authorName) ??
      stringOrNull(record.author) ??
      "Participant",
    body,
    createdAt: stringOrNull(record.createdAt) ?? new Date().toISOString(),
    id,
    transcriptIndex: intOrNull(record.transcriptIndex),
  };
}

function parseClip(value: unknown): NoteClip | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const id = stringOrNull(record.id);
  const startSeconds =
    typeof record.startSeconds === "number" &&
    Number.isFinite(record.startSeconds)
      ? Math.max(0, record.startSeconds)
      : null;
  if (!id || startSeconds === null) return null;

  return {
    capturedByName:
      stringOrNull(record.capturedByName) ??
      stringOrNull(record.capturedBy) ??
      "Participant",
    caption: stringOrNull(record.caption) ?? stringOrNull(record.text) ?? "",
    createdAt: stringOrNull(record.createdAt) ?? new Date().toISOString(),
    id,
    speaker: stringOrNull(record.speaker),
    startSeconds,
    transcriptIndex: intOrNull(record.transcriptIndex),
  };
}

async function readCollection<T>(
  response: Response,
  key: string,
  parse: (value: unknown) => T | null,
): Promise<T[]> {
  const body: unknown = await response.json();
  const raw =
    body && typeof body === "object"
      ? (body as Record<string, unknown>)[key]
      : null;

  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .map((item) => parse(item))
    .filter((item): item is T => item !== null);
}

interface AnnotationCollection<T> {
  items: T[];
  reload: () => void;
  status: AnnotationStatus;
}

function useAnnotationCollection<T>({
  key,
  parse,
  url,
}: {
  key: string;
  parse: (value: unknown) => T | null;
  url: string;
}): AnnotationCollection<T> & { setItems: (next: T[]) => void } {
  const [items, setItems] = useState<T[]>([]);
  const [status, setStatus] = useState<AnnotationStatus>("loading");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void (async () => {
      setStatus("loading");

      try {
        const response = await workspaceFetch(url, {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });

        if (!active) return;

        // The persistence route is not deployed on this environment yet. That is
        // an honest "not available", not a failure the user can retry away.
        if (response.status === 404 || response.status === 501) {
          setItems([]);
          setStatus("unavailable");
          return;
        }

        if (!response.ok) {
          setStatus("error");
          return;
        }

        const parsed = await readCollection(response, key, parse);
        if (!active) return;

        setItems(parsed);
        setStatus("ready");
      } catch (error) {
        if (!active || (error instanceof Error && error.name === "AbortError")) {
          return;
        }
        setStatus("error");
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
    // `parse` is a module-level function in every call site, so this effect is
    // driven only by the target URL and an explicit reload.
  }, [key, parse, reloadToken, url]);

  const reload = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  return { items, reload, setItems, status };
}

export function useNoteComments(meetingId: string) {
  const url = NOTE_COMMENTS_PATH(meetingId);
  const { items, reload, setItems, status } = useAnnotationCollection({
    key: "comments",
    parse: parseComment,
    url,
  });

  const create = useCallback(
    async (input: { body: string; transcriptIndex?: number | null }) => {
      const response = await workspaceFetch(url, {
        body: JSON.stringify({
          body: input.body,
          transcriptIndex: input.transcriptIndex ?? null,
        }),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(
          response.status === 404 || response.status === 501
            ? "Comments are not enabled on this environment yet."
            : "Your comment could not be saved. Try again.",
        );
      }

      const body: unknown = await response.json();
      const created =
        body && typeof body === "object"
          ? parseComment((body as Record<string, unknown>).comment ?? body)
          : null;

      if (created) {
        setItems([...items, created]);
      } else {
        reload();
      }
    },
    [items, reload, setItems, url],
  );

  return { comments: items, create, reload, status };
}

export function useNoteClips(meetingId: string) {
  const url = NOTE_CLIPS_PATH(meetingId);
  const { items, reload, setItems, status } = useAnnotationCollection({
    key: "clips",
    parse: parseClip,
    url,
  });

  const create = useCallback(
    async (input: {
      caption: string;
      speaker: string | null;
      startSeconds: number;
      transcriptIndex: number | null;
    }) => {
      const response = await workspaceFetch(url, {
        body: JSON.stringify(input),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(
          response.status === 404 || response.status === 501
            ? "Clips are not enabled on this environment yet."
            : "That clip could not be saved. Try again.",
        );
      }

      const body: unknown = await response.json();
      const created =
        body && typeof body === "object"
          ? parseClip((body as Record<string, unknown>).clip ?? body)
          : null;

      if (created) {
        setItems(
          [...items, created].sort(
            (left, right) => left.startSeconds - right.startSeconds,
          ),
        );
      } else {
        reload();
      }
    },
    [items, reload, setItems, url],
  );

  return { clips: items, create, reload, status };
}
