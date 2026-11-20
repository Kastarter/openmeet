import { Skeleton, cn } from "@openmeet/ui";

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <Skeleton className={cn("rounded-lg", className)} />;
}

export default function PortalRouteLoading() {
  return (
    <div className="portal-screen-panel" role="status" aria-label="Loading page">
      <header className="portal-screen-topbar">
        <SkeletonBlock className="h-4 w-28" />
      </header>
      <div className="portal-route-loading-scroll">
        <main className="portal-screen-main portal-route-loading-main">
          <header className="portal-route-page-header">
            <SkeletonBlock className="h-8 w-52 max-w-full" />
            <SkeletonBlock className="h-4 w-96 max-w-full" />
          </header>
          <div className="portal-route-loading-grid">
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-64 portal-route-loading-wide" />
          </div>
        </main>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
