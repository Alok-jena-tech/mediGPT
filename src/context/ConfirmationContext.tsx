"use client";

import React, { createContext, useContext } from "react";
import ConfirmationDialog from "@/components/custom/common/ConfirmationDialog";
import { useUIStore } from "@/store/uiStore";

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  onConfirm: () => Promise<void> | void;
}

interface ConfirmationContextValue {
  confirm: (options: ConfirmOptions) => void;
}

const ConfirmationContext = createContext<ConfirmationContextValue | null>(null);

export function ConfirmationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    confirmConfig,
    showConfirmation,
    closeConfirmation,
    setConfirmLoading,
  } = useUIStore();

  const confirm = (options: ConfirmOptions) => {
    showConfirmation(options);
  };

  const handleConfirm = async () => {
    if (!confirmConfig.onConfirm) return;
    try {
      setConfirmLoading(true);
      await confirmConfig.onConfirm();
      closeConfirmation();
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <ConfirmationContext.Provider value={{ confirm }}>
      {children}
      <ConfirmationDialog
        open={confirmConfig.open}
        onClose={closeConfirmation}
        onConfirm={handleConfirm}
        isLoading={confirmConfig.loading}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.confirmText}
        cancelText={confirmConfig.cancelText}
        variant={confirmConfig.variant}
      />
    </ConfirmationContext.Provider>
  );
}

export function useConfirmation(): ConfirmationContextValue {
  const ctx = useContext(ConfirmationContext);
  if (!ctx) {
    throw new Error("useConfirmation must be used inside ConfirmationProvider");
  }
  return ctx;
}
