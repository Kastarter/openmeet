import type { Metadata } from "next";
import { AuthPageLayout, Separator } from "@openmeet/ui";
import { HelpCircle, UserRound } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "../login-form";
import { IdentityLoginOptions } from "../identity-login-options";
import { ConnectPromotionalPanel } from "../connect-promotional-panel";
import { ConnectLogo } from "@/components/connect/connect-logo";
import { DEACTIVATED_ACCOUNT_MESSAGE, getCurrentUser } from "@/lib/auth";
import { getEntraConfig, isDevLoginEnabled } from "@/lib/identity-config";
import { hasValidInviteForNext } from "@/lib/invite-access";
import { safeRedirectPath } from "@/lib/redirects";

interface SignInPageProps {
  searchParams: Promise<{
    error?: string | string[];
    identityError?: string | string[];
    next?: string | string[];
  }>;
}

export const metadata: Metadata = {
  title: "Sign in | OpenMeet",
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const nextPath = safeRedirectPath(params.next);
  const nextQuery = `?next=${encodeURIComponent(nextPath)}`;
  const showEntra = getEntraConfig() !== null;
  const showDevLogin = isDevLoginEnabled();
  const identityErrorCode = Array.isArray(params.error)
    ? params.error[0]
    : params.error;
  const identityError = params.identityError
    ? identityErrorCode === "unable_to_create_session"
      ? DEACTIVATED_ACCOUNT_MESSAGE
      : "Microsoft sign-in did not complete. Please try again."
    : undefined;

  // Only redirect an existing session onward if that session is actually valid
  // for the destination. A full session can go anywhere; an invite-scoped
  // session may only proceed to its own bound meeting room — otherwise we must
  // show the login form (so they can enter the access code to upgrade) rather
  // than bounce them into a redirect loop with the scoped route.
  if (user) {
    if (user.sessionScope === "invite") {
      // An invite-scoped session may ONLY be forwarded to its own bound meeting
      // room. For its own room, go there. For anything else (dashboard, other
      // rooms, notes) DO NOT redirect — show the login form so they can enter
      // the access code to upgrade, avoiding a bounce loop with the blocked route.
      const targetSlug = nextPath.match(/^\/m\/([^/?]+)/)?.[1];

      if (
        targetSlug !== undefined &&
        decodeURIComponent(targetSlug) === user.invitedMeetingSlug
      ) {
        redirect(nextPath);
      }
      // else: fall through and render the login form (upgrade path).
    } else {
      // Full session: proceed to the destination.
      redirect(nextPath);
    }
  }

  // A valid invite token in the next= URL pre-authorizes the invitee past the
  // team access code (they still enter a name). Strangers with no invite still
  // need the code.
  const invited = await hasValidInviteForNext(nextPath);
  const requireAccessCode =
    Boolean(process.env.OPENMEET_ACCESS_CODE?.trim()) && !invited;

  return (
    <AuthPageLayout
      formClassName="[&_[data-slot=auth-page-logo]]:mb-2 [&_[data-slot=auth-page-logo]]:h-auto"
      logo={
        <div className="flex items-center gap-3 text-3xl font-semibold leading-none">
          <ConnectLogo className="size-[60px]" />
          OpenMeet
        </div>
      }
      title="Sign in to OpenMeet"
      description="Continue with your work account, or join a meeting with your name."
      aside={<ConnectPromotionalPanel />}
    >
      <div className="flex flex-col gap-3">
        <IdentityLoginOptions
          identityError={identityError}
          nextPath={nextPath}
          showDevLogin={showDevLogin}
          showEntra={showEntra}
        />
        {showEntra || showDevLogin ? (
          <div className="flex items-center gap-4">
            <Separator className="flex-1" />
            <span className="shrink-0 text-md text-muted-foreground">or</span>
            <Separator className="flex-1" />
          </div>
        ) : null}
        <LoginForm nextPath={nextPath} requireAccessCode={requireAccessCode} />
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Continue with a guest name and email to join a meeting securely.
      </p>
      <div className="mt-4 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
        <UserRound className="size-4" />
        <Link
          className="font-medium text-foreground hover:text-primary"
          href={`/join/guest${nextQuery}`}
        >
          Join a meeting as guest instead
        </Link>
      </div>
      <div className="mt-2 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
        <HelpCircle className="size-4" />
        <Link
          className="font-medium text-foreground hover:text-primary"
          href="/support"
        >
          Need help? Contact support
        </Link>
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        <Link
          className="font-medium text-foreground hover:text-primary"
          href={`/login${nextQuery}`}
        >
          Back to sign-in options
        </Link>
      </p>
    </AuthPageLayout>
  );
}
