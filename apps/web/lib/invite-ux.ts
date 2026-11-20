import { isGuestIdentityEmail } from "@/lib/guest-identity";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_SEPARATOR_PATTERN = /[\s,;\u060c\uff0c]+/u;

export class GuestOrganizerInviteError extends Error {
  constructor() {
    super("Add a real email address to your account before inviting attendees.");
    this.name = "GuestOrganizerInviteError";
  }
}

export function splitEmailTokens(value: string) {
  return value
    .split(EMAIL_SEPARATOR_PATTERN)
    .map((token) => token.trim())
    .filter(Boolean);
}

export function isValidEmailToken(value: string) {
  return EMAIL_PATTERN.test(value.trim());
}

export function uniqueEmails(values: string[]) {
  const seen = new Set<string>();

  return values
    .map((value) => value.trim())
    .filter(Boolean)
    .filter((value) => {
      const normalized = value.toLowerCase();

      if (seen.has(normalized)) {
        return false;
      }

      seen.add(normalized);
      return true;
    });
}

export function planMeetingCreationEmailRecipients(
  organizerEmail: string,
  participantEmails: string[],
) {
  const confirmationRecipientEmails = [
    organizerEmail.trim().toLowerCase(),
  ].filter((email) => email && !isGuestIdentityEmail(email));
  const organizerEmailNormalized = confirmationRecipientEmails[0] ?? "";
  const inviteRecipientEmails = uniqueEmails(participantEmails)
    .map((email) => email.toLowerCase())
    .filter((email) => email !== organizerEmailNormalized);

  return {
    confirmationRecipientEmails,
    inviteRecipientEmails,
  };
}

export function assertOrganizerCanInviteAttendees(
  organizerEmail: string,
  attendeeCount: number,
) {
  if (attendeeCount > 0 && isGuestIdentityEmail(organizerEmail)) {
    throw new GuestOrganizerInviteError();
  }
}
