import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { revalidateActionItemSurfaces } from "@/lib/action-item-revalidation";
import {
  ActionItemInputError,
  createManualActionItemForVisibleMeeting,
  getOpenActionItemCountForUser,
  getVisibleActionItemsForUser,
} from "@/lib/action-items";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import { optionalNullableString, readJsonObjectBody } from "@/lib/route-json";

export const runtime = "nodejs";

async function requireFullUser() {
  const user = await getCurrentUser();

  if (!user) {
    return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) } as const;
  }

  if (user.sessionScope !== "full") {
    return {
      response: NextResponse.json({ error: "Full portal access is required." }, { status: 403 }),
    } as const;
  }

  return { user } as const;
}

/** Same data the /todos page loads: items, open count and the meetings to file new items under. */
export async function GET() {
  const auth = await requireFullUser();
  if ("response" in auth) return auth.response;
  const { user } = auth;

  const [items, openCount, meetings] = await Promise.all([
    getVisibleActionItemsForUser(user),
    getOpenActionItemCountForUser(user),
    prisma.meeting.findMany({
      orderBy: [{ scheduledAt: "desc" }, { createdAt: "desc" }],
      select: { createdAt: true, id: true, scheduledAt: true, slug: true, title: true },
      where: visibleMeetingWhereForUser(user),
    }),
  ]);

  return NextResponse.json(
    {
      items,
      meetings: meetings.map((meeting) => ({
        createdAt: meeting.createdAt.toISOString(),
        id: meeting.id,
        scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
        slug: meeting.slug,
        title: meeting.title,
      })),
      openCount,
    },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}

/** Creates a manual action item on a visible meeting (same as createActionItemAction). */
export async function POST(request: Request) {
  const auth = await requireFullUser();
  if ("response" in auth) return auth.response;
  const { user } = auth;

  const body = await readJsonObjectBody(request);
  const owner = optionalNullableString(body?.owner);
  const due = optionalNullableString(body?.due);

  if (
    !body ||
    typeof body.meetingId !== "string" ||
    !body.meetingId.trim() ||
    typeof body.text !== "string" ||
    !body.text.trim() ||
    owner === false ||
    due === false
  ) {
    return NextResponse.json(
      { error: "Send JSON with meetingId and text (strings), and optional owner and due (string or null)." },
      { status: 400 },
    );
  }

  let saved;
  try {
    saved = await createManualActionItemForVisibleMeeting(user, {
      due,
      meetingId: body.meetingId,
      owner,
      text: body.text,
    });
  } catch (error) {
    if (error instanceof ActionItemInputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }

  if (!saved) {
    return NextResponse.json({ error: "Meeting not found." }, { status: 404 });
  }

  revalidateActionItemSurfaces(saved.meetingSlug);

  return NextResponse.json({ item: saved.item }, { status: 201 });
}
