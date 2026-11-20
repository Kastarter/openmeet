import "server-only";

export class MessagingError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, status: number, code: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "MessagingError";
    this.code = code;
    this.status = status;
  }
}

export function messagingUnavailable() {
  return new MessagingError(
    "Team messaging is not configured for this environment.",
    503,
    "messaging_unavailable",
  );
}

export function messagingForbidden(message = "You cannot access this messaging resource.") {
  return new MessagingError(message, 403, "messaging_forbidden");
}

export function messagingNotFound(message = "Messaging resource not found.") {
  return new MessagingError(message, 404, "messaging_not_found");
}
