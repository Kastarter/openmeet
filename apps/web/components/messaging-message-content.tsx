"use client";

/* eslint-disable @next/next/no-img-element -- Authenticated proxy images cannot be fetched by the unauthenticated Next.js image optimizer. */

import {
  CalendarClock,
  Download,
  FileArchive,
  FileAudio,
  FileText,
  FileVideo,
  ImageIcon,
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

import type { MessagingMessageDto } from "@/lib/messaging/contracts";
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
>;

interface MeetingPreview {
  participantCount: number | null;
  slug: string;
  state: "ended" | "live" | "upcoming";
  title: string;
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
      const response = await fetch(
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

  const stateLabel =
    preview.state === "live"
      ? "Live"
      : preview.state === "upcoming"
        ? "Upcoming"
        : "Ended";

  return (
    <a
      {...linkProps}
      aria-label={
        preview.state === "ended"
          ? `View ended meeting ${preview.title}`
          : `Join ${preview.title}`
      }
      className="portal-messaging-meeting-card"
    >
      <span className="portal-messaging-meeting-card-icon" aria-hidden="true">
        <Video size={20} />
      </span>
      <span className="portal-messaging-meeting-card-copy">
        <strong dir="auto">{preview.title}</strong>
        <span className="portal-messaging-meeting-card-meta">
          <span
            className="portal-messaging-meeting-state"
            data-state={preview.state}
          >
            {preview.state === "upcoming" ? (
              <CalendarClock aria-hidden="true" size={13} />
            ) : null}
            {stateLabel}
          </span>
          {preview.state === "live" &&
          preview.participantCount !== null ? (
            <span className="portal-messaging-meeting-participants">
              <Users aria-hidden="true" size={13} />
              {preview.participantCount}
            </span>
          ) : null}
        </span>
      </span>
      <span className="portal-messaging-meeting-card-join">
        {preview.state === "ended" ? "View details" : "Join"}
      </span>
    </a>
  );
}

function fileIcon(kind: ReturnType<typeof messagingFileKind>) {
  if (kind === "audio") return <FileAudio aria-hidden="true" size={18} />;
  if (kind === "video") return <FileVideo aria-hidden="true" size={18} />;
  if (kind === "image") return <ImageIcon aria-hidden="true" size={18} />;
  return <FileText aria-hidden="true" size={18} />;
}

function MessagingAttachments({ message }: { message: MessageContent }) {
  const attachmentFileIds = new Set(
    message.attachments.flatMap((attachment) =>
      [attachment.imageUrl]
        .map(messagingFileProxyId)
        .filter((id): id is string => Boolean(id)),
    ),
  );
  const messageFileIds = new Set(
    message.files.flatMap((file) => (file.id ? [file.id] : [])),
  );
  const files = message.files.filter(
    (file) => !file.id || !attachmentFileIds.has(file.id),
  );
  if (!message.attachments.length && !files.length) return null;

  return (
    <div className="portal-messaging-attachments portal-connect-chat-attachments mt-2 grid gap-2">
      {message.attachments.map((attachment, index) => {
        const attachmentLinkId = [attachment.link, attachment.titleLink]
          .map(messagingFileProxyId)
          .find(Boolean);
        if (
          !attachment.imageUrl &&
          attachmentLinkId &&
          messageFileIds.has(attachmentLinkId)
        ) {
          return null;
        }
        const imageHref = attachment.titleLink ?? attachment.imageUrl;
        const safeImageHref = safeMessagingHref(imageHref ?? undefined);
        const safeImageSource = safeMessagingHref(attachment.imageUrl ?? undefined);
        const safeTitleHref = safeMessagingHref(attachment.titleLink ?? undefined);
        return (
          <div
            className="portal-messaging-attachment portal-connect-chat-attachment rounded-lg border border-border bg-background/50 p-3"
            key={`${attachment.title ?? "attachment"}-${index}`}
          >
            {attachment.authorName ? (
              <span className="portal-messaging-attachment-author">
                {attachment.authorName}
              </span>
            ) : null}
            {safeImageSource && safeImageHref ? (
              <a
                className="portal-messaging-image-link overflow-hidden rounded-lg border border-border"
                href={safeImageHref}
                rel="noopener noreferrer"
                target="_blank"
              >
                <img
                  alt={attachment.title ?? "Shared image"}
                  decoding="async"
                  loading="lazy"
                  src={safeImageSource}
                />
              </a>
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
      {files.map((file, index) => {
        const proxyUrl = file.url && messagingFileProxyId(file.url)
          ? file.url
          : null;
        if (!proxyUrl) return null;
        const kind = messagingFileKind(file.type);
        const key = file.id ?? `${file.name}-${index}`;
        if (kind === "image") {
          return (
            <a
              className="portal-messaging-image-link overflow-hidden rounded-lg border border-border"
              href={proxyUrl}
              key={key}
              rel="noopener noreferrer"
              target="_blank"
            >
              <img
                alt={file.name}
                decoding="async"
                loading="lazy"
                src={proxyUrl}
              />
            </a>
          );
        }
        if (kind === "video") {
          return (
            <video
              aria-label={file.name}
              controls
              key={key}
              preload="metadata"
              src={proxyUrl}
            >
              <a href={proxyUrl}>Download {file.name}</a>
            </video>
          );
        }
        if (kind === "audio") {
          return (
            <audio
              aria-label={file.name}
              controls
              key={key}
              preload="metadata"
              src={proxyUrl}
            >
              <a href={proxyUrl}>Download {file.name}</a>
            </audio>
          );
        }
        const isArchive = file.type?.includes("zip") ?? false;
        return (
          <a
            className="portal-messaging-file-card portal-connect-chat-file-card flex items-center gap-3 rounded-lg border border-border bg-background/50 p-3 transition-colors hover:bg-accent"
            download={file.name}
            href={proxyUrl}
            key={key}
          >
            <span className="portal-messaging-file-icon">
              {isArchive ? <FileArchive aria-hidden="true" size={18} /> : fileIcon(kind)}
            </span>
            <span className="portal-messaging-file-copy">
              <strong>{file.name}</strong>
              <small>
                {[file.type, formatMessagingFileSize(file.size)].filter(Boolean).join(" · ")}
              </small>
            </span>
            <Download aria-hidden="true" size={17} />
          </a>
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
  return (
    <>
      {message.text ? (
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
            {message.text}
          </ReactMarkdown>
        </div>
      ) : null}
      <MessagingAttachments message={message} />
    </>
  );
}

export const MessagingMessageContent = memo(MessagingMessageContentView);
