export interface ApiErrorDetail {
  field?: string;
  message: string;
  type?: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: ApiErrorDetail[] | Record<string, unknown> | null;
  request_id?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorPayload;
}

export interface HealthDependencyStatus {
  postgres: "up" | "down";
  redis: "up" | "down";
}

export interface HealthCheckResponse {
  success: boolean;
  status: "healthy" | "degraded";
  app: string;
  environment: string;
  timestamp: string;
  dependencies: HealthDependencyStatus;
}

export type ToastVariant = "default" | "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  title?: string;
  description?: string;
  variant: ToastVariant;
  duration: number;
  open: boolean;
  createdAt: number;
}
