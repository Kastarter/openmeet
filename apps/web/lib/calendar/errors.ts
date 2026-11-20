import "server-only";

export class CalendarError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, status = 400, code = "calendar_error") {
    super(message);
    this.name = "CalendarError";
    this.code = code;
    this.status = status;
  }
}

export function calendarBadRequest(message: string) {
  return new CalendarError(message, 400, "invalid_calendar_request");
}

export function calendarForbidden(message = "You do not have access to this event.") {
  return new CalendarError(message, 403, "calendar_forbidden");
}

export function calendarNotFound(message = "Calendar event not found.") {
  return new CalendarError(message, 404, "calendar_not_found");
}
