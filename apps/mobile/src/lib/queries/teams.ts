import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, type TeamAction, type TeamsView } from "../api";
import { queryKeys } from "../query/keys";
import { useApi, useSession } from "../session";

export function useTeams() {
  const api = useApi();
  return useQuery({
    meta: { persist: false },
    queryKey: queryKeys.teams.all,
    queryFn: ({ signal }) => api.get<TeamsView>("/api/teams", { signal }),
    staleTime: 0,
  });
}

export function useTeamAction() {
  const api = useApi();
  const cache = useQueryClient();
  const { activateWorkspace, state } = useSession();
  const activeId = state.status === "signedIn" ? state.user.workspaceId : null;
  return useMutation({
    // Authorization changes are committed only after server confirmation.
    mutationFn: async (input: TeamAction) => {
      if (!activeId) throw new ApiError("invalid", "Sign in to manage teams.");
      return api.post<{ activeId: string; emailed?: boolean }>("/api/teams", { ...input, activeId });
    },
    onSuccess: async (result) => {
      if (result.activeId !== activeId) await activateWorkspace(result.activeId);
      else await cache.invalidateQueries({ queryKey: queryKeys.teams.all });
    },
  });
}
