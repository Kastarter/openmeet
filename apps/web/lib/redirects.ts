export function safeRedirectPath(
  value: FormDataEntryValue | string | string[] | null | undefined,
) {
  const rawValue = Array.isArray(value) ? value[0] : value;

  if (typeof rawValue !== "string") {
    return "/";
  }

  const path = rawValue.trim();

  if (
    !path ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    /\p{Cc}/u.test(path) ||
    path.includes("\\") ||
    /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(path)
  ) {
    return "/";
  }

  return path;
}
