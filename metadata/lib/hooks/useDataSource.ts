"use client";

import { useEffect } from "react";
import { useDataStore } from "../store/useDataStore";

export function useDataSource(resource: string | undefined) {
  const fetchResource = useDataStore((s) => s.fetchResource);
  const refresh = useDataStore((s) => s.refresh);
  const slice = useDataStore((s) => (resource ? s.resources[resource] : undefined));

  useEffect(() => {
    if (resource) fetchResource(resource);
  }, [resource, fetchResource]);

  return {
    data: slice?.data ?? [],
    loading: !!resource && (slice?.loading ?? (slice === undefined ? true : false)),
    error: slice?.error ?? null,
    refresh: () => (resource ? refresh(resource) : Promise.resolve()),
  };
}
