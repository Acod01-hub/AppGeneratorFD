"use client";

import { useCallback } from "react";
import { ActionConfig } from "../config/types";
import { useUiStore } from "../store/useUiStore";
import { useDataStore } from "../store/useDataStore";
import { useRuntimeNavigate } from "./NavigationContext";

export interface ActionRunContext {
  /** Current form values, available to apiCall bodies and idFrom lookups. */
  formValues?: Record<string, any>;
}

export function useActionRunner() {
  const navigate = useRuntimeNavigate();
  const pushToast = useUiStore((s) => s.pushToast);
  const refresh = useDataStore((s) => s.refresh);

  const runOne = useCallback(
    async (action: ActionConfig, ctx: ActionRunContext) => {
      switch (action.type) {
        case "navigate": {
          navigate(action.to);
          return;
        }
        case "toast": {
          pushToast(action.tone ?? "info", action.message);
          return;
        }
        case "refresh": {
          await refresh(action.dataSource);
          return;
        }
        case "apiCall": {
          const method = action.method ?? "POST";
          const idPart = action.idFrom && ctx.formValues ? `/${encodeURIComponent(ctx.formValues[action.idFrom])}` : "";
          const url = `/api/runtime/${encodeURIComponent(action.resource)}${idPart}`;
          const hasBody = method !== "GET" && method !== "DELETE";
          const res = await fetch(url, {
            method,
            headers: hasBody ? { "Content-Type": "application/json" } : undefined,
            body: hasBody ? JSON.stringify(ctx.formValues ?? {}) : undefined,
          });
          if (!res.ok) {
            const detail = await res.text().catch(() => "");
            throw new Error(`${action.resource} request failed (${res.status}) ${detail}`.trim());
          }
          return;
        }
        default:
          return;
      }
    },
    [navigate, pushToast, refresh]
  );

  /**
   * Runs a list of actions in order. Never throws: a failing step shows a
   * toast and stops the remaining chain, but it can't crash the page.
   */
  const runActions = useCallback(
    async (actions: ActionConfig[], ctx: ActionRunContext = {}) => {
      for (const action of actions) {
        try {
          await runOne(action, ctx);
        } catch (err: any) {
          pushToast("danger", err?.message ?? "Action failed.");
          return;
        }
      }
    },
    [runOne, pushToast]
  );

  return { runActions };
}
