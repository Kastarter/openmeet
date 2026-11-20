"use client";

import {
  CommandMenu,
  CommandMenuGroupHeader,
  CommandMenuItem,
} from "@openmeet/ui";
import {
  CalendarDays,
  CheckSquare,
  FileText,
  Home,
  LoaderCircle,
  MessageSquare,
  Phone,
  Radio,
  Settings,
  UserRound,
  Users,
  Video,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { startMeetingNowAction } from "@/app/(portal)/meetings/actions";

interface SearchResult {
  href: string;
  id: string;
  kind: "action_item" | "event" | "meeting" | "message" | "note";
  meta: string;
  snippet: string;
  title: string;
  updatedAt: string;
}

interface SearchGroups {
  actionItems: SearchResult[];
  events: SearchResult[];
  meetings: SearchResult[];
  messages: SearchResult[];
  notes: SearchResult[];
}

const EMPTY_GROUPS: SearchGroups = {
  actionItems: [],
  events: [],
  meetings: [],
  messages: [],
  notes: [],
};

/** The ACL-scoped content groups returned by `GET /api/search/global`. */
const RESULT_SECTIONS: Array<{
  icon: typeof Home;
  key: keyof SearchGroups;
  label: string;
}> = [
  { icon: Video, key: "meetings", label: "Meetings" },
  { icon: FileText, key: "notes", label: "Notes" },
  { icon: CalendarDays, key: "events", label: "Calendar" },
  { icon: CheckSquare, key: "actionItems", label: "Action items" },
  { icon: MessageSquare, key: "messages", label: "Messages" },
];

/**
 * Quick actions drive meet's real behaviour: "Start a meeting" submits the
 * dashboard's `startMeetingNowAction` seam (`href: null`), the others navigate.
 */
const QUICK_ACTIONS: Array<{
  href: null | string;
  icon: typeof Home;
  id: string;
  keywords: string;
  label: string;
}> = [
  { href: null, icon: Video, id: "quick-start", keywords: "start now instant call room", label: "Start a meeting" },
  { href: "/join/meeting-id", icon: Phone, id: "quick-join", keywords: "join meeting id code link", label: "Join a meeting" },
  { href: "/calendar", icon: CalendarDays, id: "quick-schedule", keywords: "schedule plan invite later", label: "Schedule a meeting" },
];

/**
 * Destinations keep every surface reachable from one keystroke. This matters
 * most for the pages that are deliberately absent from the sidebar rail —
 * Todos, Recordings and Webinars — which would otherwise only be reachable
 * from the work that produced them. They render last and collapse to their
 * matches so they never bury the content results.
 */
const DESTINATIONS: Array<{
  href: string;
  icon: typeof Home;
  keywords: string;
  label: string;
}> = [
  { href: "/", icon: Home, keywords: "home dashboard", label: "Home" },
  { href: "/chat", icon: MessageSquare, keywords: "chat messages dm", label: "Chat" },
  { href: "/calendar", icon: CalendarDays, keywords: "calendar schedule agenda", label: "Calendar" },
  { href: "/meetings", icon: Video, keywords: "meetings upcoming past", label: "Meetings" },
  { href: "/notes", icon: FileText, keywords: "notes summaries ai", label: "Notes" },
  { href: "/todos", icon: CheckSquare, keywords: "todos tasks action items", label: "Todos" },
  { href: "/recordings", icon: Video, keywords: "recordings playback video", label: "Recordings" },
  { href: "/webinars", icon: Radio, keywords: "webinars broadcast", label: "Webinars" },
  { href: "/contacts", icon: Users, keywords: "contacts people directory", label: "Contacts" },
  { href: "/profile", icon: UserRound, keywords: "profile me account", label: "Profile" },
  { href: "/settings", icon: Settings, keywords: "settings preferences devices", label: "Settings" },
];

function matchesQuery(needle: string, ...haystacks: string[]) {
  if (!needle) return true;
  return haystacks.some((haystack) => haystack.toLowerCase().includes(needle));
}

/**
 * Every rendered item has already been matched here (locally for destinations
 * and quick actions, on the server for content results), so the menu's own
 * substring filter is turned off. Leaving it on would hide server results that
 * matched on a snippet rather than a title, and would strand group headings
 * whose items had all been filtered away.
 */
function keepEveryRenderedItem() {
  return 1;
}

function CommandSection({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="px-2 py-1">
      <CommandMenuGroupHeader id={headingId}>{label}</CommandMenuGroupHeader>
      <div className="flex flex-col">{children}</div>
    </section>
  );
}

function CommandSectionDivider() {
  return <hr className="h-px w-auto border-0 bg-border-subtle" />;
}

/**
 * Foundation's CommandMenu owns its search text internally and exposes no
 * value/onValueChange prop, so the debounced content search reads the rendered
 * input instead. `input` covers typing and paste; `click` covers the built-in
 * clear button, which resets the value without emitting an input event. The
 * mount-time sync also clears any query left over from the previous time the
 * dialog was open, because the menu body remounts empty.
 */
function CommandSearchBridge({
  onQueryChange,
}: {
  onQueryChange: (value: string) => void;
}) {
  const anchorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = anchorRef.current?.closest('[data-slot="command-menu"]');
    const input = root?.querySelector<HTMLInputElement>('input[data-slot="command-input"]');
    if (!root || !input) return;

    let frame = 0;
    const sync = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => onQueryChange(input.value));
    };

    root.addEventListener("input", sync);
    root.addEventListener("click", sync);
    sync();

    return () => {
      window.cancelAnimationFrame(frame);
      root.removeEventListener("input", sync);
      root.removeEventListener("click", sync);
    };
  }, [onQueryChange]);

  return <span aria-hidden="true" hidden ref={anchorRef} />;
}

export function GlobalSearchDialog({
  onOpenChange,
  open,
}: {
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) {
  const router = useRouter();
  const startNowFormRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [groups, setGroups] = useState<SearchGroups>(EMPTY_GROUPS);
  const [resultQuery, setResultQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shortcutText] = useState(() =>
    typeof navigator === "undefined" || /Mac|iPhone|iPad/i.test(navigator.userAgent)
      ? "⌘K"
      : "Ctrl K",
  );

  const normalizedQuery = query.trim();
  const needle = normalizedQuery.toLowerCase();
  const searchEnabled = open && normalizedQuery.length >= 2;
  const displayedGroups =
    searchEnabled && resultQuery === normalizedQuery ? groups : EMPTY_GROUPS;

  useEffect(() => {
    if (!searchEnabled) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      void fetch(`/api/search/global?q=${encodeURIComponent(normalizedQuery)}`, {
        cache: "no-store",
        signal: controller.signal,
      })
        .then(async (response) => {
          const payload = await response.json() as { error?: string; groups?: SearchGroups };
          if (!response.ok || !payload.groups) throw new Error(payload.error ?? "Search failed.");
          setGroups(payload.groups);
          setResultQuery(normalizedQuery);
        })
        .catch((searchError) => {
          if (!controller.signal.aborted) {
            setGroups(EMPTY_GROUPS);
            setResultQuery("");
            setError(searchError instanceof Error ? searchError.message : "Search failed.");
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [normalizedQuery, searchEnabled]);

  const openHref = useCallback(
    (href: string) => {
      onOpenChange(false);
      router.push(href);
    },
    [onOpenChange, router],
  );

  // The real seam: the same server action the dashboard submits, which
  // provisions (or reuses) a room and redirects into it.
  const startMeetingNow = useCallback(() => {
    onOpenChange(false);
    startNowFormRef.current?.requestSubmit();
  }, [onOpenChange]);

  const visibleQuickActions = QUICK_ACTIONS.filter((action) =>
    matchesQuery(needle, action.label, action.keywords),
  );
  const visibleDestinations = DESTINATIONS.filter((destination) =>
    matchesQuery(needle, destination.label, destination.keywords),
  );
  const visibleResultSections = RESULT_SECTIONS.map((section) => ({
    ...section,
    results: displayedGroups[section.key],
  })).filter((section) => section.results.length > 0);

  const resultCount = visibleResultSections.reduce(
    (total, section) => total + section.results.length,
    0,
  );
  const itemCount =
    visibleQuickActions.length + visibleDestinations.length + resultCount;

  let status: ReactNode = null;
  if (searchEnabled && error) {
    status = (
      <p className="px-4 py-3 text-sm text-destructive" dir="auto" role="alert">
        {error}
      </p>
    );
  } else if (searchEnabled && loading && resultCount === 0) {
    status = (
      <p className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        Searching your workspace…
      </p>
    );
  } else if (searchEnabled && !loading && resultCount === 0) {
    status = (
      <p className="px-4 py-3 text-sm text-muted-foreground">No visible results found.</p>
    );
  } else if (open && normalizedQuery.length === 1) {
    status = (
      <p className="px-4 py-3 text-sm text-muted-foreground">
        Type at least two characters to search your workspace.
      </p>
    );
  }

  const sections: Array<{ key: string; node: ReactNode }> = [];
  if (visibleQuickActions.length > 0) {
    sections.push({
      key: "quick-actions",
      node: (
        <CommandSection label="Quick actions">
          {visibleQuickActions.map((action) => {
            const ActionIcon = action.icon;
            return (
              <CommandMenuItem
                key={action.id}
                onSelect={() => {
                  if (action.href) {
                    openHref(action.href);
                    return;
                  }
                  startMeetingNow();
                }}
                option={{
                  icon: <ActionIcon className="size-4" />,
                  id: action.id,
                  label: action.label,
                }}
              />
            );
          })}
        </CommandSection>
      ),
    });
  }
  // Status sits where the content results land so a slow or failed round-trip
  // reads as part of the search, not as a footnote under the destinations.
  if (status && itemCount > 0) {
    sections.push({ key: "status", node: status });
  }
  for (const section of visibleResultSections) {
    const SectionIcon = section.icon;
    sections.push({
      key: `results:${section.key}`,
      node: (
        <CommandSection label={section.label}>
          {section.results.map((result) => (
            <CommandMenuItem
              dir="auto"
              key={`${result.kind}:${result.id}`}
              onSelect={() => openHref(result.href)}
              option={{
                icon: <SectionIcon className="size-4" />,
                id: `result:${result.kind}:${result.id}`,
                label: result.title,
                subtitle: [result.meta, result.snippet].filter(Boolean).join(" — "),
              }}
            />
          ))}
        </CommandSection>
      ),
    });
  }
  if (visibleDestinations.length > 0) {
    sections.push({
      key: "go-to",
      node: (
        <CommandSection label="Go to">
          {visibleDestinations.map((destination) => {
            const DestinationIcon = destination.icon;
            return (
              <CommandMenuItem
                key={destination.href}
                onSelect={() => openHref(destination.href)}
                option={{
                  icon: <DestinationIcon className="size-4" />,
                  id: `destination:${destination.href}`,
                  label: destination.label,
                }}
              />
            );
          })}
        </CommandSection>
      ),
    });
  }

  return (
    <>
      {/* Kept outside the menu so the submission survives the dialog closing. */}
      <form action={startMeetingNowAction} hidden ref={startNowFormRef}>
        <input name="source" type="hidden" value="dashboard" />
      </form>
      <CommandMenu
        className="border-border-subtle bg-card [&_[data-slot=command-menu-footer]]:border-border-subtle"
        emptyState={status ?? "No results found."}
        filter={keepEveryRenderedItem}
        maxHeight={420}
        onOpenChange={onOpenChange}
        open={open}
        placeholder="Search meetings, notes, calendar, tasks and messages…"
        shortcutText={shortcutText}
        showFooter
        showShortcut
      >
        <CommandSearchBridge onQueryChange={setQuery} />
        {sections.map((section, index) => (
          <Fragment key={section.key}>
            {index > 0 ? <CommandSectionDivider /> : null}
            {section.node}
          </Fragment>
        ))}
      </CommandMenu>
    </>
  );
}
