"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  DropdownMenu,
  EmptyState,
  Input,
  Separator,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from "@openmeet/ui";
import {
  Building2,
  CircleEllipsis,
  Mail,
  MessageSquare,
  Search,
  Star,
  StarOff,
  Video,
} from "lucide-react";
import { PageChrome } from "@/components/connect/app-layout";
import type { OrgContact } from "@/app/(portal)/contacts/data";

type Presence = "online" | "away" | "busy" | "offline";

const PRESENCE_VALUES: readonly Presence[] = ["online", "away", "busy", "offline"];

const PRESENCE_LABEL: Record<
  Presence,
  { color: "success" | "warning" | "destructive" | "secondary"; label: string }
> = {
  away: { color: "warning", label: "Away" },
  busy: { color: "destructive", label: "In a meeting" },
  offline: { color: "secondary", label: "Offline" },
  online: { color: "success", label: "Active now" },
};

const ALL_TAB = "all";
const FAVORITES_TAB = "favorites";
const DEPARTMENT_TAB_PREFIX = "department:";

interface ContactsShellProps {
  contacts: OrgContact[];
}

function isPresence(value: unknown): value is Presence {
  return (
    typeof value === "string" && PRESENCE_VALUES.includes(value as Presence)
  );
}

async function readErrorMessage(response: Response, fallback: string) {
  const payload = (await response.json().catch(() => null)) as
    | { error?: unknown; message?: unknown }
    | null;

  if (payload && typeof payload.message === "string" && payload.message) {
    return payload.message;
  }

  if (payload && typeof payload.error === "string" && payload.error) {
    return payload.error;
  }

  return fallback;
}

export function ContactsShell({ contacts }: ContactsShellProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [favoriteIds, setFavoriteIds] = useState(
    () => new Set(contacts.filter((contact) => contact.favorite).map((contact) => contact.id)),
  );
  const [presenceById, setPresenceById] = useState<Record<string, Presence>>({});
  const [presenceLoading, setPresenceLoading] = useState(contacts.length > 0);
  const [pendingIds, setPendingIds] = useState<Record<string, boolean>>({});

  // Presence lives in Rocket.Chat, not Postgres, so it is layered in after the
  // directory renders. Messaging being unavailable simply leaves rows unbadged.
  useEffect(() => {
    // presenceLoading already starts false when there is nobody to look up.
    if (contacts.length === 0) return;

    const controller = new AbortController();

    async function loadPresence() {
      try {
        const response = await workspaceFetch("/api/messaging/directory", {
          signal: controller.signal,
        });

        if (!response.ok) return;

        const payload = (await response.json()) as {
          data?: { people?: { id?: unknown; presence?: unknown }[] };
        };
        const next: Record<string, Presence> = {};

        for (const person of payload.data?.people ?? []) {
          if (typeof person.id === "string" && isPresence(person.presence)) {
            next[person.id] = person.presence;
          }
        }

        setPresenceById(next);
      } catch {
        // Presence is decorative; a failure must never break the directory.
      } finally {
        if (!controller.signal.aborted) setPresenceLoading(false);
      }
    }

    void loadPresence();
    return () => controller.abort();
  }, [contacts.length]);

  const departments = useMemo(() => {
    const seen = new Map<string, string>();

    for (const contact of contacts) {
      const department = contact.department?.trim();
      if (!department) continue;
      const key = department.toLocaleLowerCase("en");
      if (!seen.has(key)) seen.set(key, department);
    }

    return [...seen.values()].sort((left, right) => left.localeCompare(right));
  }, [contacts]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("en");

    if (!normalized) return contacts;

    return contacts.filter((contact) =>
      [contact.name, contact.jobTitle, contact.department, contact.email].some(
        (field) => field?.toLocaleLowerCase("en").includes(normalized),
      ),
    );
  }, [contacts, query]);

  const favorites = useMemo(
    () => filtered.filter((contact) => favoriteIds.has(contact.id)),
    [favoriteIds, filtered],
  );

  const setPending = useCallback((id: string, pending: boolean) => {
    setPendingIds((current) => {
      const next = { ...current };
      if (pending) next[id] = true;
      else delete next[id];
      return next;
    });
  }, []);

  const toggleFavorite = useCallback(
    async (contact: OrgContact) => {
      const nextFavorite = !favoriteIds.has(contact.id);

      setFavoriteIds((current) => {
        const next = new Set(current);
        if (nextFavorite) next.add(contact.id);
        else next.delete(contact.id);
        return next;
      });

      try {
        const response = await workspaceFetch("/api/contacts/favorites", {
          body: JSON.stringify({
            contactUserId: contact.id,
            favorite: nextFavorite,
          }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });

        if (!response.ok) {
          throw new Error(
            await readErrorMessage(response, "Favorites could not be updated."),
          );
        }

        toast.success(
          nextFavorite
            ? `${contact.name} added to favorites`
            : `${contact.name} removed from favorites`,
          { duration: 1600 },
        );
      } catch (error) {
        // Roll the optimistic update back so the UI never lies about what persisted.
        setFavoriteIds((current) => {
          const next = new Set(current);
          if (nextFavorite) next.delete(contact.id);
          else next.add(contact.id);
          return next;
        });
        toast.error(
          error instanceof Error ? error.message : "Favorites could not be updated.",
        );
      }
    },
    [favoriteIds],
  );

  const messageContact = useCallback(
    async (contact: OrgContact) => {
      setPending(contact.id, true);

      try {
        const response = await workspaceFetch("/api/messaging/dms", {
          body: JSON.stringify({ targetUserIds: [contact.id] }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });

        if (!response.ok) {
          throw new Error(
            await readErrorMessage(
              response,
              "That conversation could not be opened.",
            ),
          );
        }

        const payload = (await response.json()) as {
          data?: { room?: { id?: unknown } };
        };
        const roomId = payload.data?.room?.id;

        if (typeof roomId !== "string" || !roomId) {
          throw new Error("That conversation could not be opened.");
        }

        router.push(`/chat?room=${encodeURIComponent(roomId)}`);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "That conversation could not be opened.",
        );
      } finally {
        setPending(contact.id, false);
      }
    },
    [router, setPending],
  );

  const startMeeting = useCallback(
    async (contact: OrgContact) => {
      setPending(contact.id, true);

      try {
        const response = await workspaceFetch("/api/meetings", {
          body: JSON.stringify({
            participants: [contact.email],
            title: `Meeting with ${contact.name}`,
          }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });

        if (!response.ok) {
          throw new Error(
            await readErrorMessage(response, "The meeting could not be started."),
          );
        }

        const payload = (await response.json()) as {
          meeting?: { slug?: unknown };
        };
        const slug = payload.meeting?.slug;

        if (typeof slug !== "string" || !slug) {
          throw new Error("The meeting could not be started.");
        }

        router.push(`/m/${slug}`);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "The meeting could not be started.",
        );
      } finally {
        setPending(contact.id, false);
      }
    },
    [router, setPending],
  );

  const renderRows = (rows: OrgContact[]) => (
    <Card padding="none">
      <Card.Content padding="none">
        {rows.map((contact, index) => {
          const presence = presenceById[contact.id];
          const favorite = favoriteIds.has(contact.id);
          const pending = Boolean(pendingIds[contact.id]);

          return (
            <div key={contact.id}>
              {index > 0 ? <Separator /> : null}
              <div className="flex min-w-0 flex-wrap items-center gap-4 px-6 py-4">
                <Avatar
                  alt=""
                  className="shrink-0"
                  fallback={contact.name}
                  indicator={presence}
                  indicatorPosition="bottom-right"
                  shape="circle"
                  size="lg"
                  // Only request an avatar that exists. The route 404s for
                  // colleagues who never uploaded one, and Avatar's fallback
                  // already renders their initials.
                  src={
                    contact.hasAvatar
                      ? `/api/profile/avatar/${encodeURIComponent(contact.id)}`
                      : undefined
                  }
                />

                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <p className="truncate font-semibold text-foreground" dir="auto">
                      {contact.name}
                    </p>
                    {presenceLoading && !presence ? (
                      <Skeleton className="h-4 w-20 rounded-lg" />
                    ) : presence ? (
                      <Badge
                        color={PRESENCE_LABEL[presence].color}
                        size="sm"
                        variant="dot"
                      >
                        {PRESENCE_LABEL[presence].label}
                      </Badge>
                    ) : null}
                  </div>
                  <p
                    className="mt-1 truncate text-sm text-secondary-foreground"
                    dir="auto"
                  >
                    {contact.jobTitle ?? "Role not set"}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-secondary-foreground">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Building2 aria-hidden="true" className="size-3.5 shrink-0" />
                      <span className="truncate" dir="auto">
                        {contact.department ?? "No department"}
                      </span>
                    </span>
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Mail aria-hidden="true" className="size-3.5 shrink-0" />
                      <span className="truncate">{contact.email}</span>
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    appearance="soft"
                    aria-label={`Message ${contact.name}`}
                    disabled={pending}
                    onClick={() => void messageContact(contact)}
                    size="sm"
                    startIcon={<MessageSquare className="size-4" />}
                    variant="secondary"
                  >
                    Message
                  </Button>
                  <Button
                    appearance="solid"
                    aria-label={`Start a video call with ${contact.name}`}
                    disabled={pending}
                    onClick={() => void startMeeting(contact)}
                    size="sm"
                    startIcon={<Video className="size-4" />}
                    variant="primary"
                  >
                    Video call
                  </Button>
                  <Button
                    appearance="ghost"
                    aria-label={`Email ${contact.name}`}
                    nativeButton={false}
                    render={<a href={`mailto:${contact.email}`} />}
                    size="icon-sm"
                    variant="secondary"
                  >
                    <Mail aria-hidden="true" className="size-4" />
                  </Button>
                  <DropdownMenu.Simple
                    trigger={
                      <Button
                        appearance="ghost"
                        aria-label={`More options for ${contact.name}`}
                        size="icon-sm"
                        variant="secondary"
                      >
                        <CircleEllipsis aria-hidden="true" className="size-5" />
                      </Button>
                    }
                  >
                    <DropdownMenu.Popup align="end" width="sm">
                      <DropdownMenu.Items>
                        <DropdownMenu.Item
                          icon={
                            favorite ? (
                              <StarOff className="size-4" />
                            ) : (
                              <Star className="size-4" />
                            )
                          }
                          onClick={() => void toggleFavorite(contact)}
                        >
                          {favorite ? "Remove from favorites" : "Add to favorites"}
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          icon={<MessageSquare className="size-4" />}
                          onClick={() => void messageContact(contact)}
                        >
                          Open chat
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          icon={<Video className="size-4" />}
                          onClick={() => void startMeeting(contact)}
                        >
                          Start a meeting
                        </DropdownMenu.Item>
                        <DropdownMenu.Separator />
                        <DropdownMenu.Item
                          icon={<Mail className="size-4" />}
                          render={<a href={`mailto:${contact.email}`} />}
                        >
                          Send an email
                        </DropdownMenu.Item>
                      </DropdownMenu.Items>
                    </DropdownMenu.Popup>
                  </DropdownMenu.Simple>
                </div>
              </div>
            </div>
          );
        })}
      </Card.Content>
    </Card>
  );

  const renderEmpty = (
    title: string,
    description: string,
    illustrationVariant: "documents" | "box",
  ) => (
    <EmptyState
      description={query ? "Try a different name, role, or department." : description}
      illustrationVariant={illustrationVariant}
      media="illustration"
      secondaryAction={
        query ? { label: "Clear search", onClick: () => setQuery("") } : undefined
      }
      title={query ? "No contacts match your search" : title}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
              Contacts
            </h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Find people across your organization, check availability, and start a
              conversation.
            </p>
          </div>
        }
        pageTitle="Contacts"
      />

      <Tabs defaultValue={ALL_TAB}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 max-w-full overflow-x-auto">
            <TabsList variant="boxed">
              <TabsTrigger value={ALL_TAB}>All</TabsTrigger>
              <TabsTrigger value={FAVORITES_TAB}>Favorites</TabsTrigger>
              {departments.map((department) => (
                <TabsTrigger
                  key={department}
                  value={`${DEPARTMENT_TAB_PREFIX}${department}`}
                >
                  {department}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <div className="relative w-full max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label="Search contacts"
              className="pl-9"
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Search by name, role, or department"
              value={query}
            />
          </div>
        </div>

        <TabsContent className="mt-4" value={ALL_TAB}>
          {filtered.length === 0
            ? renderEmpty(
                "No colleagues yet",
                "People in your organization will appear here once they join.",
                "documents",
              )
            : renderRows(filtered)}
        </TabsContent>

        <TabsContent className="mt-4" value={FAVORITES_TAB}>
          {favorites.length === 0
            ? renderEmpty(
                "No favorites yet",
                "Star a colleague to keep them close at hand.",
                "box",
              )
            : renderRows(favorites)}
        </TabsContent>

        {departments.map((department) => {
          const rows = filtered.filter(
            (contact) => contact.department?.trim() === department,
          );

          return (
            <TabsContent
              className="mt-4"
              key={department}
              value={`${DEPARTMENT_TAB_PREFIX}${department}`}
            >
              {rows.length === 0
                ? renderEmpty(
                    `No one in ${department}`,
                    `Colleagues assigned to ${department} will appear here.`,
                    "box",
                  )
                : renderRows(rows)}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
