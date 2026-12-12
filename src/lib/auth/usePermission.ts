"use client";

import { useAuthStore } from "@/store/authStore";

export function usePermission() {
  const user = useAuthStore((s) => s.user);
  const hasPermission = useAuthStore((s) => s.hasPermission);

  return {
    user,
    isAdmin: user?.role === "admin",
    can: (permissionCode: string) => hasPermission(permissionCode),
  };
}
