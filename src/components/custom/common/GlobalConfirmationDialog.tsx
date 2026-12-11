"use client";

import React from "react";
import ConfirmationDialog from "@/components/custom/common/ConfirmationDialog";
import { useUIStore } from "@/store/uiStore";

export function GlobalConfirmationDialog() {
  const {
    confirmConfig,
    closeConfirmation,
    setConfirmLoading,
  } = useUIStore();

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
  );
}
