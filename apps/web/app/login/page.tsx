import type { Metadata } from "next";
import { AuthPageLayout, Separator } from "@openmeet/ui";
import { HelpCircle, UserRound } from "lucide-react";
import { AuthLinkButton } from "@/components/connect/auth-link-button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ConnectPromotionalPanel } from "./connect-promotional-panel";
import { ConnectLogo } from "@/components/connect/connect-logo";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/redirects";

interface LoginPageProps {
  searchParams: Promise<{
    error?: string | string[];
    identityError?: string | string[];
    next?: string | string[];
  }>;
}

export const metadata: Metadata = {
  title: "Sign in | OpenMeet",
};

// Operators who publish their own terms and privacy policy can link them here.
// The sentence is hidden unless both are set.
const termsUrl = process.env.OPENMEET_TERMS_URL?.trim() || null;
const privacyUrl = process.env.OPENMEET_PRIVACY_URL?.trim() || null;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const nextPath = safeRedirectPath(params.next);
  // Every link out of the chooser carries the original destination so the
  // post-sign-in redirect still lands where the user was headed.
  const nextQuery = `?next=${encodeURIComponent(nextPath)}`;

  // Only redirect an existing session onward if that session is actually valid
  // for the destination. A full session can go anywhere; an invite-scoped
  // session may only proceed to its own bound meeting room — otherwise we must
  // show the sign-in options (so they can enter the access code to upgrade)
  // rather than bounce them into a redirect loop with the scoped route.
  if (user) {
    if (user.sessionScope === "invite") {
      // An invite-scoped session may ONLY be forwarded to its own bound meeting
      // room. For its own room, go there. For anything else (dashboard, other
      // rooms, notes) DO NOT redirect — show the chooser so they can enter the
      // access code to upgrade, avoiding a bounce loop with the blocked route.
      const targetSlug = nextPath.match(/^\/m\/([^/?]+)/)?.[1];

      if (
        targetSlug !== undefined &&
        decodeURIComponent(targetSlug) === user.invitedMeetingSlug
      ) {
        redirect(nextPath);
      }
      // else: fall through and render the chooser (upgrade path).
    } else {
      // Full session: proceed to the destination.
      redirect(nextPath);
    }
  }

  // Identity (Microsoft/dev) failures come back to /login because that is the
  // errorCallbackURL baked into beginEntraSignIn. The identity options now live
  // on /login/sign-in, so forward the error there verbatim — that page renders
  // it (including DEACTIVATED_ACCOUNT_MESSAGE) beside the retry button.
  const identityErrorParam = firstParam(params.identityError);

  if (identityErrorParam) {
    const errorParam = firstParam(params.error);
    const forwarded = new URLSearchParams({ next: nextPath });

    forwarded.set("identityError", identityErrorParam);

    if (errorParam) {
      forwarded.set("error", errorParam);
    }

    redirect(`/login/sign-in?${forwarded.toString()}`);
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
      title="Meet securely. Collaborate effortlessly."
      description="Sign in to start or join meetings and conversations."
      aside={<ConnectPromotionalPanel />}
    >
      <div className="flex flex-col gap-3">
        <AuthLinkButton
          appearance="solid"
          className="w-full"
          href={`/login/sign-in${nextQuery}`}
          size="lg"
          variant="primary"
        >
          Sign in with your work account
        </AuthLinkButton>

        <div className="flex items-center gap-4">
          <Separator className="flex-1" />
          <span className="shrink-0 text-sm text-muted-foreground">or</span>
          <Separator className="flex-1" />
        </div>

        <AuthLinkButton
          appearance="outline"
          className="w-full"
          href={`/join/guest${nextQuery}`}
          size="lg"
          startIcon={<UserRound />}
          variant="secondary"
        >
          Join a meeting as guest
        </AuthLinkButton>
      </div>

      {termsUrl && privacyUrl ? (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          By continuing, you agree to the{" "}
          <a
            className="font-medium text-foreground hover:text-primary"
            href={termsUrl}
          >
            Terms of Service
          </a>{" "}
          and{" "}
          <a
            className="font-medium text-foreground hover:text-primary"
            href={privacyUrl}
          >
            Privacy Policy
          </a>
          .
        </p>
      ) : null}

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
