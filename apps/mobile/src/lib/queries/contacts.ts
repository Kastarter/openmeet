import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateMeetingResponse } from "../api";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";
import { openJoin } from "./meetings";

/** One colleague from `GET /api/contacts` (the web's `OrgContact`). */
export interface OrgContact {
  id: string;
  name: string;
  email: string;
  department: string | null;
  jobTitle: string | null;
  favorite: boolean;
  hasAvatar: boolean;
}

export function useContactsQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) => api.get<{ contacts?: OrgContact[] }>("/api/contacts", { signal }).then((response) => response.contacts ?? []),
    queryKey: queryKeys.contacts.list(),
  });
}

/** Star or unstar a colleague; the list flips at once and rolls back on failure, like the web. */
export function useToggleFavorite() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ contact, favorite }: { contact: OrgContact; favorite: boolean }) =>
      api.post("/api/contacts/favorites", { contactUserId: contact.id, favorite }),
    onMutate: async ({ contact, favorite }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.contacts.list() });
      const previous = queryClient.getQueryData<OrgContact[]>(queryKeys.contacts.list());
      queryClient.setQueryData<OrgContact[]>(queryKeys.contacts.list(), (list) => list?.map((item) => (item.id === contact.id ? { ...item, favorite } : item)));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.contacts.list(), context.previous);
    },
  });
}

/** The web's "Video call": a meeting titled for the colleague with them invited, then the pre-join screen. */
export function useStartMeetingWith() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contact: OrgContact) =>
      api.post<CreateMeetingResponse>("/api/meetings", { participants: [contact.email], title: `Meeting with ${contact.name}` }).then((response) => response.meeting),
    onSuccess: (meeting) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all });
      openJoin(meeting.id, meeting.slug, meeting.title);
    },
  });
}

/** Avatar path, only for colleagues who uploaded one (the route 404s otherwise). */
export function contactAvatarPath(contact: Pick<OrgContact, "hasAvatar" | "id">) {
  return contact.hasAvatar ? `/api/profile/avatar/${encodeURIComponent(contact.id)}` : null;
}

/** Distinct departments, case-insensitive, sorted: the web's tab list. */
export function contactDepartments(contacts: OrgContact[]) {
  const seen = new Map<string, string>();
  for (const contact of contacts) {
    const department = contact.department?.trim();
    if (!department) continue;
    const key = department.toLocaleLowerCase("en");
    if (!seen.has(key)) seen.set(key, department);
  }
  return [...seen.values()].sort((left, right) => left.localeCompare(right));
}

/** Name, role, department, or email contains the query, as on the web. */
export function filterContacts(contacts: OrgContact[], query: string) {
  const normalized = query.trim().toLocaleLowerCase("en");
  if (!normalized) return contacts;
  return contacts.filter((contact) =>
    [contact.name, contact.jobTitle, contact.department, contact.email].some((field) => field?.toLocaleLowerCase("en").includes(normalized)),
  );
}

export const ALL_TAB = "all";
export const FAVORITES_TAB = "favorites";

/** Rows for a tab: all, favorites, or one department. */
export function contactsForTab(filtered: OrgContact[], tab: string) {
  if (tab === ALL_TAB) return filtered;
  if (tab === FAVORITES_TAB) return filtered.filter((contact) => contact.favorite);
  const department = tab.toLocaleLowerCase("en");
  return filtered.filter((contact) => contact.department?.trim().toLocaleLowerCase("en") === department);
}
