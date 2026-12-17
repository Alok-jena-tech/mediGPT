"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  FileText,
  HeartPulse,
  Image as ImageIcon,
  LogOut,
  Menu,
  MessageSquare,
  MessageSquarePlus,
  Mic,
  Pencil,
  Pill,
  Trash2,
  X,
} from "lucide-react";
import { MedicalAILogo } from "@/components/custom/common/MedicalAILogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConfirmation } from "@/hooks/useConfirmation";
import { cn } from "@/lib/utils";
import { useLogout, useMeQuery } from "@/querys/useAuthQueries";
import {
  useConversationsQuery,
  useDeleteConversationMutation,
  useRenameConversationMutation,
} from "@/querys/useChatQueries";
import { usePatientProfileQuery } from "@/querys/usePatientQueries";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import type { Conversation } from "@/types/chat";

const NAV_ITEMS = [
  { label: "AI Medical Chat", href: "/dashboard", icon: MessageSquarePlus, ready: true },
  {
    label: "Medical Profile & Memory",
    href: "/dashboard/profile",
    icon: HeartPulse,
    ready: true,
  },
  {
    label: "PDF Report Analyzer",
    href: "#attach-pdf",
    icon: FileText,
    ready: true,
    action: "attach-pdf" as const,
  },
  {
    label: "Image Observations",
    href: "#attach-image",
    icon: ImageIcon,
    ready: true,
    action: "attach-image" as const,
  },
  { label: "Voice Assistant", href: "/dashboard/voice", icon: Mic, ready: true },
  { label: "Medicine Lookup", href: "#", icon: Pill, ready: false },
];

export function PatientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const user = useAuthStore((s) => s.user);
  const setPendingChatFile = useUIStore((s) => s.setPendingChatFile);
  useMeQuery();
  const { data: profile } = usePatientProfileQuery();
  const { data: conversations = [] } = useConversationsQuery();
  const renameConversation = useRenameConversationMutation();
  const deleteConversation = useDeleteConversationMutation();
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

  const startRename = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditingTitle(conv.title);
  };

  const commitRename = () => {
    if (!editingId) return;
    const trimmed = editingTitle.trim();
    if (trimmed) {
      renameConversation.mutate({ id: editingId, title: trimmed });
    }
    setEditingId(null);
  };

  const handleDeleteConversation = (conv: Conversation) => {
    confirm({
      title: "Delete this conversation?",
      message: `"${conv.title}" and all its messages will be permanently removed.`,
      confirmText: "Delete",
      onConfirm: async () => {
        await deleteConversation.mutateAsync(conv.id);
        if (pathname === `/dashboard/chat/${conv.id}`) {
          router.push("/dashboard");
        }
      },
    });
  };

  const handleSidebarAttachmentChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const picked = e.target.files?.[0] ?? null;
    e.target.value = "";
    if (!picked) return;

    setPendingChatFile(picked);
    setSidebarOpen(false);
    const onChatRoute =
      pathname === "/dashboard" || pathname.startsWith("/dashboard/chat/");
    if (!onChatRoute) {
      router.push("/dashboard");
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <input
        ref={pdfInputRef}
        type="file"
        accept=".pdf,.txt,.md"
        className="hidden"
        onChange={handleSidebarAttachmentChange}
      />
      <input
        ref={imageInputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleSidebarAttachmentChange}
      />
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
          {NAV_ITEMS.map(({ label, href, icon: Icon, ready, action }) => {
            const isActive =
              ready &&
              !action &&
              (href === "/dashboard"
                ? pathname === "/dashboard" ||
                  pathname.startsWith("/dashboard/chat")
                : pathname === href);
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

            if (action === "attach-pdf" || action === "attach-image") {
              const targetInput =
                action === "attach-image" ? imageInputRef : pdfInputRef;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => targetInput.current?.click()}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200/60"
                >
                  <Icon className="h-4 w-4 text-slate-500" />
                  <span>{label}</span>
                </button>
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

          <div className="pt-4">
            <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Recent Chats
            </p>
            {conversations.length === 0 ? (
              <p className="px-2.5 py-2 text-xs text-slate-400">
                No conversations yet. Start a new chat above.
              </p>
            ) : (
              <div className="space-y-1">
                {conversations.map((conv) => {
                  const chatHref = `/dashboard/chat/${conv.id}`;
                  const isChatActive = pathname === chatHref;
                  const isEditing = editingId === conv.id;

                  if (isEditing) {
                    return (
                      <div
                        key={conv.id}
                        className="flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2 py-1"
                      >
                        <input
                          type="text"
                          value={editingTitle}
                          autoFocus
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitRename();
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          className="min-w-0 flex-1 bg-transparent text-xs text-slate-900 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={commitRename}
                          aria-label="Save title"
                          className="rounded p-1 text-emerald-600 hover:bg-emerald-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                          className="rounded p-1 text-slate-400 hover:bg-slate-100"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={conv.id}
                      className={cn(
                        "group flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs transition-colors",
                        isChatActive
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200/70 font-medium"
                          : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                      )}
                    >
                      <Link
                        href={chatHref}
                        onClick={() => setSidebarOpen(false)}
                        className="flex min-w-0 flex-1 items-center gap-2 py-0.5"
                      >
                        <MessageSquare
                          className={cn(
                            "h-3.5 w-3.5 shrink-0",
                            isChatActive ? "text-emerald-600" : "text-slate-400"
                          )}
                        />
                        <span className="truncate">{conv.title}</span>
                      </Link>
                      <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        <button
                          type="button"
                          onClick={() => startRename(conv)}
                          title="Rename chat"
                          aria-label="Rename chat"
                          className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteConversation(conv)}
                          title="Delete chat"
                          aria-label="Delete chat"
                          className="rounded p-1 text-slate-400 hover:bg-white hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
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
