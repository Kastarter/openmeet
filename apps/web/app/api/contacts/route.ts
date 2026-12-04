import { NextResponse } from "next/server";
import { getContactsDirectory } from "@/app/(portal)/contacts/data";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

/** The org contacts directory (same data as the /contacts page) for native clients. */
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.sessionScope !== "full") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }

  const contacts = await getContactsDirectory(user.id);

  return NextResponse.json(
    { contacts },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}
