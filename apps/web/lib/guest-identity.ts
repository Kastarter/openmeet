export const GUEST_EMAIL_SUFFIX = "@guest.openmeet.local";

export function isGuestIdentityEmail(email: string) {
  return email.trim().toLowerCase().endsWith(GUEST_EMAIL_SUFFIX);
}
