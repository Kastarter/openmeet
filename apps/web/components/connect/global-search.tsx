"use client";

import { AppSidebar, useSidebar } from "@openmeet/ui";
import { Search } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { GlobalSearchDialog } from "@/components/global-search-dialog";

const subscribeNever = () => () => undefined;

function useShortcutLabel() {
  return useSyncExternalStore(
    subscribeNever,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"),
    () => "⌘K",
  );
}

/** Sidebar "Search" row backed by the portal's ACL-scoped search. */
export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const { isMobile, setOpenMobile } = useSidebar();
  const shortcut = useShortcutLabel();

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
      <AppSidebar.NavItem
        icon={<Search />}
        label="Search"
        onClick={() => {
          if (isMobile) setOpenMobile(false);
          setOpen(true);
        }}
        shortcut={isMobile ? undefined : shortcut}
      />
      <GlobalSearchDialog onOpenChange={setOpen} open={open} />
    </>
  );
}
