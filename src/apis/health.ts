import axios from "axios";
import apiClient from "@/constants/endpoints/apiClient";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";
import type { HealthCheckResponse } from "@/types/api";

export async function fetchHealthStatus(): Promise<HealthCheckResponse> {
  try {
    const response = await apiClient.get<HealthCheckResponse>(
      ENDPOINTS.HEALTH,
      {
        // Avoid spamming error toast when checking initial system readiness
        skipToast: true,
      } as Record<string, unknown>
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError<HealthCheckResponse>(error) && error.response?.data) {
      return error.response.data;
    }
    throw error;
  }
}
