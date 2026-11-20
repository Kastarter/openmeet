/** Shared query-string builder so every guest step carries the same context. */
export function guestFunnelQuery({
  invite,
  meeting,
  name,
}: {
  invite?: string | null;
  meeting?: string | null;
  name?: string | null;
}) {
  const query = new URLSearchParams();

  if (meeting) {
    query.set("meeting", meeting);
  }
  if (invite) {
    query.set("invite", invite);
  }
  if (name) {
    query.set("name", name);
  }

  const serialized = query.toString();
  return serialized ? `?${serialized}` : "";
}

export function firstSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
