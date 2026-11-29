export type PushCategory = "call" | "dm" | "meeting" | "mention";
export type PushPreferences = Record<PushCategory, boolean>;
export type PushDeliveryMode = "log" | "off" | "send";

export interface PushDeepLinkData {
  audio?: boolean;
  href: string;
  meetingId?: string;
  meetingSlug?: string;
  messageId?: string;
  notificationId?: string;
  roomId?: string;
  type: string;
}

export interface ExpoPushMessage {
  body: string;
  channelId: string;
  data: PushDeepLinkData;
  interruptionLevel: "active" | "time-sensitive";
  priority: "high";
  sound: "default";
  title: string;
  to: string;
}

export interface PushContent {
  body: string;
  category: PushCategory;
  data: PushDeepLinkData;
  title: string;
}

export interface PushDeliveryStore {
  listDevices(userIds: string[], category: PushCategory): Promise<Array<{ token: string; userId: string }>>;
  markSent(tokens: string[]): Promise<unknown>;
  removeTokens(tokens: string[]): Promise<unknown>;
}

export const EXPO_PUSH_ENDPOINT: string;
export const EXPO_PUSH_CHUNK_SIZE: number;
export const PUSH_CATEGORIES: readonly PushCategory[];

export function pushCategoryForNotificationType(type: string): PushCategory | null;
export function isPushCategory(value: unknown): value is PushCategory;
export function normalizePushPreferences(value: unknown): PushPreferences;
export function isPushCategoryEnabled(preferences: unknown, category: PushCategory): boolean;
export function mergePushPreferences(current: unknown, patch: unknown): PushPreferences | null;
export function isExpoPushToken(value: unknown): value is string;
export function parsePushDeviceRegistration(
  value: unknown,
): { appVersion: string | null; platform: "android" | "ios"; token: string } | null;
export function pushDeliveryMode(env: Record<string, string | undefined> | undefined): PushDeliveryMode;
export function pushDeepLinkData(input: {
  href: string;
  meetingId?: string | null;
  notificationId?: string | null;
  type: string;
}): PushDeepLinkData;
export function buildExpoPushMessages(
  tokens: string[],
  content: Omit<PushContent, "category"> & { category: PushCategory },
): ExpoPushMessage[];
export function sendExpoPushMessages(
  messages: ExpoPushMessage[],
  options?: { accessToken?: string; endpoint?: string; fetch?: typeof fetch; timeoutMs?: number },
): Promise<{ errors: string[]; invalidTokens: string[]; sent: number }>;
export function deliverPush(
  content: PushContent & { userIds: string[] },
  dependencies: {
    db: PushDeliveryStore;
    env?: Record<string, string | undefined>;
    fetch?: typeof fetch;
    log?: Pick<Console, "error" | "info" | "warn">;
  },
): Promise<{ mode: PushDeliveryMode; sent: number }>;
