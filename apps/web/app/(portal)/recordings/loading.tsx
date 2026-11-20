import { Skeleton } from "@openmeet/ui";
import { ListSkeleton } from "@/components/common/list-skeleton";

export default function RecordingsLoading() {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Skeleton className="h-9 w-full max-w-xs rounded-lg" />
      <ListSkeleton label="Loading recordings…" rows={5} />
    </div>
  );
}
