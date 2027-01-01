"use client";


import { workspaceFetch } from "@/lib/workspaces/browser";
import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import { MeetingAgentStatusLine } from "@/components/meeting-agent/meeting-agent-ui";
import { OpenChatFileInSpaceButton, spacePath } from "@/components/spaces/entry-points";
import { ChatFileCard, ChatImageAttachment, FileTypeIcon, toast } from "@openmeet/ui";
import {
  CalendarClock,
  ChevronRight,
  Download,
  LayoutDashboard,
  LoaderCircle,
  Users,
  Video,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  memo,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  useFilePreview,
  type PreviewFile,
} from "@/components/messaging/file-preview/file-preview-provider";
import { parseMeetingAgentReply, type MeetingAgentReplyFile } from "@/lib/meeting-agent/reply";
import { MEETING_AGENT_USERNAME } from "@/lib/meeting-agent/trigger";
import type { MessagingMessageDto } from "@/lib/messaging/contracts";
import {
  messagingFileExtension,
  messagingPreviewKind,
} from "@/lib/messaging/file-preview-kind";
import {
  formatMessagingFileSize,
  messagingFileKind,
  messagingFileProxyId,
} from "@/lib/messaging/files";
import {
  MESSAGE_MARKDOWN_ELEMENTS,
  remarkSafeMessagingMarkdown,
  safeMessagingHref,
} from "@/lib/messaging/message-markdown";
import {
  dedupeMeetingPreviewRequest,
  isExternalHttpHref,
  meetingPreviewFromPayload,
  meetingSlugFromHref,
  shouldFallbackMeetingPreview,
  startMeetingPreviewRefreshLoop,
} from "@/lib/messaging/meeting-bridge.mjs";

type MessageContent = Pick<
  MessagingMessageDto,
  "attachments" | "files" | "text"
> & { sender?: Pick<MessagingMessageDto["sender"], "username"> };

interface MeetingPreview {
  endedAt: string | null;
  participantCount: number | null;
  slug: string;
  startsAt: string | null;
  state: "ended" | "live" | "upcoming";
  title: string;
}

const meetingTimeFormat = new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { hour: "numeric", minute: "2-digit" });
const meetingDayFormat = new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { weekday: "short", hour: "numeric", minute: "2-digit" });

/** "12 min", "1 h 5 min"; null when the span is unknown or implausible. */
function meetingDurationLabel(startsAt: string | null, endedAt: string | null) {
  if (!startsAt || !endedAt) return null;
  const minutes = Math.round((Date.parse(endedAt) - Date.parse(startsAt)) / 60_000);
  if (!Number.isFinite(minutes) || minutes < 1 || minutes > 24 * 60) return null;
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${minutes / 60} h`;
}

/** The second line of a call card: what state it is in and when. */
function meetingCardDetail(preview: MeetingPreview) {
  if (preview.state === "live") return "Live now";
  if (preview.state === "upcoming") {
    if (!preview.startsAt) return "Upcoming";
    const startsAt = new Date(preview.startsAt);
    const sameDay = startsAt.toDateString() === new Date().toDateString();
    return `Starts ${(sameDay ? meetingTimeFormat : meetingDayFormat).format(startsAt)}`;
  }
  const parts = ["Ended"];
  if (preview.endedAt) parts.push(meetingTimeFormat.format(new Date(preview.endedAt)));
  const duration = meetingDurationLabel(preview.startsAt, preview.endedAt);
  return duration ? `${parts.join(" ")} · ${duration}` : parts.join(" ");
}

const MEETING_PREVIEW_CACHE_MS = 30_000;
const meetingPreviewCache = new Map<
  string,
  { expiresAt: number; preview: MeetingPreview | null }
>();
const meetingPreviewRequests = new Map<string, Promise<MeetingPreview>>();
const subscribeToBrowserOrigin = () => () => undefined;
const getBrowserOrigin = () => window.location.origin;
const getServerOrigin = () => "https://portal.invalid";
const visibilitySubscribers = new Set<() => void>();
let visibilityListenerAttached = false;
const notifyVisibilitySubscribers = () => {
  for (const subscriber of visibilitySubscribers) {
    subscriber();
  }
};
const subscribeToDocumentVisibility = (subscriber: () => void) => {
  visibilitySubscribers.add(subscriber);

  if (!visibilityListenerAttached) {
    document.addEventListener("visibilitychange", notifyVisibilitySubscribers);
    visibilityListenerAttached = true;
  }

  return () => {
    visibilitySubscribers.delete(subscriber);

    if (visibilitySubscribers.size === 0 && visibilityListenerAttached) {
      document.removeEventListener(
        "visibilitychange",
        notifyVisibilitySubscribers,
      );
      visibilityListenerAttached = false;
    }
  };
};
const getDocumentVisibility = () => document.visibilityState === "visible";
const getServerVisibility = () => true;

function internalPortalPath(href: string, currentOrigin?: string) {
  if (
    !href.startsWith("/") &&
    !/^https?:/iu.test(href)
  ) {
    return null;
  }
  try {
    const origin = currentOrigin ?? "https://portal.invalid";
    const url = new URL(href, origin);
    if (url.origin !== origin || /^\/(?:chat|messages)(?:\/|$)/u.test(url.pathname)) {
      return null;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

async function requestMeetingPreview(slug: string) {
  return dedupeMeetingPreviewRequest(
    meetingPreviewRequests,
    slug,
    async () => {
      const response = await workspaceFetch(
        `/api/meetings/preview?slug=${encodeURIComponent(slug)}`,
        {
          cache: "no-store",
          headers: { Accept: "application/json" },
        },
      );
      if (shouldFallbackMeetingPreview(response.status)) {
        throw new Error("Meeting preview is unavailable.");
      }
      const preview = meetingPreviewFromPayload(await response.json(), slug);
      if (!preview) {
        throw new Error("Meeting preview is unavailable.");
      }
      meetingPreviewCache.set(slug, {
        expiresAt: Date.now() + MEETING_PREVIEW_CACHE_MS,
        preview,
      });
      return preview;
    },
  );
}

function MeetingMessageLink({
  children,
  href,
}: {
  children: ReactNode;
  href: string;
}) {
  const router = useRouter();
  const currentOrigin = useSyncExternalStore(
    subscribeToBrowserOrigin,
    getBrowserOrigin,
    getServerOrigin,
  );
  const pageVisible = useSyncExternalStore(
    subscribeToDocumentVisibility,
    getDocumentVisibility,
    getServerVisibility,
  );
  const meetingSlug = meetingSlugFromHref(href, currentOrigin);
  const internalPath = internalPortalPath(href, currentOrigin);
  const [previewResult, setPreviewResult] = useState<{
    failed: boolean;
    preview: MeetingPreview | null;
    slug: string;
  } | null>(null);
  const preview =
    previewResult?.slug === meetingSlug ? previewResult.preview : null;
  const previewFailed = Boolean(
    previewResult?.slug === meetingSlug && previewResult.failed,
  );

  const refreshPreview = useCallback(async () => {
    if (!meetingSlug) return;
    await Promise.resolve();
    const cached = meetingPreviewCache.get(meetingSlug);
    if (cached && cached.expiresAt > Date.now()) {
      setPreviewResult({
        failed: cached.preview === null,
        preview: cached.preview,
        slug: meetingSlug,
      });
      return;
    }
    try {
      const nextPreview = await requestMeetingPreview(meetingSlug);
      setPreviewResult({
        failed: false,
        preview: nextPreview,
        slug: meetingSlug,
      });
    } catch {
      meetingPreviewCache.set(meetingSlug, {
        expiresAt: Date.now() + MEETING_PREVIEW_CACHE_MS,
        preview: null,
      });
      setPreviewResult({
        failed: true,
        preview: null,
        slug: meetingSlug,
      });
    }
  }, [meetingSlug]);

  useEffect(() => {
    if (!meetingSlug || !pageVisible) return;
    return startMeetingPreviewRefreshLoop({
      getExpiresAt: () =>
        meetingPreviewCache.get(meetingSlug)?.expiresAt
        ?? Date.now() + MEETING_PREVIEW_CACHE_MS,
      refresh: refreshPreview,
    });
  }, [meetingSlug, pageVisible, refreshPreview]);

  const navigateToMeeting = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!internalPath || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    router.push(internalPath);
  };
  const external = isExternalHttpHref(href, currentOrigin);
  const linkProps = {
    href,
    onClick: navigateToMeeting,
    rel: external ? "nofollow noopener noreferrer ugc" : undefined,
    target: external ? "_blank" : undefined,
  };

  if (!meetingSlug || !preview || previewFailed) {
    return <a {...linkProps}>{children}</a>;
  }

  // An ended call has nothing to join: its card goes straight to the notes,
  // not to the room's "Meeting ended" screen.
  const notesPath = `/m/${encodeURIComponent(preview.slug)}/notes`;
  const cardProps =
    preview.state === "ended"
      ? {
          href: notesPath,
          onClick: (event: MouseEvent<HTMLAnchorElement>) => {
            if (event.defaultPrevented || event.button !== 0) return;
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            router.push(notesPath);
          },
          rel: undefined,
          target: undefined,
        }
      : linkProps;

  return (
    <a
      {...cardProps}
      aria-label={
        preview.state === "ended"
          ? `View notes for ${preview.title}`
          : `Join ${preview.title}`
      }
      className="portal-messaging-meeting-card"
      data-state={preview.state}
    >
      <span className="portal-messaging-meeting-card-icon" aria-hidden="true">
        {preview.state === "upcoming" ? <CalendarClock size={18} /> : <Video size={18} />}
      </span>
      <span className="portal-messaging-meeting-card-copy">
        <strong dir="auto">{preview.title}</strong>
        <span className="portal-messaging-meeting-card-meta">
          {preview.state === "live" ? (
            <span aria-hidden="true" className="portal-messaging-meeting-live-dot" />
          ) : null}
          <span>{meetingCardDetail(preview)}</span>
          {preview.state === "live" && preview.participantCount !== null ? (
            <span className="portal-messaging-meeting-participants">
              <Users aria-hidden="true" size={12} />
              {preview.participantCount}
            </span>
          ) : null}
        </span>
      </span>
      <span className="portal-messaging-meeting-card-join">
        {preview.state === "ended" ? (
          <>
            Notes
            <ChevronRight aria-hidden="true" size={14} />
          </>
        ) : (
          "Join"
        )}
      </span>
    </a>
  );
}

type AttachmentEntry =
  | { kind: "attachment"; attachment: MessageContent["attachments"][number]; key: string }
  | { file: PreviewFile; key: string; kind: "file" };

/**
 * Every file a message carries, in display order, as viewer entries. Rocket.Chat
 * describes an uploaded image twice (a file and an attachment with an image
 * URL); the image attachment wins and the duplicate file is dropped.
 */
export function messagePreviewFiles(message: MessageContent): PreviewFile[] {
  return messageAttachmentEntries(message).flatMap((entry) =>
    entry.kind === "file" ? [entry.file] : [],
  );
}

function messageAttachmentEntries(message: MessageContent): AttachmentEntry[] {
  const filesById = new Map(
    message.files.flatMap((file) => (file.id ? [[file.id, file] as const] : [])),
  );
  const usedFileIds = new Set<string>();
  const entries: AttachmentEntry[] = [];
  message.attachments.forEach((attachment, index) => {
    const imageId = messagingFileProxyId(attachment.imageUrl);
    const linkId = [attachment.link, attachment.titleLink]
      .map(messagingFileProxyId)
      .find(Boolean);
    const safeImage = safeMessagingHref(attachment.imageUrl ?? undefined);
    if (imageId && safeImage) {
      // Prefer the full file over a generated thumbnail when both exist.
      const fullId = linkId && filesById.has(linkId) ? linkId : imageId;
      const file = filesById.get(fullId) ?? filesById.get(imageId);
      usedFileIds.add(imageId);
      if (linkId) usedFileIds.add(linkId);
      const fullUrl =
        file?.url && messagingFileProxyId(file.url) ? file.url : safeImage;
      entries.push({
        file: {
          name: file?.name ?? attachment.title ?? "image",
          size: file?.size ?? null,
          thumbnailUrl: safeImage,
          type: file?.type ?? "image/png",
          url: fullUrl,
        },
        key: `image-${imageId}-${index}`,
        kind: "file",
      });
      return;
    }
    if (linkId && filesById.has(linkId)) return;
    entries.push({ attachment, key: `attachment-${index}`, kind: "attachment" });
  });
  message.files.forEach((file, index) => {
    if (file.id && usedFileIds.has(file.id)) return;
    if (!file.url || !messagingFileProxyId(file.url)) return;
    entries.push({
      file: { name: file.name, size: file.size, type: file.type, url: file.url },
      key: file.id ?? `${file.name}-${index}`,
      kind: "file",
    });
  });
  return entries;
}

function fileDetail(file: PreviewFile) {
  const extension = messagingFileExtension(file.name).toUpperCase();
  return [extension || null, formatMessagingFileSize(file.size)].filter(Boolean).join(" · ");
}

function DownloadLink({ file, label }: { file: PreviewFile; label: string }) {
  return (
    <a
      aria-label={`${label}: ${file.name}`}
      className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      download={file.name}
      href={file.url}
      title={label}
    >
      <Download aria-hidden="true" size={16} />
    </a>
  );
}

function FileAttachment({
  file,
  siblings,
}: {
  file: PreviewFile;
  siblings: PreviewFile[];
}) {
  const { copy, openFile } = useFilePreview();
  const [imageFailed, setImageFailed] = useState(false);
  const kind = messagingPreviewKind(file.type, file.name);
  if (kind === "image" && !imageFailed) {
    return (
      <ChatImageAttachment
        alt={file.name}
        aria-label={`${copy.open}: ${file.name}`}
        onClick={() => openFile(file, siblings)}
        onLoadError={() => setImageFailed(true)}
        src={file.thumbnailUrl ?? file.url}
        title={file.name}
      />
    );
  }
  return (
    <ChatFileCard
      actions={
        <>
          <OpenChatFileInSpaceButton name={file.name} url={file.url} />
          <DownloadLink file={file} label={copy.download} />
        </>
      }
      detail={fileDetail(file)}
      icon={
        <FileTypeIcon
          extension={messagingFileExtension(file.name) || undefined}
          fileType={messagingFileKind(file.type) === "image" ? "image" : undefined}
          size="md"
        />
      }
      name={file.name}
      onOpen={() => openFile(file, siblings)}
      openLabel={copy.open}
    />
  );
}

function MessagingAttachments({ message }: { message: MessageContent }) {
  const entries = messageAttachmentEntries(message);
  if (!entries.length) return null;
  const siblings = entries.flatMap((entry) => (entry.kind === "file" ? [entry.file] : []));

  return (
    <div className="portal-messaging-attachments mt-1.5 flex flex-col items-start gap-1.5">
      {entries.map((entry) => {
        if (entry.kind === "file") {
          return <FileAttachment file={entry.file} key={entry.key} siblings={siblings} />;
        }
        const { attachment } = entry;
        const safeTitleHref = safeMessagingHref(attachment.titleLink ?? undefined);
        return (
          <div
            className="portal-messaging-attachment max-w-[520px] border-s-4 border-border-prominent ps-3"
            key={entry.key}
          >
            {attachment.authorName ? (
              <span className="portal-messaging-attachment-author">
                {attachment.authorName}
              </span>
            ) : null}
            {attachment.title ? (
              safeTitleHref ? (
                <a
                  className="portal-messaging-attachment-title"
                  href={safeTitleHref}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {attachment.title}
                </a>
              ) : (
                <strong className="portal-messaging-attachment-title">
                  {attachment.title}
                </strong>
              )
            ) : null}
            {attachment.description ? <p>{attachment.description}</p> : null}
            {attachment.text ? <p>{attachment.text}</p> : null}
            {attachment.fields.length ? (
              <dl className="portal-messaging-attachment-fields">
                {attachment.fields.map((field) => (
                  <div key={`${field.title}-${field.value}`}>
                    <dt>{field.title}</dt>
                    <dd>{field.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function MessagingMessageContentView({
  mentionNames,
  message,
  selfUsername,
}: {
  // Rocket.Chat usernames (om_alex_1useralex) are unreadable, so mentions render the
  // portal display name where we know it. The message text keeps the raw @username so
  // Rocket.Chat mention semantics are unaffected.
  mentionNames?: Record<string, string>;
  message: MessageContent;
  selfUsername?: string | null;
}) {
  // OpenMeet AI's meeting answers carry a working status, the files it made
  // and an "Asked by" line in their text; show those as UI, not Markdown.
  const agentReply =
    message.sender?.username === MEETING_AGENT_USERNAME ? parseMeetingAgentReply(message.text) : null;
  const text = agentReply ? agentReply.body : message.text;
  return (
    <>
      {text ? (
        <div className="portal-messaging-rich-text" dir="auto">
          <ReactMarkdown
            allowedElements={[...MESSAGE_MARKDOWN_ELEMENTS]}
            components={{
              a: ({ children, href }) => {
                const safeHref = safeMessagingHref(href);
                if (!safeHref) {
                  return <span className="portal-messaging-unsafe-link">{children}</span>;
                }
                return (
                  <MeetingMessageLink href={safeHref}>
                    {children as ReactNode}
                  </MeetingMessageLink>
                );
              },
              span: ({ children, className, node }) => {
                const isMention = Boolean(
                  className?.split(/\s+/u).includes("portal-messaging-mention-token"),
                );
                // react-markdown hands `children` back as a string OR a single-element
                // array depending on the node, so read the hast node as a fallback.
                const tokenText =
                  typeof children === "string"
                    ? children
                    : Array.isArray(children) && typeof children[0] === "string"
                      ? children[0]
                      : ((node?.children?.[0] as { value?: string } | undefined)?.value ??
                        null);
                const ownMention =
                  isMention &&
                  tokenText !== null &&
                  tokenText.toLocaleLowerCase("en") ===
                    `@${selfUsername ?? ""}`.toLocaleLowerCase("en");
                let rendered: ReactNode = children as ReactNode;
                let mentionedUsername: string | null = null;
                if (isMention && tokenText && tokenText.startsWith("@")) {
                  mentionedUsername = tokenText.slice(1);
                  const displayName = mentionNames?.[mentionedUsername.toLocaleLowerCase("en")];
                  if (displayName) rendered = `@${displayName}`;
                }
                return (
                  <span
                    className={[className, ownMention ? "portal-messaging-own-mention" : ""]
                      .filter(Boolean)
                      .join(" ")}
                    title={mentionedUsername ?? undefined}
                  >
                    {rendered}
                  </span>
                );
              },
            }}
            remarkPlugins={[remarkGfm, remarkSafeMessagingMarkdown]}
            skipHtml
            unwrapDisallowed
            urlTransform={(url) => safeMessagingHref(url) ?? ""}
          >
            {text}
          </ReactMarkdown>
        </div>
      ) : null}
      {agentReply?.status ? (
        <div className={text ? "mt-1" : undefined}>
          <MeetingAgentStatusLine label={agentReply.status} />
        </div>
      ) : null}
      {agentReply?.files.length ? <MeetingAgentFiles files={agentReply.files} /> : null}
      <MessagingAttachments message={message} />
      {agentReply?.askedBy && !(agentReply.status && !text) ? (
        <p className="mt-1 text-[12px] text-muted-foreground" dir="auto">
          Asked by {agentReply.askedBy}
          {agentReply.stopped ? " · stopped" : ""}
        </p>
      ) : null}
    </>
  );
}

/** Opens a meeting file on the meeting's Space canvas, focused on that file. */
function OpenMeetingFileInSpaceButton({ file }: { file: MeetingAgentReplyFile }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const slug = file.spaceHref ? /^\/m\/([^/]+)\/space$/u.exec(file.spaceHref)?.[1] : null;
  if (!slug) return null;
  return (
    <button
      aria-label={`Open ${file.name} in Space`}
      className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      data-testid="agent-file-open-in-space"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          // The file is usually on the canvas already; this returns its card.
          const response = await workspaceFetch(
            `/api/meetings/${encodeURIComponent(file.meetingId)}/space/items?slug=${slug}`,
            {
              body: JSON.stringify({ attachmentId: file.attachmentId }),
              headers: { "Content-Type": "application/json" },
              method: "POST",
            },
          );
          const body = (await response.json().catch(() => ({}))) as { item?: { id: string } };
          // Viewers cannot add cards; they still get the Space.
          if (response.status === 403) {
            router.push(spacePath(decodeURIComponent(slug)));
            return;
          }
          if (!response.ok || !body.item) throw new Error("Could not open the Space.");
          // Leaving the room page minimizes the call; it keeps running.
          router.push(spacePath(decodeURIComponent(slug), body.item.id));
        } catch {
          toast.error("Could not open the Space. Try again.");
        } finally {
          setBusy(false);
        }
      }}
      title="Open in Space"
      type="button"
    >
      {busy ? (
        <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
      ) : (
        <LayoutDashboard aria-hidden="true" size={16} />
      )}
    </button>
  );
}

/** Files OpenMeet AI added to the meeting, as the same cards chat uses for attachments. */
function MeetingAgentFiles({ files }: { files: MeetingAgentReplyFile[] }) {
  const { copy, openFile } = useFilePreview();
  const previews: PreviewFile[] = files.map((file) => ({
    name: file.name,
    size: null,
    type: null,
    url: file.url,
  }));
  return (
    <div className="mt-1.5 flex flex-col items-start gap-1.5" data-testid="agent-files">
      {files.map((file, index) => {
        const preview = previews[index];
        const extension = messagingFileExtension(file.name);
        return (
          <ChatFileCard
            actions={
              <>
                <OpenMeetingFileInSpaceButton file={file} />
                <DownloadLink file={preview} label={copy.download} />
              </>
            }
            detail={[extension.toUpperCase() || null, file.size].filter(Boolean).join(" · ")}
            icon={<FileTypeIcon extension={extension || undefined} size="md" />}
            key={file.url}
            name={file.name}
            onOpen={() => openFile(preview, previews)}
            openLabel={copy.open}
          />
        );
      })}
    </div>
  );
}

export const MessagingMessageContent = memo(MessagingMessageContentView);
