/**
 * Reads a JSON object body for a cookie-authenticated mutation route. Returns
 * null unless the request says it is JSON and the body is a plain object.
 * Requiring the JSON content type keeps cross-site HTML forms (which cannot
 * send it without a CORS preflight) from reaching these handlers.
 */
export async function readJsonObjectBody(
  request: Request,
): Promise<Record<string, unknown> | null> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!/^application\/json\b/i.test(contentType.trim())) return null;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return null;
  }

  return body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : null;
}

/** undefined when absent, the string or null when given, false when the wrong type. */
export function optionalNullableString(value: unknown): string | null | undefined | false {
  if (value === undefined) return undefined;
  if (value === null || typeof value === "string") return value;
  return false;
}
