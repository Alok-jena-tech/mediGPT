"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchUsageAnalytics } from "@/apis/adminOps";
import { useAuthStore } from "@/store/authStore";

export const ADMIN_ANALYTICS_KEY = (days: number, planPriceUsd: number) =>
  ["admin-usage-analytics", days, planPriceUsd] as const;

export function useUsageAnalyticsQuery(days = 30, planPriceUsd = 19) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ADMIN_ANALYTICS_KEY(days, planPriceUsd),
    queryFn: () => fetchUsageAnalytics(days, planPriceUsd),
    enabled: Boolean(accessToken),
  });
}
