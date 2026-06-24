import { create } from "zustand";

export interface ResourceSlice {
  data: Record<string, any>[];
  loading: boolean;
  error: string | null;
  fetchedAt: number | null;
}

interface DataStoreState {
  resources: Record<string, ResourceSlice>;
  fetchResource: (resource: string, opts?: { force?: boolean }) => Promise<void>;
  refresh: (resource: string) => Promise<void>;
}

const emptySlice = (): ResourceSlice => ({ data: [], loading: false, error: null, fetchedAt: null });

const STALE_MS = 5000;

export const useDataStore = create<DataStoreState>((set, get) => ({
  resources: {},
  fetchResource: async (resource, opts) => {
    if (!resource) return;
    const existing = get().resources[resource];
    const fresh = existing?.fetchedAt && Date.now() - existing.fetchedAt < STALE_MS;
    if (fresh && !opts?.force) return;

    set((s) => ({
      resources: { ...s.resources, [resource]: { ...(existing ?? emptySlice()), loading: true, error: null } },
    }));
    try {
      const res = await fetch(`/api/runtime/${encodeURIComponent(resource)}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const json = await res.json();
      const data = Array.isArray(json?.data) ? json.data : [];
      set((s) => ({
        resources: { ...s.resources, [resource]: { data, loading: false, error: null, fetchedAt: Date.now() } },
      }));
    } catch (err: any) {
      set((s) => ({
        resources: {
          ...s.resources,
          [resource]: {
            data: existing?.data ?? [],
            loading: false,
            error: err?.message ?? "Failed to load data.",
            fetchedAt: existing?.fetchedAt ?? null,
          },
        },
      }));
    }
  },
  refresh: async (resource) => {
    await get().fetchResource(resource, { force: true });
  },
}));
