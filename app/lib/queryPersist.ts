// app/lib/queryPersist.ts
import { PersistedClient, Persister } from "@tanstack/react-query-persist-client";
import { persistQueryClient } from "@tanstack/react-query-persist-client";
import { QueryClient } from "@tanstack/react-query";
import { get, set, del } from "idb-keyval";

/**
 * Creates a Persister backed by IndexedDB via idb-keyval.
 */
function createIDBPersister(storageKey: string = "react-query-cache"): Persister {
  return {
    persistClient: async (client: PersistedClient) => {
      await set(storageKey, client);
    },
    restoreClient: async () => {
      const client = await get<PersistedClient>(storageKey);
      return client === undefined ? undefined : client;
    },
    removeClient: async () => {
      await del(storageKey);
    },
  };
}

export const initQueryPersistence = (queryClient: QueryClient) => {
  const persister = createIDBPersister("rq");

  persistQueryClient({
    queryClient,
    persister,
    maxAge: 1000 * 60 * 60 * 24, // 1 day
  });
};
