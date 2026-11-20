import { NextResponse } from "next/server";
import {
  ContactFavoriteError,
  listContactFavoriteIds,
  setContactFavorite,
} from "@/app/(portal)/contacts/data";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

interface FavoriteBody {
  contactUserId?: unknown;
  favorite?: unknown;
}

async function requireFullSessionUser() {
  const user = await getCurrentUser();

  if (!user) {
    throw new ContactFavoriteError("Unauthorized", 401);
  }

  if (user.sessionScope === "invite") {
    throw new ContactFavoriteError("Full portal access is required.", 403);
  }

  return user;
}

function errorResponse(error: unknown) {
  if (error instanceof ContactFavoriteError) {
    return NextResponse.json(
      { error: error.message },
      { headers: NO_STORE_HEADERS, status: error.status },
    );
  }

  return NextResponse.json(
    { error: "Favorites are unavailable right now." },
    { headers: NO_STORE_HEADERS, status: 500 },
  );
}

export async function GET() {
  try {
    const user = await requireFullSessionUser();
    const favoriteIds = await listContactFavoriteIds(user.id);

    return NextResponse.json(
      { favoriteContactIds: [...favoriteIds] },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireFullSessionUser();
    const body = (await request.json().catch(() => ({}))) as FavoriteBody;
    const contactUserId =
      typeof body.contactUserId === "string" ? body.contactUserId.trim() : "";

    if (!contactUserId || contactUserId.length > 100) {
      throw new ContactFavoriteError("A valid contactUserId is required.", 400);
    }

    if (typeof body.favorite !== "boolean") {
      throw new ContactFavoriteError("favorite must be a boolean.", 400);
    }

    const result = await setContactFavorite(
      user.id,
      contactUserId,
      body.favorite,
    );

    return NextResponse.json(result, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return errorResponse(error);
  }
}
