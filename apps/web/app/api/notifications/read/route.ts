import {
  handleNotificationApi,
  notificationJson,
  NotificationHttpError,
  readNotificationJson,
} from "@/lib/notifications/http";
import { markNotificationsRead } from "@/lib/notifications/service";

export const runtime = "nodejs";

function parseReadInput(value: unknown): { all: true } | { ids: string[] } {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new NotificationHttpError(
      "Request body must be a JSON object.",
      400,
      "invalid_arguments",
    );
  }

  const input = value as { all?: unknown; ids?: unknown };
  const hasAll = input.all === true;
  const hasIds = Array.isArray(input.ids);

  if (hasAll === hasIds) {
    throw new NotificationHttpError(
      "Provide either all: true or an ids array.",
      400,
      "invalid_arguments",
    );
  }

  if (hasAll) {
    return { all: true };
  }

  const ids = [
    ...new Set(
      (input.ids as unknown[]).map((id) =>
        typeof id === "string" ? id.trim() : id,
      ),
    ),
  ];

  if (
    ids.length < 1 ||
    ids.length > 100 ||
    ids.some((id) => typeof id !== "string" || !id.trim() || id.length > 200)
  ) {
    throw new NotificationHttpError(
      "ids must contain between 1 and 100 notification ids.",
      400,
      "invalid_arguments",
    );
  }

  return { ids: ids as string[] };
}

export async function POST(request: Request) {
  return handleNotificationApi(
    async (user) => {
      const input = parseReadInput(await readNotificationJson(request));
      const updated = await markNotificationsRead(user.id, input);

      return notificationJson({ data: { updated }, ok: true });
    },
    { write: true },
  );
}
