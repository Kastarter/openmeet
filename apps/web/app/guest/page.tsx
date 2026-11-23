import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UserRound } from "lucide-react";
import { Button } from "@openmeet/ui";

import { logoutAction } from "@/app/actions";
import { AuthLinkButton } from "@/components/connect/auth-link-button";
import { getCurrentUser } from "@/lib/auth";

import { JoinShell } from "../join/join-shell";
import { JoinStateCard } from "../join/join-state-card";

export const metadata: Metadata = { title: "Joined as a guest" };

/**
 * Where proxy.ts sends a meeting-scoped session (link guest or emailed
 * invitee) that opens any page other than its own meeting.
 */
export default async function GuestPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.sessionScope === "full") redirect("/");

  const meetingSlug = user.invitedMeetingSlug;

  return (
    <JoinShell>
      <JoinStateCard
        actions={
          <div className="flex w-full flex-col gap-2">
            {meetingSlug ? (
              <AuthLinkButton
                appearance="solid"
                className="w-full"
                href={`/m/${encodeURIComponent(meetingSlug)}`}
                size="lg"
                variant="primary"
              >
                Back to your meeting
              </AuthLinkButton>
            ) : null}
            <form action={logoutAction} className="w-full">
              <Button appearance="outline" className="w-full" size="lg" type="submit" variant="secondary">
                Sign in with a workspace account
              </Button>
            </form>
          </div>
        }
        description={
          user.guest
            ? "Guests can use only the meeting they joined. To use the rest of OpenMeet, sign in with a workspace account."
            : "This invite opens one meeting. To use the rest of OpenMeet, sign in with a workspace account."
        }
        icon={<UserRound aria-hidden="true" className="size-6" />}
        title={user.guest ? "You joined as a guest" : "You're signed in for one meeting"}
      />
    </JoinShell>
  );
}
