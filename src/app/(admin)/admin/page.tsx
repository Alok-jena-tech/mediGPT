"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  Layers,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AdminShell } from "@/components/custom/common/AdminShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Can } from "@/lib/auth/Can";
import { useKBVersionsQuery } from "@/querys/useKbQueries";
import { useAuthStore } from "@/store/authStore";

const PERMISSION_LABELS: Record<string, { label: string; description: string }> = {
  "users:read": {
    label: "View Users",
    description: "Inspect patient & staff accounts",
  },
  "users:manage": {
    label: "Manage Users",
    description: "Activate or deactivate accounts",
  },
  "permissions:manage": {
    label: "Manage RBAC",
    description: "Update admin feature permissions",
  },
  "kb:manage": {
    label: "Knowledge Base",
    description: "Upload PDFs, manage versions & RAG",
  },
  "ai_config:manage": {
    label: "AI Model Config",
    description: "Manage LLM & clinical prompt settings",
  },
};

export default function AdminDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data: versions = [] } = useKBVersionsQuery();

  const stats = useMemo(() => {
    const activeVersion = versions.find((v) => v.is_active) ?? null;
    const totalDocs = versions.reduce((sum, v) => sum + v.document_count, 0);
    const totalIndexed = versions.reduce((sum, v) => sum + v.indexed_count, 0);
    const perms = Object.entries(user?.permissions ?? {});
    const enabledPerms = perms.filter(([, val]) => Boolean(val)).length;

    return {
      activeVersion,
      versionCount: versions.length,
      totalDocs,
      totalIndexed,
      enabledPerms,
      totalPerms: perms.length,
    };
  }, [versions, user?.permissions]);

  const permissionEntries = Object.entries(user?.permissions ?? {});

  return (
    <AdminShell
      title="Operations Overview"
      subtitle="Monitor Knowledge Base snapshots, RAG indexing health, and admin access controls."
    >
      {/* Top Hero Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Welcome back, {user?.full_name}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            MediGPT Clinical AI Control Center
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            Manage medical guideline PDFs, switch active Knowledge Base snapshots with
            zero downtime, and verify Pinecone RAG retrieval citations.
          </p>
        </div>

        <Can permission="kb:manage">
          <Button
            asChild
            className="shrink-0 gap-2 bg-emerald-600 hover:bg-emerald-700"
          >
            <Link href="/admin/knowledge-base">
              <BookOpen className="h-4 w-4" />
              Manage Knowledge Base
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </Can>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active KB Version
            </CardTitle>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <Database className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-slate-900 truncate">
              {stats.activeVersion?.version_label ?? "Not Activated"}
            </p>
            <p className="mt-1 text-xs text-slate-500 truncate">
              {stats.activeVersion
                ? `Namespace: ${stats.activeVersion.pinecone_namespace}`
                : "Activate a draft version to enable RAG"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              KB Snapshots
            </CardTitle>
            <div className="rounded-lg bg-teal-50 p-2 text-teal-600">
              <Layers className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              {stats.versionCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Isolated Pinecone namespaces
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Indexed Guidelines
            </CardTitle>
            <div className="rounded-lg bg-sky-50 p-2 text-sky-600">
              <FileText className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              {stats.totalIndexed}
              <span className="text-sm font-normal text-slate-400">
                {" "}
                / {stats.totalDocs}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              PDF &amp; text files searchable in RAG
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Access Scope
            </CardTitle>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              {stats.enabledPerms}
              <span className="text-sm font-normal text-slate-400">
                {" "}
                / {stats.totalPerms}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Active admin capabilities
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Modules Row */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Can
          permission="kb:manage"
          fallback={
            <LockedModuleCard
              title="Medical RAG Knowledge Base"
              description="Upload clinical guidelines and manage Pinecone versions."
              needed="kb:manage"
            />
          }
        >
          <Card className="flex flex-col justify-between border-slate-200/80 bg-white shadow-xs hover:border-emerald-300 transition-colors">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                  <BookOpen className="h-5 w-5" />
                </div>
                <Badge variant="success">Live</Badge>
              </div>
              <CardTitle className="mt-3 text-base">
                Medical RAG &amp; Versioning
              </CardTitle>
              <CardDescription>
                Upload clinical PDFs, monitor Hugging Face + Pinecone indexing, test
                chunk similarity, and switch active KB versions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                asChild
                variant="outline"
                className="w-full justify-between border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              >
                <Link href="/admin/knowledge-base">
                  Open Knowledge Base
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </Can>

        <Can
          permission="users:read"
          fallback={
            <LockedModuleCard
              title="Users & Clinical Staff"
              description="Inspect patient accounts and admin permissions."
              needed="users:read"
            />
          }
        >
          <Card className="flex flex-col justify-between border-slate-200/80 bg-white shadow-xs">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
                  <Users className="h-5 w-5" />
                </div>
                <Badge variant="secondary">Planned</Badge>
              </div>
              <CardTitle className="mt-3 text-base">
                Users &amp; Access Directory
              </CardTitle>
              <CardDescription>
                Review registered patients, manage active accounts, and adjust admin
                RBAC roles from a dedicated directory.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button disabled variant="outline" className="w-full">
                Coming Soon
              </Button>
            </CardContent>
          </Card>
        </Can>

        <Can
          permission="ai_config:manage"
          fallback={
            <LockedModuleCard
              title="AI Model & Guardrails"
              description="Tune Groq/OpenAI model parameters and RAG thresholds."
              needed="ai_config:manage"
            />
          }
        >
          <Card className="flex flex-col justify-between border-slate-200/80 bg-white shadow-xs hover:border-indigo-300 transition-colors">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  <Cpu className="h-5 w-5" />
                </div>
                <Badge variant="success">Live</Badge>
              </div>
              <CardTitle className="mt-3 text-base">
                Revenue &amp; AI Cost Analytics
              </CardTitle>
              <CardDescription>
                Track token spend, latency, and estimated monthly margin across
                Chat, PDFs, Images, and Multilingual Voice turns.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                asChild
                variant="outline"
                className="w-full justify-between border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              >
                <Link href="/admin/analytics">
                  Open Cost &amp; Revenue
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </Can>
      </div>

      {/* Role & Capability Matrix */}
      <Card className="border-slate-200/80 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Your Assigned Capabilities
          </CardTitle>
          <CardDescription>
            Permissions granted to <strong>{user?.email}</strong> in PostgreSQL.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {permissionEntries.length === 0 ? (
            <p className="text-sm text-slate-500">
              No permissions assigned to this admin account yet.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {permissionEntries.map(([code, enabled]) => {
                const info = PERMISSION_LABELS[code] ?? {
                  label: code,
                  description: "Platform capability",
                };
                return (
                  <div
                    key={code}
                    className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3"
                  >
                    {enabled ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {info.label}
                        </p>
                        <Badge variant={enabled ? "success" : "outline"}>
                          {enabled ? "Allowed" : "Locked"}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {info.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminShell>
  );
}

function LockedModuleCard({
  title,
  description,
  needed,
}: {
  title: string;
  description: string;
  needed: string;
}) {
  return (
    <Card className="border-dashed border-slate-300 bg-slate-50/70 opacity-80">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="rounded-xl bg-slate-200/70 p-2.5 text-slate-500">
            <Lock className="h-5 w-5" />
          </div>
          <Badge variant="outline">Locked</Badge>
        </div>
        <CardTitle className="mt-3 text-base text-slate-600">{title}</CardTitle>
        <CardDescription>
          {description} Requires <code>{needed}</code>.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
