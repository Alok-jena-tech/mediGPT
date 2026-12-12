"use client";

import React from "react";
import {
  BookOpen,
  Cpu,
  Lock,
  LogOut,
  ShieldAlert,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useConfirmation } from "@/hooks/useConfirmation";
import { Can } from "@/lib/auth/Can";
import { ProtectedRoute } from "@/lib/auth/ProtectedRoute";
import { useLogout, useMeQuery } from "@/querys/useAuthQueries";
import { useAuthStore } from "@/store/authStore";

export default function AdminDashboardPage() {
  const user = useAuthStore((s) => s.user);
  useMeQuery();
  const logout = useLogout();
  const { confirm } = useConfirmation();

  const permissionEntries = Object.entries(user?.permissions ?? {});

  const handleLogoutClick = () => {
    confirm({
      title: "Sign out of Admin Console?",
      message: "You will be returned to the login screen.",
      confirmText: "Sign Out",
      onConfirm: () => logout(),
    });
  };

  return (
    <ProtectedRoute requiredRole="admin">
      <main className="min-h-screen bg-surface px-4 py-10">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="default">Admin Console</Badge>
                <Badge variant="secondary">RBAC Protected</Badge>
              </div>
              <h1 className="text-3xl font-bold text-slate-900">
                {user?.full_name}
              </h1>
              <p className="text-sm text-slate-600">{user?.email}</p>
            </div>

            <Button variant="outline" onClick={handleLogoutClick} className="gap-2">
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>

          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Lock className="h-5 w-5 text-primary" />
                Manual Admin Permissions (from PostgreSQL)
              </CardTitle>
              <CardDescription>
                UI sections below automatically show or hide via{" "}
                <code>&lt;Can permission=&quot;...&quot; /&gt;</code> based on
                your true/false flags.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {permissionEntries.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No manual permissions assigned yet.
                </p>
              ) : (
                permissionEntries.map(([code, enabled]) => (
                  <Badge
                    key={code}
                    variant={enabled ? "success" : "outline"}
                    className="px-3 py-1"
                  >
                    {code}: {enabled ? "true" : "false"}
                  </Badge>
                ))
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <Can
              permission="users:read"
              fallback={
                <LockedCard
                  title="User Management"
                  needed="users:read"
                />
              }
            >
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Users className="h-4 w-4 text-primary" />
                    User Management
                  </CardTitle>
                  <CardDescription>
                    Permitted via <code>users:read</code>
                  </CardDescription>
                </CardHeader>
              </Card>
            </Can>

            <Can
              permission="kb:manage"
              fallback={
                <LockedCard
                  title="Medical RAG Knowledge Base"
                  needed="kb:manage"
                />
              }
            >
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="h-4 w-4 text-emerald-600" />
                    Medical RAG Knowledge Base
                  </CardTitle>
                  <CardDescription>
                    Permitted via <code>kb:manage</code>
                  </CardDescription>
                </CardHeader>
              </Card>
            </Can>

            <Can
              permission="ai_config:manage"
              fallback={
                <LockedCard
                  title="AI Model Configuration"
                  needed="ai_config:manage"
                />
              }
            >
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Cpu className="h-4 w-4 text-indigo-600" />
                    AI Model Configuration
                  </CardTitle>
                  <CardDescription>
                    Permitted via <code>ai_config:manage</code>
                  </CardDescription>
                </CardHeader>
              </Card>
            </Can>
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}

function LockedCard({ title, needed }: { title: string; needed: string }) {
  return (
    <Card className="border-dashed border-slate-300 bg-slate-50/70 opacity-75">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-slate-500">
          <ShieldAlert className="h-4 w-4" />
          {title}
        </CardTitle>
        <CardDescription>
          Requires <code>{needed}: true</code>
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
