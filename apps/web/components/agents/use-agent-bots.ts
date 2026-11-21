"use client";

import { useEffect, useMemo, useState } from "react";
import { agentsApi, type AgentBotDto } from "@/components/agents/agents-api";

/**
 * Agent bot users in the viewer's organization, keyed by Rocket.Chat user id,
 * so chat can show an App badge and the agent avatar on their messages.
 * Reloads when the window regains focus, which picks up newly published agents.
 */
export function useAgentBots(enabled: boolean) {
  const [bots, setBots] = useState<AgentBotDto[]>([]);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const load = () =>
      agentsApi
        .list()
        .then((result) => !cancelled && setBots(result.bots))
        .catch(() => undefined);
    void load();
    window.addEventListener("focus", load);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", load);
    };
  }, [enabled]);
  return useMemo(() => {
    const byUserId = new Map(bots.map((bot) => [bot.rcUserId, bot]));
    const byUsername = new Map(bots.map((bot) => [bot.username.toLocaleLowerCase("en"), bot]));
    return { bots, byUserId, byUsername };
  }, [bots]);
}
