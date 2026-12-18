"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { MedicalAILogo } from "@/components/custom/common/MedicalAILogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConfirmation } from "@/hooks/useConfirmation";
import { ProtectedRoute } from "@/lib/auth/ProtectedRoute";
import { cn } from "@/lib/utils";
import { useLogout, useMeQuery } from "@/querys/useAuthQueries";
import { useKBVersionsQuery } from "@/querys/useKbQueries";
import { useAuthStore } from "@/store/authStore";

const ADMIN_NAV = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    permission: null as string | null,
    ready: true,
  },
  {
    label: "Knowledge Base & RAG",
    href: "/admin/knowledge-base",
    icon: BookOpen,
    permission: "kb:manage",
    ready: true,
  },
  {
    label: "Users & Roles",
    href: "#",
    icon: Users,
    permission: "users:read",
    ready: false,
  },
  {
    label: "AI Cost & Revenue",
    href: "/admin/analytics",
    icon: BarChart3,
    permission: "ai_config:manage",
    ready: true,
  },
] as const;

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const hasPermission = useAuthStore((s) => s.hasPermission);
  useMeQuery();
  const { data: versions = [] } = useKBVersionsQuery();
  const logout = useLogout();
  const { confirm } = useConfirmation();

  const activeKB = useMemo(
    () => versions.find((v) => v.is_active) ?? null,
    [versions]
  );

  const handleLogoutClick = () => {
    confirm({
      title: "Sign out of Admin Console?",
      message: "You will need to sign in again to manage MediGPT.",
      confirmText: "Sign Out",
      onConfirm: () => logout(),
    });
  };

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Executive Dark Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-900 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <Link href="/admin" className="flex items-center gap-3">
              <MedicalAILogo size="sm" />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-bold tracking-tight text-white">
                    Medi<span className="text-emerald-400">GPT</span>
                  </span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 border border-emerald-500/30">
                    Admin
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-none mt-0.5">
                  Clinical Operations Console
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1.5">
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Platform Management
            </p>

            {ADMIN_NAV.map(({ label, href, icon: Icon, permission, ready }) => {
              const permitted = !permission || hasPermission(permission);
              const isActive = ready && pathname === href;

              if (!permitted) {
                return (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-slate-500 cursor-not-allowed opacity-70"
                    title={`Requires ${permission}`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </span>
                    <Lock className="h-3.5 w-3.5" />
                  </div>
                );
              }

              if (!ready) {
                return (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-slate-400 cursor-not-allowed"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                      Soon
                    </span>
                  </div>
                );
              }

              return (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      isActive ? "text-emerald-400" : "text-slate-400"
                    )}
                  />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom Admin Profile */}
          <div className="border-t border-slate-800 p-3.5 space-y-3">
            <div className="flex items-center gap-3 rounded-xl bg-slate-800/70 p-2.5 border border-slate-700/60">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300 border border-emerald-500/30">
                {user?.full_name?.charAt(0).toUpperCase() ?? "A"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.full_name}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  {user?.email}
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogoutClick}
              className="w-full justify-start gap-2 text-slate-300 hover:bg-slate-800 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-4 py-3.5 sm:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg sm:text-xl font-bold text-slate-900">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden sm:block truncate text-xs text-slate-500">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Badge
                variant={activeKB ? "success" : "outline"}
                className="hidden sm:inline-flex gap-1.5 px-2.5 py-1 text-xs"
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    activeKB ? "bg-emerald-500" : "bg-slate-400"
                  )}
                />
                {activeKB ? `Live KB: ${activeKB.version_label}` : "No Active KB"}
              </Badge>
              <Badge className="gap-1 bg-slate-100 text-slate-700 border-slate-200 text-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                RBAC
              </Badge>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-6xl space-y-6">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
