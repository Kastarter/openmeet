"use client";

import { Button, Tooltip } from "@openmeet/ui";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import { GlobalSearchDialog } from "@/components/global-search-dialog";

/** Connect's compact AppSidebar trigger backed by the portal's ACL-scoped search. */
export function GlobalSearch() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (!isShortcut) return;
      event.preventDefault();
      setOpen((value) => !value);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <Tooltip
        content="Search (Ctrl+K)"
        position="right"
        trigger={
          <Button
            appearance="ghost"
            aria-label="Search OpenMeet"
            onClick={() => setOpen(true)}
            size="icon-sm"
            variant="secondary"
          >
            <Search className="size-4" />
          </Button>
        }
      />
      <GlobalSearchDialog onOpenChange={setOpen} open={open} />
    </>
  );
}
