import { Card, Separator, Skeleton } from "@openmeet/ui";

interface ListSkeletonProps {
  /** Accessible label announced while the list is loading. */
  label?: string;
  rows?: number;
}

/**
 * Placeholder for the card-list layout shared by Recordings, Contacts, and the
 * other row-based portal surfaces. Kept presentational so it can be rendered
 * from a Server Component `loading.tsx` as well as from a client shell.
 */
export function ListSkeleton({ label = "Loading…", rows = 5 }: ListSkeletonProps) {
  return (
    <div aria-label={label} className="min-w-0" role="status">
      <Card padding="none">
        <Card.Content padding="none">
          {Array.from({ length: rows }, (_, index) => (
            <div key={index}>
              {index > 0 ? <Separator /> : null}
              <div className="flex min-w-0 items-center gap-4 px-6 py-4">
                <Skeleton className="size-11 shrink-0 rounded-lg" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-40 max-w-full rounded-lg" />
                  <Skeleton className="h-3.5 w-64 max-w-full rounded-lg" />
                </div>
                <Skeleton className="h-8 w-20 shrink-0 rounded-full" />
              </div>
            </div>
          ))}
        </Card.Content>
      </Card>
      <span className="sr-only">{label}</span>
    </div>
  );
}
