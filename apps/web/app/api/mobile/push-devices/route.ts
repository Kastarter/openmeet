import { headers } from "next/headers";
import { auth } from "@/lib/better-auth";
import {
  handleNotificationApi,
  notificationJson,
  NotificationHttpError,
  readNotificationJson,
} from "@/lib/notifications/http";
import { isExpoPushToken, parsePushDeviceRegistration, pushDeliveryMode } from "@/lib/push/expo-push.mjs";
import { registerPushDevice, unregisterPushDevice } from "@/lib/push/service";

export const runtime = "nodejs";

/** The Better Auth session behind this request: the app always signs in through Better Auth. */
async function requireAppSessionId(userId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.id !== userId) {
    throw new NotificationHttpError("Sign in with the OpenMeet app to register this device.", 403, "app_session_required");
  }
  return session.session.id;
}

/**
 * Registers (or moves) this phone's Expo push token for the signed-in person
 * and session. Signing out deletes the session and with it the device.
 */
export async function POST(request: Request) {
  return handleNotificationApi(
    async (user) => {
      const input = parsePushDeviceRegistration(await readNotificationJson(request));
      if (!input) {
        throw new NotificationHttpError(
          "Provide an Expo push token and a platform (ios or android).",
          400,
          "invalid_arguments",
        );
      }
      const sessionId = await requireAppSessionId(user.id);
      const device = await registerPushDevice({ ...input, sessionId, userId: user.id });
      return notificationJson(
        { data: { delivery: pushDeliveryMode(process.env), device }, ok: true },
        { status: 201 },
      );
    },
    { write: true },
  );
}

/** Removes this phone's token (sign-out, or notifications turned off in the app). */
export async function DELETE(request: Request) {
  return handleNotificationApi(
    async (user) => {
      const body = (await readNotificationJson(request)) as { token?: unknown } | null;
      const token = body && typeof body === "object" ? body.token : undefined;
      if (!isExpoPushToken(token)) {
        throw new NotificationHttpError("Provide the Expo push token to remove.", 400, "invalid_arguments");
      }
      const removed = await unregisterPushDevice(user.id, token);
      return notificationJson({ data: { removed }, ok: true });
    },
    { write: true },
  );
}
