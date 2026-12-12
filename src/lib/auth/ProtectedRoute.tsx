"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Loader from "@/components/custom/common/Loader";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/types/auth";

export interface ProtectedRouteProps {
  requiredRole?: UserRole;
  children: React.ReactNode;
}

export function ProtectedRoute({
  requiredRole,
  children,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { accessToken, user, hasHydrated } = useAuthStore();

  useEffect(() => {
    if (!hasHydrated) return;

    if (!accessToken || !user) {
      router.replace("/login");
      return;
    }

    if (requiredRole && user.role !== requiredRole) {
      router.replace(user.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [hasHydrated, accessToken, user, requiredRole, router]);

  if (!hasHydrated || !accessToken || !user) {
    return <Loader message="Checking your session..." />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Loader message="Redirecting..." />;
  }

  return <>{children}</>;
}
