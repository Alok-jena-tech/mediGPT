"use client";

import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { toast } from "@/hooks/use-professional-toast";
import { useAuthStore } from "@/store/authStore";

interface CustomRequestConfig extends InternalAxiosRequestConfig {
  skipToast?: boolean;
}

interface FastAPIErrorBody {
  detail?: string;
  error?: { message?: string };
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } else if (!config.headers["Content-Type"]) {
      config.headers["Content-Type"] = "application/json";
    }

    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<FastAPIErrorBody>) => {
    const config = error.config as CustomRequestConfig | undefined;
    const status = error.response?.status;
    const shouldSkipToast = Boolean(config?.skipToast);

    if (!error.response) {
      if (!shouldSkipToast) {
        toast.error(
          "Network Error",
          "Unable to reach MediGPT API. Make sure FastAPI is running on port 8000."
        );
      }
      return Promise.reject(error);
    }

    const message =
      error.response.data?.detail ||
      error.response.data?.error?.message ||
      (status && status >= 500
        ? "Server error. Please try again later."
        : "Something went wrong");

    if (status === 401 && !config?.url?.includes("/auth/login")) {
      useAuthStore.getState().clearAuth();
    }

    if (!shouldSkipToast) {
      toast.error("Request Failed", message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
