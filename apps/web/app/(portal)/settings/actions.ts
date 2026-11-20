"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import type { Prisma } from "@/generated/prisma/client";
import { requireCurrentUser } from "@/lib/auth";
import { auth } from "@/lib/better-auth";
import { prisma } from "@/lib/prisma";
import type { CustomNotesTemplateInput } from "@/lib/ai/templates";
import {
  describeUserAgent,
  type AccountSecuritySnapshot,
} from "@/components/settings/account-security-types";
import {
  createCustomNotesTemplate,
  deleteCustomNotesTemplate,
  resolveDefaultNotesTemplateIdentifier,
  updateCustomNotesTemplate,
} from "@/lib/ai/templates.server";
import {
  isValidIanaTimeZone,
  WORKING_HOURS_END_OF_DAY_MINUTES,
  type CalendarWorkingHoursV1,
} from "@/lib/calendar/working-hours";

const SUPPORTED_LANGUAGES = new Set(["en", "ar"]);

export interface UpdateUserPreferencesState {
  message: string;
  status: "error" | "idle" | "success";
}

class WorkingHoursValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkingHoursValidationError";
  }
}

function readBoolean(formData: FormData, key: string, fallback: boolean) {
  const value = formData.get(key);

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return fallback;
}

function readMinuteValue(value: string, maximum: number) {
  if (!/^(?:0|[1-9]\d{0,3})$/.test(value)) {
    return null;
  }

  const minutes = Number(value);
  return Number.isInteger(minutes) && minutes <= maximum ? minutes : null;
}

function readWorkingHours(
  formData: FormData,
): CalendarWorkingHoursV1 | undefined {
  const keys = [
    "workingHoursTimeZone",
    "workingHoursStartMinutes",
    "workingHoursEndMinutes",
    "workingHoursWeekdays",
  ] as const;
  const values = keys.map((key) => formData.get(key));

  if (values.every((value) => value == null)) {
    return undefined;
  }

  if (values.some((value) => typeof value !== "string")) {
    throw new WorkingHoursValidationError("Working hours are incomplete.");
  }

  const [timeZoneValue, startValue, endValue, weekdaysValue] = values;
  if (
    typeof timeZoneValue !== "string" ||
    typeof startValue !== "string" ||
    typeof endValue !== "string" ||
    typeof weekdaysValue !== "string"
  ) {
    throw new WorkingHoursValidationError("Working hours are incomplete.");
  }

  const timeZone = timeZoneValue.trim();
  const startMinutes = readMinuteValue(
    startValue,
    WORKING_HOURS_END_OF_DAY_MINUTES - 1,
  );
  const endMinutes = readMinuteValue(
    endValue,
    WORKING_HOURS_END_OF_DAY_MINUTES,
  );
  let weekdays: unknown;

  try {
    weekdays = JSON.parse(weekdaysValue);
  } catch {
    throw new WorkingHoursValidationError("Working days are invalid.");
  }

  if (!isValidIanaTimeZone(timeZone)) {
    throw new WorkingHoursValidationError(
      "Choose a valid IANA time zone for working hours.",
    );
  }
  if (
    !Array.isArray(weekdays) ||
    weekdays.length === 0 ||
    weekdays.some(
      (weekday) =>
        !Number.isInteger(weekday) ||
        (weekday as number) < 1 ||
        (weekday as number) > 7,
    ) ||
    new Set(weekdays).size !== weekdays.length
  ) {
    throw new WorkingHoursValidationError(
      "Choose at least one valid working day.",
    );
  }
  if (
    startMinutes == null ||
    endMinutes == null ||
    startMinutes < 0 ||
    startMinutes >= endMinutes ||
    endMinutes > WORKING_HOURS_END_OF_DAY_MINUTES
  ) {
    throw new WorkingHoursValidationError(
      "Working hours must start before they end on the same day.",
    );
  }

  return {
    endMinutes,
    startMinutes,
    timeZone,
    version: 1,
    weekdays: [...weekdays]
      .map((weekday) => weekday as number)
      .sort((left, right) => left - right),
  };
}

export async function updateDefaultNotesTemplateAction(formData: FormData) {
  const user = await requireCurrentUser();
  const value = formData.get("defaultNotesTemplate");

  if (typeof value !== "string") {
    revalidatePath("/settings");
    return;
  }

  const defaultNotesTemplate = await resolveDefaultNotesTemplateIdentifier(
    value,
    user.id,
  );

  await prisma.user.update({
    data: { defaultNotesTemplate },
    where: { id: user.id },
  });

  revalidatePath("/settings");
}

export async function updateUserPreferencesAction(
  _previousState: UpdateUserPreferencesState,
  formData: FormData,
): Promise<UpdateUserPreferencesState> {
  const user = await requireCurrentUser();
  const templateValue = formData.get("defaultNotesTemplate");
  const languageValue = formData.get("preferredLanguage");
  const defaultNotesTemplate =
    typeof templateValue === "string"
      ? await resolveDefaultNotesTemplateIdentifier(templateValue, user.id)
      : user.defaultNotesTemplate;
  const preferredLanguage =
    typeof languageValue === "string" && SUPPORTED_LANGUAGES.has(languageValue)
      ? languageValue
      : user.preferredLanguage;
  let calendarWorkingHours: CalendarWorkingHoursV1 | undefined;
  try {
    calendarWorkingHours = readWorkingHours(formData);
  } catch (error) {
    if (error instanceof WorkingHoursValidationError) {
      return { message: error.message, status: "error" };
    }

    throw error;
  }
  const calendarWorkingHoursValue: Prisma.InputJsonObject | undefined =
    calendarWorkingHours
      ? {
          endMinutes: calendarWorkingHours.endMinutes,
          startMinutes: calendarWorkingHours.startMinutes,
          timeZone: calendarWorkingHours.timeZone,
          version: calendarWorkingHours.version,
          weekdays: calendarWorkingHours.weekdays,
        }
      : undefined;

  await prisma.user.update({
    data: {
      aiNotesDefaultEnabled: readBoolean(
        formData,
        "aiNotesDefaultEnabled",
        user.aiNotesDefaultEnabled,
      ),
      defaultNotesTemplate,
      emailNotificationsEnabled: readBoolean(
        formData,
        "emailNotificationsEnabled",
        user.emailNotificationsEnabled,
      ),
      preferredLanguage,
      recordingDefaultEnabled: readBoolean(
        formData,
        "recordingDefaultEnabled",
        user.recordingDefaultEnabled,
      ),
      ...(calendarWorkingHoursValue
        ? { calendarWorkingHours: calendarWorkingHoursValue }
        : {}),
    },
    where: { id: user.id },
  });

  revalidatePath("/settings");

  return { message: "Preferences saved.", status: "success" };
}

/**
 * Reads the current Better Auth session id without letting a transport or
 * configuration failure break the whole Account & Security panel. A null result
 * simply means "this request is not a Better Auth session", which is the normal
 * case for access-code and invite-link sessions.
 */
async function readIdentitySessionId() {
  try {
    const active = await auth.api.getSession({ headers: await headers() });
    return active?.session?.id ?? null;
  } catch {
    return null;
  }
}

async function buildAccountSecuritySnapshot(
  userId: string,
): Promise<AccountSecuritySnapshot> {
  const currentSessionId = await readIdentitySessionId();
  const [accounts, sessions] = await Promise.all([
    prisma.account.findMany({
      select: { providerId: true },
      where: { userId },
    }),
    prisma.session.findMany({
      orderBy: { updatedAt: "desc" },
      select: {
        createdAt: true,
        id: true,
        ipAddress: true,
        updatedAt: true,
        userAgent: true,
      },
      take: 25,
      where: { expiresAt: { gt: new Date() }, userId },
    }),
  ]);

  return {
    hasIdentitySession: currentSessionId != null,
    // Better Auth registers no two-factor plugin and disables email/password
    // outside developer sign-in, so neither control can be honestly offered.
    identityProviders: [
      ...new Set(accounts.map((account) => account.providerId)),
    ].sort(),
    passwordChangeSupported: false,
    sessions: sessions.map((session) => {
      const { device, platform } = describeUserAgent(session.userAgent);

      return {
        createdAt: session.createdAt.toISOString(),
        device,
        id: session.id,
        ipAddress: session.ipAddress?.trim() ? session.ipAddress : null,
        isCurrent: session.id === currentSessionId,
        lastActiveAt: session.updatedAt.toISOString(),
        platform,
      };
    }),
    twoFactorSupported: false,
  };
}

export async function loadAccountSecurityAction(): Promise<AccountSecuritySnapshot> {
  const user = await requireCurrentUser();

  return buildAccountSecuritySnapshot(user.id);
}

export async function revokeAccountSessionAction(
  sessionId: string,
): Promise<AccountSecuritySnapshot> {
  const user = await requireCurrentUser();

  if (typeof sessionId !== "string" || sessionId.length === 0) {
    throw new Error("That session is no longer active.");
  }

  const currentSessionId = await readIdentitySessionId();

  if (currentSessionId === sessionId) {
    throw new Error("Use Sign out to end the session on this device.");
  }

  const removed = await prisma.session.deleteMany({
    where: { id: sessionId, userId: user.id },
  });

  if (removed.count === 0) {
    throw new Error("That session is no longer active.");
  }

  revalidatePath("/settings");

  return buildAccountSecuritySnapshot(user.id);
}

export async function revokeOtherAccountSessionsAction(): Promise<AccountSecuritySnapshot> {
  const user = await requireCurrentUser();
  const currentSessionId = await readIdentitySessionId();

  await prisma.session.deleteMany({
    where: {
      userId: user.id,
      ...(currentSessionId ? { NOT: { id: currentSessionId } } : {}),
    },
  });

  revalidatePath("/settings");

  return buildAccountSecuritySnapshot(user.id);
}

export async function createCustomNotesTemplateAction(input: CustomNotesTemplateInput) {
  const user = await requireCurrentUser();
  const template = await createCustomNotesTemplate(user.id, input);

  revalidatePath("/settings");

  return template;
}

export async function updateCustomNotesTemplateAction(
  templateId: string,
  input: CustomNotesTemplateInput,
) {
  const user = await requireCurrentUser();
  const template = await updateCustomNotesTemplate(user.id, templateId, input);

  revalidatePath("/settings");

  return template;
}

export async function deleteCustomNotesTemplateAction(templateId: string) {
  const user = await requireCurrentUser();

  await deleteCustomNotesTemplate(user.id, templateId);
  revalidatePath("/settings");

  return { id: templateId };
}
