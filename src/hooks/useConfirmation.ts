"use client";

import { useUIStore } from "@/store/uiStore";

export function useConfirmation() {
  const showConfirmation = useUIStore((s) => s.showConfirmation);
  return { confirm: showConfirmation };
}
