import { Card, Separator, Skeleton } from "@openmeet/ui";

const ROWS = [0, 1, 2, 3, 4, 5];

export default function ContactsLoading() {
  return (
    <div
      aria-label="Loading contacts"
      className="flex min-w-0 flex-col gap-4"
      role="status"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-9 w-64 rounded-lg" />
        <Skeleton className="h-9 w-full max-w-xs rounded-lg" />
      </div>

      <Card padding="none">
        <Card.Content padding="none">
          {ROWS.map((row) => (
            <div key={row}>
              {row > 0 ? <Separator /> : null}
              <div className="flex min-w-0 items-center gap-4 px-6 py-4">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-40 max-w-full rounded-lg" />
                  <Skeleton className="h-3 w-64 max-w-full rounded-lg" />
                </div>
                <Skeleton className="h-8 w-32 shrink-0 rounded-lg" />
              </div>
            </div>
          ))}
        </Card.Content>
      </Card>

      <span className="sr-only">Loading contacts…</span>
    </div>
  );
}
