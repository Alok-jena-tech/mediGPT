"use client";

import React from "react";
import { PatientShell } from "@/components/custom/common/PatientShell";
import { ProtectedRoute } from "@/lib/auth/ProtectedRoute";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute requiredRole="patient">
      <PatientShell>{children}</PatientShell>
    </ProtectedRoute>
  );
}
