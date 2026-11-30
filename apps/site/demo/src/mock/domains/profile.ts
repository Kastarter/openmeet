// The visitor's own account: profile (name, photo) and the preferences
// Settings saves. Presence and the status message live in the messaging
// domain (/api/messaging/status), as they do in Rocket.Chat. `currentUser()` in people.ts
// applies these through the "account.userOverrides" service, so every page
// sees a saved name, language or default right away.

import { db } from "../db";
import { httpError, route } from "../http";
import { provide } from "../services";
import { asset } from "../install";
import { viewer } from "../people";
import { DAY } from "../story";

export interface AccountSlice {
  aiNotesDefaultEnabled: boolean;
  /** Small JPEG data URL, or null for initials. */
  avatarDataUrl: string | null;
  avatarVersion: number;
  calendarWorkingHours: unknown;
  createdAt: number;
  defaultNotesTemplate: string;
  department: string;
  emailNotificationsEnabled: boolean;
  jobTitle: string;
  managerName: string | null;
  name: string;
  preferredLanguage: string;
  push: { call: boolean; dm: boolean; meeting: boolean; mention: boolean };
  recordingDefaultEnabled: boolean;
  timeZone: string | null;
}

export const account = db.define<AccountSlice>("account", ({ now }) => ({
  aiNotesDefaultEnabled: true,
  avatarDataUrl: null,
  avatarVersion: 0,
  calendarWorkingHours: null,
  createdAt: now - 214 * DAY,
  defaultNotesTemplate: "general",
  department: viewer.department,
  emailNotificationsEnabled: true,
  jobTitle: viewer.jobTitle,
  managerName: null,
  name: viewer.name,
  preferredLanguage: "en",
  push: { call: true, dm: true, meeting: true, mention: true },
  recordingDefaultEnabled: false,
  timeZone: (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
    } catch {
      return null;
    }
  })(),
}));

export function avatarPath() {
  const slice = account();
  return slice.avatarDataUrl ? `/api/profile/avatar/${encodeURIComponent(viewer.id)}?v=${slice.avatarVersion}` : null;
}

provide("account.userOverrides", () => {
  const slice = account();
  return {
    aiNotesDefaultEnabled: slice.aiNotesDefaultEnabled,
    defaultNotesTemplate: slice.defaultNotesTemplate,
    emailNotificationsEnabled: slice.emailNotificationsEnabled,
    image: avatarPath(),
    name: slice.name,
    preferredLanguage: slice.preferredLanguage,
    recordingDefaultEnabled: slice.recordingDefaultEnabled,
  };
});
provide("account.get", () => account());

// The visitor's photo, wherever the app asks for it (sidebar, chat, roster).
asset(new RegExp(`^/api/profile/avatar/(messaging/)?(${viewer.id}|${viewer.chatId}|${viewer.username})$`), () => account().avatarDataUrl);

function profileDto() {
  const slice = account();
  return {
    avatarUrl: avatarPath(),
    createdAt: new Date(slice.createdAt).toISOString(),
    department: slice.department,
    email: viewer.email,
    jobTitle: slice.jobTitle,
    managerName: slice.managerName,
    name: slice.name,
    timeZone: slice.timeZone,
  };
}

export function profileProps() {
  return profileDto();
}

/** Shrinks a chosen photo to a 192px JPEG so it fits in sessionStorage. */
async function toSmallDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const size = 192;
  const scale = Math.max(size / bitmap.width, size / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  const width = bitmap.width * scale;
  const height = bitmap.height * scale;
  context.drawImage(bitmap, (size - width) / 2, (size - height) / 2, width, height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

route("GET", "/api/profile", () => ({ profile: profileDto() }));

route("PATCH", "/api/profile", async ({ formData }) => {
  if (!formData) httpError(400, { error: "Invalid form data." });
  const name = String(formData.get("name") ?? "").normalize("NFKC").replace(/\s+/g, " ").trim();
  if (!name || name.length > 80) httpError(400, { error: "Display name must be between 1 and 80 characters." });
  const slice = account();
  const avatar = formData.get("avatar");
  if (formData.get("removeAvatar") === "true") {
    slice.avatarDataUrl = null;
  } else if (avatar instanceof File && avatar.size > 0) {
    if (!/^image\/(png|jpeg|gif|webp)$/.test(avatar.type)) httpError(415, { error: "The file contents do not match a PNG, JPEG, GIF, or WebP image." });
    if (avatar.size > 1024 * 1024) httpError(413, { error: "Profile images must be 1 MB or smaller." });
    try {
      slice.avatarDataUrl = await toSmallDataUrl(avatar);
    } catch {
      httpError(422, { error: "That image could not be read." });
    }
  }
  slice.avatarVersion += 1;
  slice.name = name;
  db.commit();
  return { user: { id: viewer.id, image: avatarPath(), name } };
});

route("GET", "/api/profile/preferences", () => {
  const slice = account();
  return {
    data: { emailNotificationsEnabled: slice.emailNotificationsEnabled, push: slice.push, timeZone: slice.timeZone },
    ok: true,
  };
});

route("PATCH", "/api/profile/preferences", ({ body }) => {
  const input = (body ?? {}) as Partial<{ emailNotificationsEnabled: boolean; push: AccountSlice["push"]; timeZone: string }>;
  const slice = account();
  if (typeof input.emailNotificationsEnabled === "boolean") slice.emailNotificationsEnabled = input.emailNotificationsEnabled;
  if (typeof input.timeZone === "string" && input.timeZone.trim()) slice.timeZone = input.timeZone.trim();
  if (input.push && typeof input.push === "object") slice.push = { ...slice.push, ...input.push };
  db.commit();
  return {
    data: { emailNotificationsEnabled: slice.emailNotificationsEnabled, push: slice.push, timeZone: slice.timeZone },
    ok: true,
  };
});

route("POST", "/api/profile/time-zone", ({ body }) => {
  const timeZone = typeof (body as { timeZone?: unknown })?.timeZone === "string" ? (body as { timeZone: string }).timeZone.trim() : "";
  if (!timeZone) httpError(400, { error: "A valid IANA time zone is required." });
  const slice = account();
  const saved = slice.timeZone === null;
  if (saved) {
    slice.timeZone = timeZone;
    db.commit();
  }
  return { saved };
});
