"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle, Info, XCircle } from "lucide-react";
import { useUIStore, type NewToastInput } from "@/store/uiStore";

const DEFAULT_DURATION = 5000;

export function useProfessionalToast() {
  const { toasts, addToast, removeToast, updateToast } = useUIStore();

  const baseToast = React.useCallback(
    ({
      title,
      description,
      variant = "info",
      duration = DEFAULT_DURATION,
    }: NewToastInput) => {
      const id = addToast({ title, description, variant, duration });
      return {
        id,
        dismiss: () => id && removeToast(id),
        update: (data: Partial<NewToastInput>) => id && updateToast(id, data),
      };
    },
    [addToast, removeToast, updateToast]
  );

  const toastApi = React.useMemo(
    () =>
      Object.assign((props: NewToastInput) => baseToast(props), {
        success: (title: string, description?: string, duration?: number) =>
          baseToast({ title, description, variant: "success", duration }),
        error: (title: string, description?: string, duration?: number) =>
          baseToast({ title, description, variant: "error", duration }),
        warning: (title: string, description?: string, duration?: number) =>
          baseToast({ title, description, variant: "warning", duration }),
        info: (title: string, description?: string, duration?: number) =>
          baseToast({ title, description, variant: "info", duration }),
      }),
    [baseToast]
  );

  return { toasts, toast: toastApi, dismiss: removeToast };
}

export function toast(props: NewToastInput): string | null {
  return useUIStore.getState().addToast(props);
}

toast.success = (title: string, description?: string, duration = DEFAULT_DURATION) =>
  useUIStore
    .getState()
    .addToast({ title, description, variant: "success", duration });

toast.error = (title: string, description?: string, duration = DEFAULT_DURATION) =>
  useUIStore
    .getState()
    .addToast({ title, description, variant: "error", duration });

toast.warning = (title: string, description?: string, duration = DEFAULT_DURATION) =>
  useUIStore
    .getState()
    .addToast({ title, description, variant: "warning", duration });

toast.info = (title: string, description?: string, duration = DEFAULT_DURATION) =>
  useUIStore
    .getState()
    .addToast({ title, description, variant: "info", duration });

export const toastIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
} as const;
