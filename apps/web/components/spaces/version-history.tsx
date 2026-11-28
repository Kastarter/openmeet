"use client";

import { Button, Dialog, Skeleton, toast } from "@openmeet/ui";
import { History, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

import { spaceFetch, type SpaceApiTarget } from "./api";

interface VersionDto {
  createdAt: string;
  createdBy: string | null;
  filename: string;
  format: string;
  id: string;
  label: string | null;
  restorable: boolean;
}

const when = new Intl.DateTimeFormat("en", { day: "numeric", hour: "numeric", minute: "2-digit", month: "short" });

/**
 * A card's kept versions, newest first: exports, and the content from before
 * each accepted AI suggestion (or restore), which can be restored. Restoring
 * keeps the current content as a version too, so it can be undone the same way.
 */
export function VersionHistoryDialog({
  canEdit,
  itemId,
  onClose,
  target,
  title,
}: {
  canEdit: boolean;
  itemId: string | null;
  onClose: () => void;
  target: SpaceApiTarget;
  title: string;
}) {
  const [versions, setVersions] = useState<VersionDto[] | null>(null);
  const [restoring, setRestoring] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!itemId) return;
    let cancelled = false;
    spaceFetch<{ versions: VersionDto[] }>(target, `/items/${encodeURIComponent(itemId)}/export`)
      .then((body) => {
        if (!cancelled) setVersions(body.versions);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setVersions([]);
          toast.error(error instanceof Error ? error.message : "Could not load versions.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [itemId, reload, target]);

  const restore = async (version: VersionDto) => {
    if (!itemId) return;
    setRestoring(version.id);
    try {
      await spaceFetch(target, `/items/${encodeURIComponent(itemId)}/versions/${encodeURIComponent(version.id)}`, { method: "POST" });
      toast.success("Version restored");
      setReload((value) => value + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not restore that version.");
    } finally {
      setRestoring(null);
    }
  };

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) {
          setVersions(null);
          onClose();
        }
      }}
      open={Boolean(itemId)}
    >
      <Dialog.Popup data-testid="space-version-history" layout="sectioned" size="md">
        <Dialog.Header>
          <Dialog.Title>Version history</Dialog.Title>
          <Dialog.Description>{title}</Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          {!versions ? (
            <div className="space-y-2 py-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : versions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No versions yet. Accepting a suggestion or saving a version keeps one.</p>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {versions.map((version) => (
                <li className="flex min-h-14 items-center gap-3 py-2" data-testid="space-version" key={version.id}>
                  <History aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{version.label ?? `Saved as ${version.format.toUpperCase()}`}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {when.format(new Date(version.createdAt))}
                      {version.createdBy ? ` · ${version.createdBy}` : ""}
                    </p>
                  </div>
                  {canEdit && version.restorable ? (
                    <Button
                      appearance="outline"
                      data-testid="space-version-restore"
                      loading={restoring === version.id}
                      disabled={Boolean(restoring)}
                      onClick={() => void restore(version)}
                      size="sm"
                      startIcon={<RotateCcw className="size-4" />}
                      variant="secondary"
                    >
                      Restore
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Dialog.Body>
      </Dialog.Popup>
    </Dialog>
  );
}
