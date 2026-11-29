import { isValidIanaTimeZone } from "@/lib/calendar/working-hours";
import {
  handleNotificationApi,
  notificationJson,
  NotificationHttpError,
  readNotificationJson,
} from "@/lib/notifications/http";
import { prisma } from "@/lib/prisma";
import { getPushPreferences, updatePushPreferences } from "@/lib/push/service";

export const runtime = "nodejs";

async function snapshot(userId: string) {
  const [user, push] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      select: { emailNotificationsEnabled: true, timeZone: true },
      where: { id: userId },
    }),
    getPushPreferences(userId),
  ]);
  return { emailNotificationsEnabled: user.emailNotificationsEnabled, push, timeZone: user.timeZone };
}

/**
 * The settings the mobile app edits: time zone, email notifications (the same
 * switch as the web Settings page) and phone push categories.
 */
export async function GET() {
  return handleNotificationApi(async (user) => notificationJson({ data: await snapshot(user.id), ok: true }));
}

const FIELDS = new Set(["emailNotificationsEnabled", "push", "timeZone"]);

export async function PATCH(request: Request) {
  return handleNotificationApi(
    async (user) => {
      const body = await readNotificationJson(request);
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new NotificationHttpError("Request body must be a JSON object.", 400, "invalid_arguments");
      }
      const input = body as Record<string, unknown>;
      if (Object.keys(input).length === 0 || Object.keys(input).some((key) => !FIELDS.has(key))) {
        throw new NotificationHttpError(
          "Provide timeZone, emailNotificationsEnabled or push.",
          400,
          "invalid_arguments",
        );
      }
      const data: { emailNotificationsEnabled?: boolean; timeZone?: string } = {};
      if ("timeZone" in input) {
        const value = typeof input.timeZone === "string" ? input.timeZone.trim() : "";
        if (!value || value.length > 100 || !isValidIanaTimeZone(value)) {
          throw new NotificationHttpError("A valid IANA time zone is required.", 400, "invalid_time_zone");
        }
        data.timeZone = value;
      }
      if ("emailNotificationsEnabled" in input) {
        if (typeof input.emailNotificationsEnabled !== "boolean") {
          throw new NotificationHttpError("emailNotificationsEnabled must be true or false.", 400, "invalid_arguments");
        }
        data.emailNotificationsEnabled = input.emailNotificationsEnabled;
      }
      if ("push" in input && !(await updatePushPreferences(user.id, input.push))) {
        throw new NotificationHttpError(
          "push takes dm, mention, call and meeting switches (true or false).",
          400,
          "invalid_arguments",
        );
      }
      if (Object.keys(data).length) await prisma.user.update({ data, where: { id: user.id } });
      return notificationJson({ data: await snapshot(user.id), ok: true });
    },
    { write: true },
  );
}
