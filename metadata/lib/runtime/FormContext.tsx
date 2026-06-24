"use client";

import * as React from "react";

export const FormKeyContext = React.createContext<string | null>(null);

export function useFormKey(): string {
  const ctx = React.useContext(FormKeyContext);
  // A field rendered outside any form still works standalone -- it just
  // owns its own isolated slice in the form store instead of submitting.
  return ctx ?? "__standalone__";
}
