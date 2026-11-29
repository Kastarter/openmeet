import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Presence } from "../api";
import { queryKeys } from "../query/keys";
import { useApi, useSession } from "../session";

/** `GET /api/profile`. */
export interface Profile {
  avatarUrl: string | null;
  createdAt: string;
  department: string | null;
  email: string;
  jobTitle: string | null;
  managerName: string | null;
  name: string;
  timeZone: string | null;
}

export const PRESENCE_LABEL: Record<Presence, string> = {
  away: "Away",
  busy: "Busy",
  offline: "Appear offline",
  online: "Active",
};

export interface PresenceStatus {
  status: Presence;
  statusText: string;
}

export interface PushPreferences {
  call: boolean;
  dm: boolean;
  meeting: boolean;
  mention: boolean;
}

/** `GET/PATCH /api/profile/preferences`. */
export interface Preferences {
  emailNotificationsEnabled: boolean;
  push: PushPreferences;
  timeZone: string | null;
}

export function useProfileQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) => api.get<{ profile: Profile }>("/api/profile", { signal }).then((response) => response.profile),
    queryKey: queryKeys.me.profile(),
  });
}

export function useStatusQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) => api.get<{ data: PresenceStatus }>("/api/messaging/status", { signal }).then((response) => response.data),
    queryKey: queryKeys.me.status(),
  });
}

export function usePreferencesQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) => api.get<{ data: Preferences }>("/api/profile/preferences", { signal }).then((response) => response.data),
    queryKey: queryKeys.me.preferences(),
  });
}

/** Optimistic presence change; the room list's `self` follows on its next poll. */
export function useSetStatus() {
  const api = useApi();
  const queryClient = useQueryClient();
  const key = queryKeys.me.status();
  return useMutation({
    mutationFn: (next: PresenceStatus) => api.patch<{ data: PresenceStatus }>("/api/messaging/status", next).then((response) => response.data),
    onMutate: async (next) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<PresenceStatus>(key);
      queryClient.setQueryData(key, next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(key, saved);
      void queryClient.invalidateQueries({ queryKey: queryKeys.rooms.list() });
    },
  });
}

export type PreferencesPatch = Partial<Pick<Preferences, "emailNotificationsEnabled" | "timeZone">> & { push?: Partial<PushPreferences> };

/** Optimistic preferences change (switches flip at once, roll back on error). */
export function useUpdatePreferences() {
  const api = useApi();
  const queryClient = useQueryClient();
  const key = queryKeys.me.preferences();
  return useMutation({
    mutationFn: (patch: PreferencesPatch) => api.patch<{ data: Preferences }>("/api/profile/preferences", patch).then((response) => response.data),
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Preferences>(key);
      if (previous) {
        queryClient.setQueryData<Preferences>(key, {
          ...previous,
          ...("emailNotificationsEnabled" in patch ? { emailNotificationsEnabled: Boolean(patch.emailNotificationsEnabled) } : {}),
          ...(patch.timeZone ? { timeZone: patch.timeZone } : {}),
          push: { ...previous.push, ...patch.push },
        });
      }
      return { previous };
    },
    onError: (_error, _patch, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(key, saved);
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.profile() });
    },
  });
}

export interface AvatarUpload {
  mimeType: string;
  name: string;
  uri: string;
}

/**
 * Saves the display name and, optionally, a new photo or its removal
 * (`PATCH /api/profile`, multipart like the web). The signed-in user stored
 * on the device follows, so the header avatar and name update everywhere.
 */
export function useSaveProfile() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { updateUser } = useSession();
  return useMutation({
    mutationFn: async ({ avatar, name, removeAvatar }: { avatar?: AvatarUpload | null; name: string; removeAvatar?: boolean }) => {
      const form = new FormData();
      form.append("name", name);
      if (removeAvatar) form.append("removeAvatar", "true");
      // React Native's FormData takes a file as { uri, name, type }.
      if (avatar) form.append("avatar", { name: avatar.name, type: avatar.mimeType, uri: avatar.uri } as unknown as Blob);
      return api
        .patch<{ user: { id: string; image: string | null; name: string } }>("/api/profile", form, { timeoutMs: 60_000 })
        .then((response) => response.user);
    },
    onSuccess: async (saved) => {
      await updateUser({ image: saved.image, name: saved.name });
      await queryClient.invalidateQueries({ queryKey: queryKeys.me.all });
    },
  });
}
