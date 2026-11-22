import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  AvatarValidationError,
  validateAvatarUpload,
} from "@/lib/profile/avatar";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function normalizeDisplayName(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "";
  return value.normalize("NFKC").replace(/\s+/g, " ").trim();
}

/** The signed-in member's own profile, for the quick profile panel. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const profile = await prisma.user.findUnique({
    select: {
      createdAt: true,
      department: true,
      email: true,
      image: true,
      jobTitle: true,
      managerName: true,
      name: true,
      timeZone: true,
    },
    where: { id: user.id },
  });
  if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(
    {
      profile: {
        avatarUrl: profile.image,
        createdAt: profile.createdAt.toISOString(),
        department: profile.department,
        email: profile.email,
        jobTitle: profile.jobTitle,
        managerName: profile.managerName,
        name: profile.name,
        timeZone: profile.timeZone,
      },
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.sessionScope === "invite") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  const name = normalizeDisplayName(formData.get("name"));
  if (!name || name.length > 80) {
    return NextResponse.json(
      { error: "Display name must be between 1 and 80 characters." },
      { status: 400 },
    );
  }

  const avatar = formData.get("avatar");
  const removeAvatar = formData.get("removeAvatar") === "true";
  try {
    const validatedAvatar = avatar instanceof File && avatar.size > 0
      ? await validateAvatarUpload(avatar)
      : null;
    const avatarPath = `/api/profile/avatar/${encodeURIComponent(user.id)}?v=${Date.now()}`;
    const saved = await prisma.user.update({
      data: {
        name,
        ...(removeAvatar
          ? { avatarDataUri: null, image: null }
          : validatedAvatar
            ? { avatarDataUri: validatedAvatar.dataUri, image: avatarPath }
            : {}),
      },
      select: { id: true, image: true, name: true },
      where: { id: user.id },
    });
    return NextResponse.json(
      { user: saved },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    if (error instanceof AvatarValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
