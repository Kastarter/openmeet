"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { destroySessionCookie } from "@/lib/auth";
import { auth } from "@/lib/better-auth";

export async function logoutAction() {
  await auth.api.signOut({ headers: await headers() });
  await destroySessionCookie();
  redirect("/login");
}
