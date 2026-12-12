"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Image as ImageIcon,
  Mic,
  Paperclip,
  Pill,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MedicalAILogo } from "@/components/custom/common/MedicalAILogo";
import { useProfessionalToast } from "@/hooks/use-professional-toast";
import { usePatientProfileQuery } from "@/querys/usePatientQueries";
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

export default function PatientDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data: profile } = usePatientProfileQuery();
  const { toast } = useProfessionalToast();
  const [promptInput, setPromptInput] = useState("");

  const firstName = user?.full_name?.split(" ")[0] ?? "there";

  const handlePreviewSubmit = (chosenPrompt?: string) => {
    const text = (chosenPrompt ?? promptInput).trim();
    if (!text) return;
    toast.info(
      "AI Chat Ready Next (Milestone 3)",
      "We will connect streaming Groq + LangChain replies to this composer next!"
    );
    setPromptInput("");
  };

  return (
    <>
      <main className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-3xl flex flex-col items-center text-center space-y-6">
          <MedicalAILogo size="lg" />

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Hi {firstName}, how can I help today?
            </h1>
            <p className="mx-auto max-w-xl text-sm text-slate-500">
              {profile?.memory_enabled !== false
                ? "AI Medical Memory is ON — MediGPT will keep your saved allergies and medications in mind."
                : "AI Medical Memory is OFF — answers will not use your saved profile history."}
              {" "}
              <Link
                href="/dashboard/profile"
                className="font-semibold text-emerald-600 hover:underline"
              >
                Edit medical profile
              </Link>
            </p>
          </div>

          <div className="grid w-full gap-3 sm:grid-cols-2 text-left pt-2">
            {STARTER_PROMPTS.map(({ title, prompt, icon: Icon, color }) => (
              <button
                key={title}
                type="button"
                onClick={() => handlePreviewSubmit(prompt)}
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

      <footer className="px-4 pb-5 pt-2 sm:px-6 shrink-0 bg-white">
        <div className="mx-auto max-w-3xl space-y-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handlePreviewSubmit();
            }}
            className="flex items-center gap-2 rounded-3xl border border-slate-200 bg-slate-50/80 p-2 pl-4 shadow-sm focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all"
          >
            <button
              type="button"
              onClick={() =>
                toast.info("Coming Soon", "PDF & Medical Image upload arrives in Milestones 5–6.")
              }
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
              onClick={() =>
                toast.info("Coming Soon", "Voice Assistant arrives in Milestone 8.")
              }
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
    </>
  );
}
