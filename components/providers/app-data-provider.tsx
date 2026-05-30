"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiClient } from "@/lib/api-client";
import { localFallbackStore } from "@/lib/local-fallback";
import { AppSettings, Card, Group, Snapshot } from "@/types/models";

interface AppDataContextValue {
  cards: Card[];
  groups: Group[];
  settings: AppSettings;
  loading: boolean;
  offlineMode: boolean;
  error: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  refresh: () => Promise<void>;
  createGroup: (payload: { name: string; description: string | null; colorToken: string; iconToken?: string }) => Promise<void>;
  updateGroup: (
    id: string,
    payload: Partial<Pick<Group, "name" | "description" | "colorToken" | "iconToken">>
  ) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;
  createCard: (payload: Omit<Card, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateCard: (id: string, payload: Partial<Omit<Card, "id" | "createdAt" | "updatedAt">>) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  checkInCard: (cardId: string) => Promise<void>;
  bulkCheckIn: (cardIds: string[]) => Promise<void>;
  updateSettings: (payload: Partial<AppSettings>) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const INITIAL_SNAPSHOT: Snapshot = {
  cards: [],
  groups: [],
  settings: {
    theme: "system",
    density: "compact",
    desktopColumns: 3,
  },
};

function normalizeSnapshot(snapshot: Snapshot): Snapshot {
  return {
    cards: snapshot.cards,
    groups: snapshot.groups,
    settings: snapshot.settings,
  };
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot>(INITIAL_SNAPSHOT);
  const [loading, setLoading] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const applySnapshot = useCallback((nextSnapshot: Snapshot) => {
    setSnapshot(normalizeSnapshot(nextSnapshot));
  }, []);

  const runWithFallback = useCallback(
    async <T,>(
      online: () => Promise<T>,
      offline: () => T | Promise<T>,
      apply?: (result: T) => void
    ): Promise<T> => {
      if (offlineMode) {
        const result = await offline();
        apply?.(result);
        return result;
      }

      try {
        const result = await online();
        apply?.(result);
        return result;
      } catch {
        setOfflineMode(true);
        setError("API unavailable. Running in offline local mode.");
        const result = await offline();
        apply?.(result);
        return result;
      }
    },
    [offlineMode]
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getSnapshot();
      setOfflineMode(false);
      applySnapshot(data);
    } catch {
      setOfflineMode(true);
      setError("API unavailable. Running in offline local mode.");
      applySnapshot(localFallbackStore.getSnapshot());
    } finally {
      setLoading(false);
    }
  }, [applySnapshot]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh().catch(() => {
      // Errors are handled inside refresh.
    });
  }, [refresh]);

  const value = useMemo<AppDataContextValue>(
    () => ({
      cards: snapshot.cards,
      groups: snapshot.groups,
      settings: snapshot.settings,
      loading,
      offlineMode,
      error,
      searchQuery,
      setSearchQuery,
      refresh,
      createGroup: async (payload) => {
        await runWithFallback(
          async () => {
            await apiClient.createGroup(payload);
            applySnapshot(await apiClient.getSnapshot());
          },
          async () => {
            localFallbackStore.createGroup(payload);
            applySnapshot(localFallbackStore.getSnapshot());
          }
        );
      },
      updateGroup: async (id, payload) => {
        await runWithFallback(
          async () => {
            await apiClient.updateGroup(id, payload);
            applySnapshot(await apiClient.getSnapshot());
          },
          async () => {
            localFallbackStore.updateGroup(id, payload as Partial<Group>);
            applySnapshot(localFallbackStore.getSnapshot());
          }
        );
      },
      deleteGroup: async (id) => {
        await runWithFallback(
          async () => {
            await apiClient.deleteGroup(id);
            applySnapshot(await apiClient.getSnapshot());
          },
          async () => {
            localFallbackStore.deleteGroup(id);
            applySnapshot(localFallbackStore.getSnapshot());
          }
        );
      },
      createCard: async (payload) => {
        await runWithFallback(
          async () => {
            await apiClient.createCard(payload);
            applySnapshot(await apiClient.getSnapshot());
          },
          async () => {
            localFallbackStore.createCard(payload);
            applySnapshot(localFallbackStore.getSnapshot());
          }
        );
      },
      updateCard: async (id, payload) => {
        await runWithFallback(
          async () => {
            await apiClient.updateCard(id, payload);
            applySnapshot(await apiClient.getSnapshot());
          },
          async () => {
            localFallbackStore.updateCard(id, payload as Partial<Card>);
            applySnapshot(localFallbackStore.getSnapshot());
          }
        );
      },
      deleteCard: async (id) => {
        await runWithFallback(
          async () => {
            await apiClient.deleteCard(id);
            applySnapshot(await apiClient.getSnapshot());
          },
          async () => {
            localFallbackStore.deleteCard(id);
            applySnapshot(localFallbackStore.getSnapshot());
          }
        );
      },
      checkInCard: async (cardId) => {
        await runWithFallback(
          async () => {
            await apiClient.checkInCard(cardId);
            applySnapshot(await apiClient.getSnapshot());
          },
          async () => {
            localFallbackStore.checkInCard(cardId);
            applySnapshot(localFallbackStore.getSnapshot());
          }
        );
      },
      bulkCheckIn: async (cardIds) => {
        await runWithFallback(
          async () => {
            await apiClient.bulkCheckIn(cardIds);
            applySnapshot(await apiClient.getSnapshot());
          },
          async () => {
            localFallbackStore.bulkCheckIn(cardIds);
            applySnapshot(localFallbackStore.getSnapshot());
          }
        );
      },
      updateSettings: async (payload) => {
        await runWithFallback(
          async () => {
            await apiClient.updateSettings(payload);
            applySnapshot(await apiClient.getSnapshot());
          },
          async () => {
            localFallbackStore.updateSettings(payload);
            applySnapshot(localFallbackStore.getSnapshot());
          }
        );
      },
      resetDemoData: async () => {
        await runWithFallback(
          async () => {
            applySnapshot(await apiClient.resetDemoData());
          },
          async () => {
            applySnapshot(localFallbackStore.resetDemoData());
          }
        );
      },
    }),
    [applySnapshot, error, loading, offlineMode, refresh, runWithFallback, searchQuery, snapshot]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }
  return context;
}
