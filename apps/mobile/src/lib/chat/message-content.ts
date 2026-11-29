import type { Message } from "../api/types";
import { EMOJI } from "./emoji-data";

/* ---------------------------------------------------------------- files */

export interface ImageMedia {
  height: number | null;
  key: string;
  kind: "image";
  name: string;
  /** Tiny base64 JPEG Rocket.Chat stores for a blurred placeholder. */
  preview: string | null;
  size: number | null;
  /** Small rendition for the timeline. */
  thumbnailUrl: string;
  type: string;
  /** Full file. */
  url: string;
  width: number | null;
}

export interface FileMedia {
  key: string;
  kind: "file";
  name: string;
  size: number | null;
  type: string | null;
  url: string;
}

export type MessageMedia = FileMedia | ImageMedia;

// Root-relative only: an absolute or "@host/…" URL would send the session cookie elsewhere.
const PROXY_PATH = /^\/api\/messaging\/rooms\/[^/?#@\\]+\/messages\/[^/?#@\\]+\/files\/([^/?#@\\]+)(?:[/?#]|$)/;

/** File id from a portal proxy path, or null for anything else (never fetch an arbitrary URL). */
export function proxyFileId(url: string | null | undefined) {
  const match = url ? PROXY_PATH.exec(url) : null;
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

function numberOr(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Everything a message carries, in display order, mirroring the web
 * (`messageAttachmentEntries`): Rocket.Chat describes an uploaded image twice,
 * as a file plus an attachment with a thumbnail, so the image wins and the
 * duplicate file and thumbnail are dropped. Only portal proxy URLs are kept.
 */
export function messageMedia(message: Pick<Message, "attachments" | "files">): MessageMedia[] {
  const files = message.files ?? [];
  const byId = new Map(files.flatMap((file) => (file.id ? [[file.id, file] as const] : [])));
  const used = new Set<string>();
  const media: MessageMedia[] = [];

  (message.attachments ?? []).forEach((attachment, index) => {
    const imageId = proxyFileId(attachment.imageUrl);
    if (!imageId || !attachment.imageUrl) return;
    const linkId = proxyFileId(attachment.titleLink ?? attachment.link);
    const full = (linkId && byId.get(linkId)) || byId.get(imageId);
    used.add(imageId);
    if (linkId) used.add(linkId);
    const dimensions = (attachment.metadata?.image_dimensions ?? null) as { height?: unknown; width?: unknown } | null;
    const preview = attachment.metadata?.image_preview;
    media.push({
      height: numberOr(dimensions?.height),
      key: `image-${imageId}-${index}`,
      kind: "image",
      name: full?.name ?? attachment.title ?? "Image",
      preview: typeof preview === "string" && preview.length < 20_000 ? preview : null,
      size: full?.size ?? null,
      thumbnailUrl: attachment.imageUrl,
      type: full?.type ?? (typeof attachment.metadata?.image_type === "string" ? attachment.metadata.image_type : "image/png"),
      url: full?.url && proxyFileId(full.url) ? full.url : attachment.imageUrl,
      width: numberOr(dimensions?.width),
    });
  });

  files.forEach((file, index) => {
    if (file.id && used.has(file.id)) return;
    if (!file.url || !proxyFileId(file.url)) return;
    if (file.metadata?.typeGroup === "thumb") return;
    media.push({ key: file.id ?? `${file.name}-${index}`, kind: "file", name: file.name, size: file.size ?? null, type: file.type ?? null, url: file.url });
  });
  return media;
}

export function isImageType(type: string | null | undefined) {
  return Boolean(type && /^image\/(png|jpe?g|gif|webp|heic|heif)$/i.test(type));
}

export function formatBytes(bytes: number | null | undefined) {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

export function fileExtension(name: string) {
  const match = /\.([a-z0-9]{1,8})$/i.exec(name);
  return match?.[1]?.toUpperCase() ?? "";
}

/** "PDF · 35 KB". */
export function fileDetail(name: string, size: number | null | undefined) {
  return [fileExtension(name), formatBytes(size)].filter(Boolean).join(" · ");
}

/** Largest server upload (MESSAGING_MAX_UPLOAD_BYTES). */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

/* ---------------------------------------------------------- call invites */

export interface CallInvite {
  mode: "audio" | "video";
  path: string;
  slug: string;
}

const CALL_LINK = /^\s*\[Join (video|audio) call\]\(([^)\s]+)\)\s*$/;
const MEETING_SLUG = /^[A-Za-z0-9_-]{1,200}$/;

/**
 * A call started from chat posts `[Join video call](/m/<slug>)`
 * (`messagingCallMarkdownLink`); the app shows it as a call card. Absolute
 * links count only on the same server.
 */
export function parseCallInvite(text: string, serverUrl?: string | null): CallInvite | null {
  const match = CALL_LINK.exec(text);
  if (!match?.[1] || !match[2]) return null;
  let url: URL;
  try {
    url = new URL(match[2], serverUrl || "https://portal.invalid");
  } catch {
    return null;
  }
  if (serverUrl && url.origin !== new URL(serverUrl).origin) return null;
  if (!serverUrl && !match[2].startsWith("/")) return null;
  const slugMatch = /^\/m\/([^/]+)\/?$/.exec(url.pathname);
  if (!slugMatch?.[1]) return null;
  let slug: string;
  try {
    slug = decodeURIComponent(slugMatch[1]);
  } catch {
    return null;
  }
  if (!MEETING_SLUG.test(slug)) return null;
  const mode = match[1] === "audio" || url.searchParams.get("audio") === "1" ? "audio" : "video";
  return { mode, path: `${url.pathname}${url.search}`, slug };
}

/* ------------------------------------------------------------- reactions */

/** Quick reactions in the message menu (same as the web). */
export const QUICK_REACTIONS = [
  { emoji: "👍", name: "thumbsup" },
  { emoji: "❤️", name: "heart" },
  { emoji: "😂", name: "joy" },
  { emoji: "🎉", name: "tada" },
  { emoji: "👀", name: "eyes" },
  { emoji: "🙏", name: "pray" },
] as const;

const EMOJI_BY_NAME = new Map<string, string>([
  ...EMOJI.map((entry) => [entry.shortname, entry.character] as const),
  ...QUICK_REACTIONS.map((entry) => [entry.name, entry.emoji] as const),
  ["+1", "👍"],
  ["-1", "👎"],
]);

/** `:thumbsup:` → `thumbsup`. */
export function reactionName(key: string) {
  return key.replace(/^:+|:+$/g, "").toLocaleLowerCase("en");
}

/** `:thumbsup:` → 👍; unknown names show as `:name:`. */
export function reactionEmoji(key: string) {
  const name = reactionName(key);
  return EMOJI_BY_NAME.get(name) ?? `:${name}:`;
}

export interface ReactionChip {
  count: number;
  emoji: string;
  key: string;
  mine: boolean;
  name: string;
  usernames: string[];
}

/** Reactions to render, in the order they were first added. */
export function reactionChips(message: Pick<Message, "reactions">, selfUsername?: string | null): ReactionChip[] {
  return Object.entries(message.reactions ?? {}).flatMap(([key, reaction]) => {
    const usernames = reaction.usernames ?? [];
    const count = reaction.count ?? usernames.length;
    if (count <= 0) return [];
    const mine = reaction.mineReacted ?? (selfUsername ? usernames.includes(selfUsername) : false);
    return [{ count, emoji: reactionEmoji(key), key, mine, name: reactionName(key), usernames }];
  });
}

/** Search the picker's emoji by shortname or keyword. */
export function searchEmoji(query: string, limit = 120) {
  const needle = query.trim().toLocaleLowerCase("en").replace(/^:/, "");
  if (!needle) return EMOJI;
  return EMOJI.filter((entry) => entry.shortname.includes(needle) || entry.keywords.includes(needle)).slice(0, limit);
}
