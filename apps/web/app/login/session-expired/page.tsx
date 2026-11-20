import type { Metadata } from "next";
import { AuthPageLayout } from "@openmeet/ui";
import { HelpCircle, TimerReset, UserRound } from "lucide-react";
import { AuthLinkButton } from "@/components/connect/auth-link-button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ConnectPromotionalPanel } from "../connect-promotional-panel";
import { ConnectLogo } from "@/components/connect/connect-logo";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/redirects";

interface SessionExpiredPageProps {
  searchParams: Promise<{
    next?: string | string[];
  }>;
}

export const metadata: Metadata = {
  title: "Session expired | OpenMeet",
};

export default async function SessionExpiredPage({
  searchParams,
}: SessionExpiredPageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const nextPath = safeRedirectPath(params.next);
  const nextQuery = `?next=${encodeURIComponent(nextPath)}`;

  // This screen must never lie: it is only truthful when there is no live
  // session. A full session goes straight to the destination; an invite-scoped
  // session may ONLY be forwarded to its own bound meeting room, and for any
  // other destination it goes to the chooser (which renders the upgrade path)
  // rather than bouncing against the scoped route.
  if (user) {
    if (user.sessionScope === "invite") {
      const targetSlug = nextPath.match(/^\/m\/([^/?]+)/)?.[1];

      if (
        targetSlug !== undefined &&
        decodeURIComponent(targetSlug) === user.invitedMeetingSlug
      ) {
        redirect(nextPath);
      }

      redirect(`/login${nextQuery}`);
    }

    redirect(nextPath);
  }

  return (
    <AuthPageLayout
      formClassName="[&_[data-slot=auth-page-logo]]:mb-2 [&_[data-slot=auth-page-logo]]:h-auto"
      logo={
        <div className="flex items-center gap-3 text-3xl font-semibold leading-none">
          <ConnectLogo className="size-[60px]" />
          OpenMeet
        </div>
      }
      title="Your session has expired"
      description="For your security we signed you out after a period of inactivity. Sign in again to pick up where you left off."
      aside={<ConnectPromotionalPanel />}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3 rounded-xl border border-border-subtle bg-card p-4 shadow-sm">
          <TimerReset aria-hidden="true" className="size-5 text-warning" />
          <p className="text-sm text-muted-foreground">
            Nothing was lost — your meetings, notes and messages are waiting
            behind the sign-in screen.
          </p>
        </div>

        <AuthLinkButton
          appearance="solid"
          className="w-full"
          href={`/login${nextQuery}`}
          size="lg"
          variant="primary"
        >
          Sign in again
        </AuthLinkButton>
      </div>

      <div className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
        <UserRound className="size-4" />
        <Link
          className="font-medium text-foreground hover:text-primary"
          href={`/join/guest${nextQuery}`}
        >
          Join a meeting as guest instead
        </Link>
      </div>

      <div className="mt-4 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
        <HelpCircle className="size-4" />
        <Link
          className="font-medium text-foreground hover:text-primary"
          href="/support"
        >
          Need help? Contact support
        </Link>
      </div>
    </AuthPageLayout>
  );
}
