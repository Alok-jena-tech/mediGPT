"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FileText,
  Image as ImageIcon,
  Menu,
  MessageSquarePlus,
  Mic,
  Paperclip,
  Pill,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import Loader from "@/components/custom/common/Loader";
import { MedicalAILogo } from "@/components/custom/common/MedicalAILogo";
import { Button } from "@/components/ui/button";
import { useProfessionalToast } from "@/hooks/use-professional-toast";
import { useAuthStore } from "@/store/authStore";

const STARTER_PROMPTS = [
  {
    title: "Explain a Lab Report",
    prompt: "Can you explain my CBC and Lipid Profile results in simple terms?",
    icon: FileText,
    color: "text-blue-600 bg-blue-50",
  },
  {
    title: "Medicine Information",
    prompt: "What are the common uses, precautions, and side effects of Metformin?",
    icon: Pill,
    color: "text-emerald-600 bg-emerald-50",
  },
  {
    title: "Understand Symptoms",
    prompt: "What causes persistent fatigue and which doctor questions should I ask?",
    icon: Sparkles,
    color: "text-teal-600 bg-teal-50",
  },
  {
    title: "Medical Image Observations",
    prompt: "How does MediGPT safely explain observations from a medical image?",
    icon: ImageIcon,
    color: "text-indigo-600 bg-indigo-50",
  },
];

const SIDEBAR_TOOLS = [
  { label: "Medical Q&A Chat", icon: MessageSquarePlus },
  { label: "PDF Report Analyzer", icon: FileText },
  { label: "Image Observations", icon: ImageIcon },
  { label: "Voice Assistant", icon: Mic },
  { label: "Medicine Lookup", icon: Pill },
];

export default function HomePage() {
  const router = useRouter();
  const { toast } = useProfessionalToast();
  const { user, hasHydrated } = useAuthStore();
  const [promptInput, setPromptInput] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!hasHydrated) {
    return <Loader message="Initializing MediGPT Medical AI..." />;
  }

  const workspaceHref = user?.role === "admin" ? "/admin" : "/dashboard";

  const handleStartInteraction = (chosenText?: string) => {
    const text = (chosenText ?? promptInput).trim();
    if (user) {
      router.push(workspaceHref);
      return;
    }

    toast.info(
      "Sign in to continue",
      text
        ? "Create a free account or sign in to ask MediGPT."
        : "Sign in to start your medical AI session."
    );
    router.push("/login");
  };

  return (
            <div className="flex h-screen overflow-hidden bg-background text-foreground">
              {/* Mobile Sidebar Backdrop */}
              {sidebarOpen && (
                <div
                  className="fixed inset-0 z-40 bg-black/30 backdrop-blur-xs lg:hidden"
                  onClick={() => setSidebarOpen(false)}
                />
              )}

              {/* ChatGPT-Style Left Sidebar */}
              <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200 lg:static lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
                  }`}
              >
                <div className="flex items-center justify-between px-4 py-4 border-b border-sidebar-border">
                  <Link href="/" className="flex items-center gap-2.5">
                    <MedicalAILogo size="sm" />
                    <div>
                      <span className="text-base font-bold tracking-tight text-slate-900">
                        Medi<span className="text-emerald-600">GPT</span>
                      </span>
                      <p className="text-[10px] font-medium text-slate-500 leading-none">
                        Medical AI Assistant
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
                    variant="outline"
                    className="w-full justify-start gap-2 bg-white shadow-xs"
                    onClick={() => handleStartInteraction()}
                  >
                    <MessageSquarePlus className="h-4 w-4 text-emerald-600" />
                    New Medical Chat
                  </Button>
                </div>

                <div className="flex-1 overflow-y-auto px-3 py-2 sidebar-scrollbar">
                  <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Capabilities
                  </p>
                  <div className="space-y-1">
                    {SIDEBAR_TOOLS.map(({ label, icon: Icon }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => handleStartInteraction(label)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200/60 transition-colors text-left"
                      >
                        <Icon className="h-4 w-4 text-slate-500" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                  <div className="border-t border-sidebar-border p-3 space-y-2">
                    {user ? (
                      <Button asChild className="w-full justify-between">
                        <Link href={workspaceHref}>
                          <span className="truncate">{user.full_name}</span>
                          <ArrowRight className="h-4 w-4 shrink-0" />
                        </Link>
                      </Button>
                    ) : (
                      <>
                        <Button asChild className="w-full">
                          <Link href="/register">Sign up free</Link>
                        </Button>
                        <Button asChild variant="outline" className="w-full bg-white">
                          <Link href="/login">Log in</Link>
                        </Button>
                      </>
                    )}
                  </div>
              </aside>

              {/* Main ChatGPT-Style Canvas */}
              <div className="flex flex-1 flex-col min-w-0 bg-white">
                {/* Top Header */}
                <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-6">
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
                    {user ? (
                      <Button asChild size="sm">
                          <Link href={workspaceHref}>
                            Open {user.role === "admin" ? "Admin Console" : "Workspace"}
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                      </Button>
                    ) : (
                      <>
                          <Button asChild variant="ghost" size="sm">
                            <Link href="/login">Log in</Link>
                          </Button>
                          <Button asChild size="sm">
                            <Link href="/register">Sign up</Link>
                          </Button>
                        </>
            )}
                      </div>
                </header>

                    {/* Centered Chat Welcome Area */ }
                    <main className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center justify-center px-4 py-8">
                      <div className="w-full max-w-3xl flex flex-col items-center text-center space-y-6">
                        <MedicalAILogo size="lg" />

                        <div className="space-y-2">
                          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                            How can I help with your health today?
                          </h1>
                          <p className="mx-auto max-w-xl text-sm text-slate-500">
                            Ask health questions, analyze lab reports, check medicine details,
                            or talk by voice—grounded in trusted medical knowledge.
                          </p>
                        </div>

                        {/* Starter Prompt Cards */}
                        <div className="grid w-full gap-3 sm:grid-cols-2 text-left pt-2">
                          {STARTER_PROMPTS.map(({ title, prompt, icon: Icon, color }) => (
                            <button
                              key={title}
                              type="button"
                              onClick={() => {
                                setPromptInput(prompt);
                                handleStartInteraction(prompt);
                              }}
                              className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-emerald-300 hover:shadow-md text-left"
                            >
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${color}`}
                              >
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
                                  {title}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500 line-clamp-2">
                                  {prompt}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </main>

                    {/* Bottom ChatGPT-Style Prompt Input Bar */ }
        <footer className="px-4 pb-5 pt-2 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleStartInteraction();
              }}
              className="flex items-center gap-2 rounded-3xl border border-slate-200 bg-slate-50/80 p-2 pl-4 shadow-sm focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all"
            >
              <button
                type="button"
                onClick={() => handleStartInteraction("Upload PDF or medical image")}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-700"
                title="Attach medical PDF or image"
                aria-label="Attach medical PDF or image"
              >
                <Paperclip className="h-4 w-4" />
              </button>

              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask MediGPT about symptoms, lab reports, or medicines..."
                className="flex-1 bg-transparent border-0 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 p-1"
              />

              <button
                type="button"
                onClick={() => handleStartInteraction("Voice conversation")}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-700"
                title="Voice input"
                aria-label="Voice input"
              >
                <Mic className="h-4 w-4" />
              </button>

              <button
                type="submit"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white transition-colors hover:bg-emerald-600"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                MediGPT provides medical information, not a diagnosis. Contact
                emergency services for urgent symptoms.
              </p>
            </div>
          </footer>
        </div>
    </div >
  );
}
