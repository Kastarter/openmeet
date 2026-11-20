import { Skeleton, cn } from "@openmeet/ui";

function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <Skeleton className={cn("rounded-lg", className)} />
  );
}

export default function Loading() {
  return (
    <main className="min-h-dvh bg-app py-4 sm:py-6">
      <section aria-label="Loading dashboard" className="portal-content-container grid gap-4">
        <header className="grid gap-3">
          <SkeletonBlock className="h-5 w-56 max-w-full" />
          <SkeletonBlock className="h-8 w-44" />
          <SkeletonBlock className="h-4 w-96 max-w-full" />
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SkeletonBlock className="h-24" />
          <SkeletonBlock className="h-24" />
          <SkeletonBlock className="h-24" />
        </div>

        <div className="overflow-hidden rounded-lg border border-border-subtle bg-card shadow-sm">
          <div className="border-b border-border-subtle bg-surface-1 px-6 py-5">
            <SkeletonBlock className="mb-3 h-5 w-44" />
            <SkeletonBlock className="h-4 w-80 max-w-full" />
          </div>
          <div className="grid gap-4 px-6 py-5 lg:grid-cols-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SkeletonBlock className="h-16" />
              <SkeletonBlock className="h-16" />
              <SkeletonBlock className="h-16" />
            </div>
            <SkeletonBlock className="h-16" />
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-border-subtle bg-card shadow-sm">
          <div className="border-b border-border-subtle bg-surface-1 px-6 py-5">
            <SkeletonBlock className="mb-3 h-5 w-48" />
            <SkeletonBlock className="h-4 w-64 max-w-full" />
          </div>
          <div className="space-y-3 px-6 py-4">
            <SkeletonBlock className="h-20" />
            <SkeletonBlock className="h-20" />
            <SkeletonBlock className="h-20" />
          </div>
        </div>
      </section>
    </main>
  );
}
