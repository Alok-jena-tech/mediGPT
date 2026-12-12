"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  HeartPulse,
  Image as ImageIcon,
  LogOut,
  Menu,
  MessageSquarePlus,
  Mic,
  Pill,
  X,
} from "lucide-react";
import { MedicalAILogo } from "@/components/custom/common/MedicalAILogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConfirmation } from "@/hooks/useConfirmation";
import { cn } from "@/lib/utils";
import { useLogout, useMeQuery } from "@/querys/useAuthQueries";
import { usePatientProfileQuery } from "@/querys/usePatientQueries";
import { useAuthStore } from "@/store/authStore";

const NAV_ITEMS = [
  { label: "AI Medical Chat", href: "/dashboard", icon: MessageSquarePlus, ready: true },
  {
    label: "Medical Profile & Memory",
    href: "/dashboard/profile",
    icon: HeartPulse,
    ready: true,
  },
  { label: "PDF Report Analyzer", href: "#", icon: FileText, ready: false },
  { label: "Image Observations", href: "#", icon: ImageIcon, ready: false },
  { label: "Voice Assistant", href: "#", icon: Mic, ready: false },
  { label: "Medicine Lookup", href: "#", icon: Pill, ready: false },
];

export function PatientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  useMeQuery();
  const { data: profile } = usePatientProfileQuery();
  const logout = useLogout();
  const { confirm } = useConfirmation();

  const handleLogoutClick = () => {
    confirm({
      title: "Sign out of MediGPT?",
      message: "You will need to sign in again to access your workspace.",
      confirmText: "Sign Out",
      onConfirm: () => logout(),
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Persistent ChatGPT-Style Left Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-sidebar-border">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <MedicalAILogo size="sm" />
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                Medi<span className="text-emerald-600">GPT</span>
              </span>
              <p className="text-[10px] font-medium text-slate-500 leading-none">
                Patient Workspace
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/60 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-3">
          <Button
            asChild
            variant="outline"
            className="w-full justify-start gap-2 bg-white shadow-xs"
            onClick={() => setSidebarOpen(false)}
          >
            <Link href="/dashboard">
              <MessageSquarePlus className="h-4 w-4 text-emerald-600" />
              New Medical Chat
            </Link>
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2 sidebar-scrollbar space-y-1">
          <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          {NAV_ITEMS.map(({ label, href, icon: Icon, ready }) => {
            const isActive = ready && pathname === href;
            if (!ready) {
              return (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-slate-400 cursor-not-allowed"
                  title="Coming in next milestones"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </span>
                  <span className="text-[10px] font-medium rounded bg-slate-200/70 px-1.5 py-0.5 text-slate-500">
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
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                    : "text-slate-700 hover:bg-slate-200/60"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4",
                    isActive ? "text-emerald-600" : "text-slate-500"
                  )}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Profile & Sign Out Footer */}
        <div className="border-t border-sidebar-border p-3 space-y-2.5">
          <Link
            href="/dashboard/profile"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 border border-slate-200/80 hover:border-emerald-300 transition-colors"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
              {user?.full_name?.charAt(0).toUpperCase() ?? "P"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.full_name}
              </p>
              <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
            </div>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={handleLogoutClick}
            className="w-full justify-start gap-2 bg-white text-slate-700 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 bg-white">
        <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-6 shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-slate-700">
                MediGPT Medical AI
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard/profile">
              <Badge
                variant={profile?.memory_enabled ? "success" : "outline"}
                className="cursor-pointer"
              >
                AI Memory: {profile?.memory_enabled === false ? "OFF" : "ON"}
              </Badge>
            </Link>
          </div>
        </header>

        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
