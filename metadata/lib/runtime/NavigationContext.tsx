"use client";

import * as React from "react";

export type NavigateFn = (to: string) => void;

export const NavigationContext = React.createContext<NavigateFn | null>(null);

export function useRuntimeNavigate(): NavigateFn {
  const ctx = React.useContext(NavigationContext);
  return (
    ctx ??
    ((to: string) => {
      if (typeof window !== "undefined") window.location.assign(to);
    })
  );
}
