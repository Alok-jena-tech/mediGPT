"use client";

import React from "react";
import {
  FileText,
  Image as ImageIcon,
  LogOut,
  MessageSquare,
  Mic,
  Pill,
  UserCheck,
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
import { ProtectedRoute } from "@/lib/auth/ProtectedRoute";
import { useLogout, useMeQuery } from "@/querys/useAuthQueries";
import { useAuthStore } from "@/store/authStore";

const UPCOMING_MODULES = [
  {
    title: "AI Medical Chat",
    desc: "Streaming answers grounded in medical RAG guidelines.",
    icon: MessageSquare,
  },
  {
    title: "PDF Report Analyzer",
    desc: "Upload CBC, Lipid, LFT, and KFT lab reports for plain explanations.",
    icon: FileText,
  },
  {
    title: "Medical Image Observations",
    desc: "Upload medical images for cautious non-diagnostic observations.",
    icon: ImageIcon,
  },
  {
    title: "Voice Assistant",
    desc: "Speak naturally with multilingual STT and Edge-TTS playback.",
    icon: Mic,
  },
  {
    title: "Medicine Lookup",
    desc: "Check uses, side effects, precautions, and interactions.",
    icon: Pill,
  },
];

export default function PatientDashboardPage() {
  const user = useAuthStore((s) => s.user);
  useMeQuery();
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
    <ProtectedRoute requiredRole="patient">
      <main className="min-h-screen bg-surface px-4 py-10">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="success">Patient Workspace</Badge>
                <Badge variant="outline">Authenticated</Badge>
              </div>
              <h1 className="text-3xl font-bold text-slate-900">
                Welcome, {user?.full_name}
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
                <UserCheck className="h-5 w-5 text-emerald-600" />
                Milestone 1 Connected
              </CardTitle>
              <CardDescription>
                Your Next.js frontend and FastAPI + PostgreSQL backend are
                authenticated with JWT. Upcoming modules will unlock right here:
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {UPCOMING_MODULES.map(({ title, desc, icon: Icon }) => (
                <div
                  key={title}
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-2"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-slate-900">{title}</h3>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </ProtectedRoute>
  );
}
