import type { Metadata } from "next";
import { AuthPageLayout } from "@openmeet/ui";
import { HelpCircle, ShieldAlert } from "lucide-react";
import { AuthLinkButton } from "@/components/connect/auth-link-button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { IdentityLoginOptions } from "../identity-login-options";
import { ConnectPromotionalPanel } from "../connect-promotional-panel";
import { ConnectLogo } from "@/components/connect/connect-logo";
import { DEACTIVATED_ACCOUNT_MESSAGE, getCurrentUser } from "@/lib/auth";
import { getEntraConfig } from "@/lib/identity-config";
import { safeRedirectPath } from "@/lib/redirects";

interface SsoPageProps {
  searchParams: Promise<{
    error?: string | string[];
    identityError?: string | string[];
    next?: string | string[];
  }>;
}

export const metadata: Metadata = {
  title: "Single sign-on | OpenMeet",
};

export default async function SsoPage({ searchParams }: SsoPageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const nextPath = safeRedirectPath(params.next);
  const nextQuery = `?next=${encodeURIComponent(nextPath)}`;
  // Real gate: the Microsoft Entra handoff only exists when the tenant is
  // actually configured. Without it there is nothing to hand off to.
  const showEntra = getEntraConfig() !== null;
  const identityErrorCode = Array.isArray(params.error)
    ? params.error[0]
    : params.error;
  const identityError = params.identityError
    ? identityErrorCode === "unable_to_create_session"
      ? DEACTIVATED_ACCOUNT_MESSAGE
      : "Microsoft sign-in did not complete. Please try again."
    : undefined;

  // Same session rule as /login: a full session goes to the destination, while
  // an invite-scoped session may ONLY be forwarded to its own bound meeting
  // room — anything else falls through and renders this page instead of
  // bouncing against the scoped route.
  if (user) {
    if (user.sessionScope === "invite") {
      const targetSlug = nextPath.match(/^\/m\/([^/?]+)/)?.[1];

      if (
        targetSlug !== undefined &&
        decodeURIComponent(targetSlug) === user.invitedMeetingSlug
      ) {
        redirect(nextPath);
      }
    } else {
      redirect(nextPath);
    }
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
      title={
        showEntra
          ? "Continue with your organization"
          : "Single sign-on isn't available yet"
      }
      description={
        showEntra
          ? "You'll be handed off to your organization's Microsoft identity provider, then returned here."
          : "This workspace has no organization identity provider configured, so there is nothing to hand off to."
      }
      aside={<ConnectPromotionalPanel />}
    >
      <div className="flex flex-col gap-3">
        {showEntra ? (
          <IdentityLoginOptions
            identityError={identityError}
            nextPath={nextPath}
            showDevLogin={false}
            showEntra
          />
        ) : (
          <>
            <div className="flex items-start gap-3 rounded-xl border border-border-subtle bg-card p-4 shadow-sm">
              <ShieldAlert aria-hidden="true" className="size-5 text-warning" />
              <p className="text-sm text-muted-foreground">
                Ask your administrator to set up your organization&apos;s sign-in
                provider, or use another sign-in option instead.
              </p>
            </div>
            <AuthLinkButton
              appearance="solid"
              className="w-full"
              href={`/login/sign-in${nextQuery}`}
              size="lg"
              variant="primary"
            >
              Other sign-in options
            </AuthLinkButton>
          </>
        )}

        {showEntra ? (
          <AuthLinkButton
            appearance="ghost"
            className="w-full"
            href={`/login/sign-in${nextQuery}`}
            size="lg"
            variant="secondary"
          >
            Use another sign-in option
          </AuthLinkButton>
        ) : null}
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link
          className="font-medium text-foreground hover:text-primary"
          href={`/login${nextQuery}`}
        >
          Back to sign-in options
        </Link>
      </p>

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
