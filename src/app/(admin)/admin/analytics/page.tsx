"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Clock,
  Cpu,
  DollarSign,
  Loader2,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Can } from "@/lib/auth/Can";
import { cn } from "@/lib/utils";
import { useUsageAnalyticsQuery } from "@/querys/useAdminOpsQueries";

const FEATURE_LABELS: Record<string, string> = {
  chat: "AI Medical Chat",
  chat_file: "PDF / Lab Report Chat",
  image: "Image Observations",
  voice_stt: "Voice STT (Whisper)",
  voice_llm: "Voice Medical LLM",
  voice_tts: "Voice TTS Audio",
};

function formatUsd(value: number, decimals = 4): string {
  return `$${value.toFixed(decimals)}`;
}

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState<number>(30);
  const [planPrice, setPlanPrice] = useState<number>(19);
  const { data, isLoading, isError, refetch } = useUsageAnalyticsQuery(days, planPrice);

  const marginPercent =
    data && data.estimated_monthly_revenue_usd > 0
      ? ((data.estimated_net_margin_usd / data.estimated_monthly_revenue_usd) * 100).toFixed(1)
      : "0.0";

  const maxDailyRequests =
    data?.daily_series.reduce((max, pt) => Math.max(max, pt.requests), 1) ?? 1;

  return (
    <AdminShell
      title="Revenue & AI Cost Analytics"
      subtitle="Track AI spend across Chat, PDF, Image, and Voice alongside estimated patient SaaS margin"
    >
      <Can
        permission="ai_config:manage"
        fallback={
          <Card className="border-amber-200 bg-amber-50/70">
            <CardContent className="flex items-center gap-3 py-8 text-amber-900">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">
                You need the <code className="font-mono">ai_config:manage</code>{" "}
                permission to inspect AI spend and revenue analytics.
              </p>
            </CardContent>
          </Card>
        }
      >
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Revenue & AI Cost Analytics
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Live token telemetry from <code className="font-mono text-xs">ai_usage_logs</code>{" "}
                paired with estimated patient SaaS revenue.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                <Label htmlFor="plan-price-input" className="text-xs text-slate-500">
                  Plan ($/mo):
                </Label>
                <Input
                  id="plan-price-input"
                  type="number"
                  min={0}
                  max={1000}
                  step={1}
                  value={planPrice}
                  onChange={(e) => setPlanPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="h-7 w-16 border-0 p-0 text-xs font-mono shadow-none focus-visible:ring-0"
                />
              </div>
              {([7, 30, 90] as const).map((win) => (
                <Button
                  key={win}
                  size="sm"
                  variant={days === win ? "default" : "outline"}
                  onClick={() => setDays(win)}
                >
                  {win}D
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
                disabled={isLoading}
              >
                <RefreshCw className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
                Refresh
              </Button>
            </div>
          </div>

          {isLoading ? (
            <Card>
              <CardContent className="flex items-center justify-center py-16 text-slate-500">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Aggregating AI usage telemetry...
              </CardContent>
            </Card>
          ) : isError || !data ? (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="py-8 text-sm text-red-700">
                Failed to load usage analytics. Verify backend connectivity and permissions.
              </CardContent>
            </Card>
          ) : (
            <>
              {/* KPI Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardContent className="flex items-center justify-between pt-5">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Est. Monthly Revenue
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-900">
                        {formatUsd(data.estimated_monthly_revenue_usd, 2)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {data.active_patients} active patient(s) x{" "}
                        {formatUsd(data.monthly_plan_price_usd, 2)}
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <DollarSign className="h-5 w-5" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center justify-between pt-5">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        AI Spend ({data.window_days}D)
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-900">
                        {formatUsd(data.total_ai_cost_usd, 4)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {data.total_requests} requests ·{" "}
                        {formatUsd(data.cost_per_patient_usd, 4)}/patient
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                      <Cpu className="h-5 w-5" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center justify-between pt-5">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Estimated Net Margin
                      </p>
                      <p
                        className={cn(
                          "mt-1 text-2xl font-bold",
                          data.estimated_net_margin_usd >= 0
                            ? "text-emerald-700"
                            : "text-red-700"
                        )}
                      >
                        {formatUsd(data.estimated_net_margin_usd, 2)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Margin {marginPercent}% after AI spend
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center justify-between pt-5">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Latency & Tokens
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-900">
                        {data.avg_latency_ms} ms
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {(data.total_input_tokens + data.total_output_tokens).toLocaleString()} tokens ·{" "}
                        {data.error_requests} err(s)
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                      <Clock className="h-5 w-5" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Daily Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Activity className="h-4 w-4 text-teal-600" />
                    Daily AI Request Volume & Spend
                  </CardTitle>
                  <CardDescription>
                    Day-by-day activity across the last {data.window_days} days.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {data.daily_series.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      No AI requests recorded in this window yet. Send a chat or voice query to populate metrics.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {data.daily_series.map((day) => {
                        const pct = Math.max(4, Math.round((day.requests / maxDailyRequests) * 100));
                        return (
                          <div
                            key={day.date}
                            className="grid grid-cols-[96px_1fr_140px] items-center gap-3 text-xs"
                          >
                            <span className="font-mono text-slate-600">{day.date}</span>
                            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-teal-600"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-right font-mono text-slate-700">
                              {day.requests} req · {formatUsd(day.cost_usd, 4)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Feature & Model Breakdowns */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Cost by Feature</CardTitle>
                    <CardDescription>
                      Compare Chat, PDF Reports, Vision Images, and Voice turns.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {data.by_feature.length === 0 ? (
                      <p className="py-6 text-center text-sm text-slate-500">
                        No feature data recorded yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {data.by_feature.map((item) => {
                          const share =
                            data.total_ai_cost_usd > 0
                              ? Math.round((item.cost_usd / data.total_ai_cost_usd) * 100)
                              : 0;
                          return (
                            <div
                              key={item.feature}
                              className="rounded-lg border border-slate-200 p-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-900">
                                  {FEATURE_LABELS[item.feature] ?? item.feature}
                                </span>
                                <span className="font-mono text-xs font-semibold text-slate-800">
                                  {formatUsd(item.cost_usd, 5)} ({share}%)
                                </span>
                              </div>
                              <div className="mt-2 flex flex-wrap items-center justify-between text-[11px] text-slate-500">
                                <span>
                                  {item.requests} calls ·{" "}
                                  {(item.input_tokens + item.output_tokens).toLocaleString()} tokens
                                </span>
                                <span>Avg {item.avg_latency_ms} ms</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Cost by Provider & Model</CardTitle>
                    <CardDescription>
                      Model-level breakdown to spot expensive providers before switching.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {data.by_model.length === 0 ? (
                      <p className="py-6 text-center text-sm text-slate-500">
                        No model telemetry recorded yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {data.by_model.map((item) => (
                          <div
                            key={`${item.provider}:${item.model_name}`}
                            className="rounded-lg border border-slate-200 p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <Badge variant="secondary" className="mr-2 text-[10px] uppercase">
                                  {item.provider}
                                </Badge>
                                <span className="truncate font-mono text-xs font-medium text-slate-900">
                                  {item.model_name}
                                </span>
                              </div>
                              <span className="shrink-0 font-mono text-xs font-semibold text-slate-800">
                                {formatUsd(item.cost_usd, 5)}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                              <span>
                                {item.requests} calls · in {item.input_tokens.toLocaleString()} / out{" "}
                                {item.output_tokens.toLocaleString()}
                              </span>
                              <span>Avg {item.avg_latency_ms} ms</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Recent Usage Logs */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Recent AI Usage Events</CardTitle>
                  <CardDescription>
                    Latest 25 logged completions, image checks, and voice pipeline calls.
                  </CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  {data.recent_logs.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      No logs captured yet.
                    </p>
                  ) : (
                    <table className="w-full min-w-[680px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-medium">Time</th>
                          <th className="py-2 pr-3 font-medium">Feature</th>
                          <th className="py-2 pr-3 font-medium">Model</th>
                          <th className="py-2 pr-3 font-medium">Tokens (In/Out)</th>
                          <th className="py-2 pr-3 font-medium">Latency</th>
                          <th className="py-2 pr-3 font-medium">Est. Cost</th>
                          <th className="py-2 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.recent_logs.map((row) => (
                          <tr key={row.id} className="text-slate-700">
                            <td className="py-2 pr-3 whitespace-nowrap text-slate-500">
                              {new Date(row.created_at).toLocaleString()}
                            </td>
                            <td className="py-2 pr-3 font-medium">
                              {FEATURE_LABELS[row.feature] ?? row.feature}
                            </td>
                            <td className="py-2 pr-3 font-mono text-[11px]">
                              {row.provider}:{row.model_name}
                            </td>
                            <td className="py-2 pr-3 font-mono">
                              {row.input_tokens} / {row.output_tokens}
                            </td>
                            <td className="py-2 pr-3 font-mono">{row.latency_ms} ms</td>
                            <td className="py-2 pr-3 font-mono">
                              {formatUsd(row.estimated_cost_usd, 6)}
                            </td>
                            <td className="py-2">
                              {row.status === "success" ? (
                                <Badge variant="success">success</Badge>
                              ) : (
                                <Badge className="gap-1 bg-red-50 text-red-700 border-red-200">
                                  <AlertTriangle className="h-3 w-3" />
                                  {row.status}
                                </Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </Can>
    </AdminShell>
  );
}
