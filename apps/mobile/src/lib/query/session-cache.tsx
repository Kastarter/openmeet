import { QueryClientProvider } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import Constants from "expo-constants";
import { useEffect, useState, type ReactNode } from "react";
import { createDraftStore, DraftStoreContext } from "../chat/drafts";
import { useSession } from "../session";
import { createQueryClient, createQueryPersister, PERSIST_MAX_AGE_MS, shouldPersistQuery } from "./client";
import { accountStorage } from "./storage";

export function SessionCache({ children }: { children: ReactNode }) {
  const { state } = useSession();
  const user = state.status === "signedIn" ? state.user : null;
  const scope = state.status === "signedIn" ? JSON.stringify([state.serverUrl, state.user.id, state.user.workspaceId]) : null;
  return (
    <AccountCache key={scope} storageScope={user && !user.workspaceId ? scope : null}>
      {children}
    </AccountCache>
  );
}

/** Remount the query client, drafts and navigation together on identity changes. */
function AccountCache({ children, storageScope }: { children: ReactNode; storageScope: string | null }) {
  const [client] = useState(createQueryClient);
  const [storage] = useState(() => accountStorage(storageScope));
  const [drafts] = useState(() => createDraftStore(storage));
  const [persister] = useState(() => storageScope && createQueryPersister(storage));
  useEffect(() => () => client.clear(), [client]);

  const content = <DraftStoreContext.Provider value={drafts}>{children}</DraftStoreContext.Provider>;
  if (!persister) return <QueryClientProvider client={client}>{content}</QueryClientProvider>;
  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{
        buster: Constants.expoConfig?.version ?? "0",
        dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
        maxAge: PERSIST_MAX_AGE_MS,
        persister,
      }}
    >
      {content}
    </PersistQueryClientProvider>
  );
}
