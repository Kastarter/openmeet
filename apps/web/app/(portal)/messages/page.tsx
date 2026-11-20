import { redirect } from "next/navigation";

function firstQueryValue(value: string | string[] | undefined) {
  const candidate = Array.isArray(value) ? value[0] : value;
  const normalized = candidate?.trim();
  return normalized && normalized.length <= 200 ? normalized : null;
}

export default async function LegacyMessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const params = new URLSearchParams();
  const room = firstQueryValue(query.room);
  const message = firstQueryValue(query.msg);

  if (room) params.set("room", room);
  if (message) params.set("msg", message);

  redirect(params.size > 0 ? `/chat?${params}` : "/chat");
}
