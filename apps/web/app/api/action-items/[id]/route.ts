import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { revalidateActionItemSurfaces } from "@/lib/action-item-revalidation";
import {
  ActionItemDuplicateError,
  ActionItemInputError,
  deleteVisibleActionItem,
  type SerializedActionItem,
  setVisibleActionItemDone,
  updateVisibleActionItem,
} from "@/lib/action-items";
import { optionalNullableString, readJsonObjectBody } from "@/lib/route-json";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

const NOT_FOUND = { error: "Action item not found." };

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

/**
 * Edits an action item. Any of text/owner/due runs the same update as
 * updateActionItemAction (text is required then, owner and due keep their
 * current values when left out); done alone runs the toggle. When both are
 * sent they are saved together in one transaction.
 */
export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireFullUser();
  if ("response" in auth) return auth.response;
  const { user } = auth;
  const { id } = await context.params;

  const body = await readJsonObjectBody(request);
  const text = body?.text;
  const owner = optionalNullableString(body?.owner);
  const due = optionalNullableString(body?.due);
  const done = body?.done;
  const editsFields = text !== undefined || owner !== undefined || due !== undefined;

  if (
    !body ||
    (text !== undefined && typeof text !== "string") ||
    owner === false ||
    due === false ||
    (done !== undefined && typeof done !== "boolean") ||
    (!editsFields && done === undefined)
  ) {
    return NextResponse.json(
      { error: "Send JSON with text, owner, due (string or null) and/or done (boolean)." },
      { status: 400 },
    );
  }

  let saved: { item: SerializedActionItem; meetingSlug: string } | null;

  if (editsFields) {
    // Fields and done are applied in one transaction; omitted fields keep the
    // values stored when the meeting lock is held.
    try {
      saved = await updateVisibleActionItem(user, id, {
        done: typeof done === "boolean" ? done : undefined,
        due,
        owner,
        text: typeof text === "string" ? text : undefined,
      });
    } catch (error) {
      if (error instanceof ActionItemInputError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      if (error instanceof ActionItemDuplicateError) {
        return NextResponse.json({ error: error.message }, { status: 409 });
      }
      throw error;
    }
  } else {
    saved = await setVisibleActionItemDone(user, id, done as boolean);
  }

  if (!saved) return NextResponse.json(NOT_FOUND, { status: 404 });
  const { item, meetingSlug } = saved;

  revalidateActionItemSurfaces(meetingSlug);

  return NextResponse.json({ item });
}

/** Same as deleteActionItemAction: AI items are dismissed, manual items deleted. */
export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireFullUser();
  if ("response" in auth) return auth.response;
  const { user } = auth;
  const { id } = await context.params;

  const deleted = await deleteVisibleActionItem(user, id);
  if (!deleted) return NextResponse.json(NOT_FOUND, { status: 404 });

  revalidateActionItemSurfaces(deleted.meetingSlug);

  return NextResponse.json({ id: deleted.id });
}
