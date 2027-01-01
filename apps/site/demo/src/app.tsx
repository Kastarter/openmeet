// The demo's root: the same providers as apps/web/app/layout.tsx and
// app/(portal)/layout.tsx, then the matched route.

import { Component, Suspense, useEffect, useMemo, type ErrorInfo, type ReactElement, type ReactNode } from "react";
import { Button, ThemeProvider } from "@openmeet/ui";
import { AppLayout } from "@/components/connect/app-layout";
import { PortalRuntimeProvider } from "@/components/portal-runtime-provider";
import { StatusHomeButton, StatusPage } from "@/components/connect/status-page";
import { DemoNotFound, DemoRedirect, RouteParamsContext } from "./shims/next-navigation";
import { navigate, useDemoLocation, useRefreshVersion } from "./router";
import { matchPath } from "./routes";
import { currentUser } from "./mock/people";
import { currentTeam } from "./mock/domains/teams";
import { THEME_STORAGE_KEY } from "./theme";
import { resetDemo } from "./mock/reset";

const OpenMeetThemeProvider = ThemeProvider as unknown as (props: {
  children: ReactNode;
  defaultTheme?: "light" | "dark" | "system";
  storageKey?: string;
}) => ReactElement;

function NotFoundPage() {
  return (
    <StatusPage
      actions={<StatusHomeButton />}
      description="The link may be broken, or the page may have moved. Check the address, or head back to Home."
      title="Page not found"
    />
  );
}

/** Turns redirect() and notFound() from a page wrapper into navigation, like Next does. */
class RouteBoundary extends Component<{ children: ReactNode; resetKey: string }, { error: unknown }> {
  state: { error: unknown } = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  componentDidUpdate(previous: { resetKey: string }) {
    if (previous.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (error instanceof DemoRedirect) {
      queueMicrotask(() => navigate(error.href, { replace: true }));
      return;
    }
    if (!(error instanceof DemoNotFound)) console.error("[demo] page failed", error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (error instanceof DemoRedirect) return null;
    if (error instanceof DemoNotFound) return <NotFoundPage />;
    return (
      <StatusPage
        actions={
          <>
            <StatusHomeButton />
            <Button appearance="outline" className="w-full" onClick={() => resetDemo()} size="lg" variant="secondary">
              Start the demo over
            </Button>
          </>
        }
        description="This part of the demo hit a problem. Head back to Home or start the demo over."
        title="Something went wrong"
      />
    );
  }
}

function Routes() {
  const location = useDemoLocation();
  const refreshVersion = useRefreshVersion();
  const matched = matchPath(location.pathname);
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  // Re-read on router.refresh(), like the server layout does, so a saved
  // name or photo shows in the sidebar.
  const user = useMemo(() => currentUser(), [refreshVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.documentElement.dataset.demoPath = location.pathname;
  }, [location.pathname]);

  if (!matched) return <NotFoundPage />;
  const Page = matched.route.page;
  const content = (
    <RouteParamsContext.Provider value={matched.params}>
      <RouteBoundary resetKey={`${location.href}:${refreshVersion}`}>
        <Suspense fallback={null}>
          <Page key={matched.route.path} params={matched.params} searchParams={searchParams} />
        </Suspense>
      </RouteBoundary>
    </RouteParamsContext.Provider>
  );

  if (matched.route.layout === "bare") return content;
  return (
    <AppLayout isAdmin={currentTeam().role === "admin"} user={{ ...user, teamName: currentTeam().name }}>
      {content}
    </AppLayout>
  );
}

export function App() {
  return (
    <OpenMeetThemeProvider defaultTheme="system" storageKey={THEME_STORAGE_KEY}>
      <PortalRuntimeProvider>
        <Routes />
      </PortalRuntimeProvider>
    </OpenMeetThemeProvider>
  );
}
