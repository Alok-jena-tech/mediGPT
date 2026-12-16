import { create } from "zustand";
import type { ToastItem, ToastVariant } from "@/types/api";

export interface NewToastInput {
  id?: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

export interface ConfirmConfig {
  open: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  variant: "default" | "destructive";
  loading: boolean;
  onConfirm: (() => Promise<void> | void) | null;
}

interface UIStoreState {
  toasts: ToastItem[];
  addToast: (toast: NewToastInput) => string | null;
  updateToast: (id: string, data: Partial<ToastItem>) => void;
  removeToast: (id: string) => void;
  clearAllToasts: () => void;

  confirmConfig: ConfirmConfig;
  showConfirmation: (
    config: Partial<Omit<ConfirmConfig, "open" | "loading">> & {
      message: string;
      onConfirm: () => Promise<void> | void;
    }
  ) => void;
  closeConfirmation: () => void;
  setConfirmLoading: (loading: boolean) => void;

  pendingChatFile: File | null;
  setPendingChatFile: (file: File | null) => void;

  sentChatImageUrls: Record<string, string>;
  rememberSentChatImage: (key: string, url: string) => void;
}

const DEFAULT_CONFIRM: ConfirmConfig = {
  open: false,
  title: "Confirm Action",
  message: "",
  confirmText: "Yes, Confirm",
  cancelText: "Cancel",
  variant: "default",
  loading: false,
  onConfirm: null,
};

export const useUIStore = create<UIStoreState>((set, get) => ({
  toasts: [],
  addToast: (toast) => {
    const id = toast.id || Math.random().toString(36).slice(2, 11);
    const now = Date.now();
    const isDuplicate = get().toasts.some(
      (t) =>
        t.title === toast.title &&
        t.description === toast.description &&
        now - t.createdAt < 2000
    );

    if (isDuplicate) return null;

    const newToast: ToastItem = {
      id,
      title: toast.title,
      description: toast.description,
      variant: toast.variant ?? "info",
      duration: toast.duration ?? 5000,
      open: true,
      createdAt: now,
    };

    set((state) => ({
      toasts: [newToast, ...state.toasts].slice(0, 5),
    }));

    return id;
  },
  updateToast: (id, data) =>
    set((state) => ({
      toasts: state.toasts.map((t) => (t.id === id ? { ...t, ...data } : t)),
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearAllToasts: () => set({ toasts: [] }),

  confirmConfig: DEFAULT_CONFIRM,
  showConfirmation: (config) =>
    set({
      confirmConfig: {
        ...DEFAULT_CONFIRM,
        ...config,
        open: true,
        loading: false,
      },
    }),
  closeConfirmation: () =>
    set((state) => ({
      confirmConfig: { ...state.confirmConfig, open: false, loading: false },
    })),
  setConfirmLoading: (loading) =>
    set((state) => ({
      confirmConfig: { ...state.confirmConfig, loading },
    })),

  pendingChatFile: null,
  setPendingChatFile: (file) => set({ pendingChatFile: file }),

  sentChatImageUrls: {},
  rememberSentChatImage: (key, url) =>
    set((state) => ({
      sentChatImageUrls: { ...state.sentChatImageUrls, [key]: url },
    })),
}));
