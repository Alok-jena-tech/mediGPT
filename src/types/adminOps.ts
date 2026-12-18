export interface AiUsageLogItem {
  id: string;
  user_id: string | null;
  feature: string;
  provider: string;
  model_name: string;
  input_tokens: number;
  output_tokens: number;
  estimated_cost_usd: number;
  latency_ms: number;
  status: string;
  created_at: string;
}

export interface FeatureUsageBreakdown {
  feature: string;
  requests: number;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
  avg_latency_ms: number;
}

export interface ModelUsageBreakdown {
  provider: string;
  model_name: string;
  requests: number;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
  avg_latency_ms: number;
}

export interface DailyUsagePoint {
  date: string;
  requests: number;
  cost_usd: number;
  input_tokens: number;
  output_tokens: number;
}

export interface UsageAnalyticsResponse {
  window_days: number;
  total_requests: number;
  error_requests: number;
  total_input_tokens: number;
  total_output_tokens: number;
  total_ai_cost_usd: number;
  avg_latency_ms: number;
  active_patients: number;
  monthly_plan_price_usd: number;
  estimated_monthly_revenue_usd: number;
  estimated_net_margin_usd: number;
  cost_per_patient_usd: number;
  by_feature: FeatureUsageBreakdown[];
  by_model: ModelUsageBreakdown[];
  daily_series: DailyUsagePoint[];
  recent_logs: AiUsageLogItem[];
}
