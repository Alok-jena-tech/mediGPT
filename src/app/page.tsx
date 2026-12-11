"use client";

import { Activity, Database, RefreshCw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfessionalToast } from "@/hooks/use-professional-toast";
import { useHealthQuery } from "@/querys/useHealthQuery";

export default function HomePage() {
  const { data, isLoading, isError, refetch, isFetching } = useHealthQuery();
  const { toast } = useProfessionalToast();

  return (
    <main className="min-h-screen bg-surface px-4 py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="secondary" className="mb-2">
              Milestone 0 • Foundation Ready
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Medi<span className="text-emerald-600">GPT</span> Platform
            </h1>
            <p className="text-sm text-slate-600">
              Evidence-grounded multimodal medical AI SaaS foundation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void refetch();
                toast.info("Health Check", "Refreshing backend dependency status...");
              }}
              disabled={isFetching}
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
              Refresh Status
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="h-5 w-5 text-primary" />
                Backend Connectivity
              </CardTitle>
              <CardDescription>
                Live check against FastAPI <code>/api/v1/health</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-56" />
                </div>
              ) : isError ? (
                <div className="medical-alert p-3 text-sm text-red-700">
                  Backend API is unreachable. Start FastAPI on port 8000 to verify
                  connectivity.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Overall Status</span>
                    <Badge
                      variant={
                        data?.status === "healthy" ? "success" : "warning"
                      }
                    >
                      {data?.status ?? "unknown"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Database className="h-4 w-4" /> PostgreSQL (asyncpg)
                    </span>
                    <Badge
                      variant={
                        data?.dependencies.postgres === "up"
                          ? "success"
                          : "emergency"
                      }
                    >
                      {data?.dependencies.postgres ?? "down"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Redis (Cache / ARQ)</span>
                    <Badge
                      variant={
                        data?.dependencies.redis === "up"
                          ? "success"
                          : "emergency"
                      }
                    >
                      {data?.dependencies.redis ?? "down"}
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                Clinical Safety Notice
              </CardTitle>
              <CardDescription>
                Core design principle across all MediGPT modules
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 space-y-2">
              <p>
                MediGPT is an evidence-grounded medical information and
                decision-support assistant. It does not provide definitive
                diagnoses or prescribe medications.
              </p>
              <div className="medical-alert p-3 text-xs text-slate-700">
                Emergency symptoms automatically route users to immediate
                emergency care in upcoming AI modules.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
