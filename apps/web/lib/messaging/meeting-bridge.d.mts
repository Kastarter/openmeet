export type MeetingLinkTarget = {
  href: string;
  slug: string;
};

export type MeetingPreview = {
  /** When the call ended (ended meetings only). */
  endedAt: string | null;
  participantCount: number | null;
  slug: string;
  /** Scheduled start, or when an instant call was created. */
  startsAt: string | null;
  state: "ended" | "live" | "upcoming";
  title: string;
};

export function meetingSlugFromHref(
  href: string | null | undefined,
  currentOrigin?: string,
): string | null;

export function shouldFallbackMeetingPreview(status: number): boolean;

export function meetingPreviewFromPayload(
  payload: unknown,
  expectedSlug: string,
): MeetingPreview | null;

export function isExternalHttpHref(
  href: string | null | undefined,
  currentOrigin?: string,
): boolean;

export function createMessagingCall<TMeeting, TMessage>(operations: {
  activateInstantMeeting: (meeting: TMeeting) => Promise<unknown>;
  cleanupInstantMeeting: (meeting: TMeeting) => Promise<unknown>;
  createInstantMeeting: () => Promise<TMeeting>;
  sendMeetingMessage: (meeting: TMeeting) => Promise<TMessage>;
}): Promise<{ meeting: TMeeting; sentMessage: TMessage }>;

export function dedupeMeetingPreviewRequest<T>(
  requests: Map<string, Promise<T>>,
  key: string,
  loader: () => Promise<T>,
): Promise<T>;

export function startMeetingPreviewRefreshLoop(options: {
  clearTimer?: (timer: ReturnType<typeof setTimeout>) => void;
  getExpiresAt: () => number;
  minimumDelayMs?: number;
  now?: () => number;
  refresh: () => Promise<unknown>;
  setTimer?: (
    callback: () => void,
    delayMs: number,
  ) => ReturnType<typeof setTimeout>;
}): () => void;

export function messagingCallMarkdownLink(
  meetingPath: string,
  mode: "audio" | "video",
): string;

export function directCallTitle(callerName: string, peerNames: string[]): string;
