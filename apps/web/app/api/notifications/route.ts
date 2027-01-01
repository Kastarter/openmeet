import {
  clearNotificationsForUser,
  decodeNotificationCursor,
  listNotificationsForUser,
} from "@/lib/notifications/service";
import { displayMentionText } from "@/lib/messaging/system-names";
import {
  handleNotificationApi,
  notificationJson,
  NotificationHttpError,
} from "@/lib/notifications/http";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return handleNotificationApi(async (user) => {
    const url = new URL(request.url);
    const rawLimit = url.searchParams.get("limit");
    const parsedLimit = rawLimit === null ? 20 : Number(rawLimit);

    if (!Number.isSafeInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
      throw new NotificationHttpError(
        "limit must be an integer between 1 and 50.",
        400,
        "invalid_arguments",
      );
    }

    const rawCursor = url.searchParams.get("cursor");
    const cursor = decodeNotificationCursor(rawCursor);

    if (rawCursor && !cursor) {
      throw new NotificationHttpError(
        "cursor is invalid.",
        400,
        "invalid_arguments",
      );
    }

    const page = await listNotificationsForUser(user, {
      cursor,
      limit: parsedLimit,
    });

    // Mentions stored before names were resolved still carry "@om_…" usernames.
    const notifications = await Promise.all(
      page.notifications.map(async (notification) =>
        notification.type === "mention" && notification.body.includes("@")
          ? { ...notification, body: await displayMentionText(user.organizationId, notification.body) }
          : notification,
      ),
    );

    return notificationJson({ data: { ...page, notifications }, ok: true });
  });
}

/** Backs the notification panel's "Clear all" control. */
export async function DELETE() {
  return handleNotificationApi(
    async (user) => {
      const cleared = await clearNotificationsForUser(user);

      return notificationJson({ data: { cleared }, ok: true });
    },
    { write: true },
  );
}
