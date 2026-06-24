import { create } from "zustand";

export interface Toast {
  id: string;
  tone: "info" | "success" | "warning" | "danger";
  message: string;
}

interface UiState {
  toasts: Toast[];
  inspect: boolean;
  toggleInspect: () => void;
  pushToast: (tone: Toast["tone"], message: string) => void;
  dismissToast: (id: string) => void;
}

let toastSeq = 0;

export const useUiStore = create<UiState>((set, get) => ({
  toasts: [],
  inspect: false,
  toggleInspect: () => set((s) => ({ inspect: !s.inspect })),
  pushToast: (tone, message) => {
    toastSeq += 1;
    const id = `t_${toastSeq}`;
    set((s) => ({ toasts: [...s.toasts, { id, tone, message }] }));
    setTimeout(() => get().dismissToast(id), 4000);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
