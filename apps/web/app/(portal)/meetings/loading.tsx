import { Card, Skeleton } from "@openmeet/ui";
import { ListSkeleton } from "@/components/common/list-skeleton";

export default function MeetingsLoading() {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <Card className="bg-primary/[0.04]" padding="md">
        <Card.Content>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-lg" />
              <div className="flex min-w-0 flex-col gap-2">
                <Skeleton className="h-4 w-44 max-w-full rounded-lg" />
                <Skeleton className="h-3 w-56 max-w-full rounded-lg" />
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Skeleton className="h-8 w-20 rounded-full" />
              <Skeleton className="h-8 w-32 rounded-full" />
              <Skeleton className="size-8 rounded-full" />
            </div>
          </div>
        </Card.Content>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-9 w-52 rounded-full" />
        <Skeleton className="h-9 w-full max-w-xs rounded-lg" />
      </div>

      <ListSkeleton label="Loading meetings…" rows={4} />
    </div>
  );
}
