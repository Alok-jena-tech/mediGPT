import apiClient from "@/constants/endpoints/apiClient";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";
import type { UsageAnalyticsResponse } from "@/types/adminOps";

export async function fetchUsageAnalytics(
  days = 30,
  planPriceUsd = 19
): Promise<UsageAnalyticsResponse> {
  const res = await apiClient.get<UsageAnalyticsResponse>(
    ENDPOINTS.ADMIN.USAGE_ANALYTICS,
    { params: { days, plan_price_usd: planPriceUsd } }
  );
  return res.data;
}
