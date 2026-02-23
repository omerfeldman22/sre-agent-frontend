import axios, { AxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { config } from "../config";
import { trackException } from "../telemetry/appInsights";

const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ─── Request interceptor ────────────────────────────────────────────────────

apiClient.interceptors.request.use((req: InternalAxiosRequestConfig) => {
  // Inject a correlation ID for distributed tracing
  req.headers["x-correlation-id"] = crypto.randomUUID();
  return req;
});

// ─── Response interceptor ───────────────────────────────────────────────────

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retryCount?: number;
    };

    // Retry logic with exponential backoff (max 2 retries, only for 5xx / network)
    const retryCount = originalRequest._retryCount ?? 0;
    const isRetryable =
      !error.response || (error.response.status >= 500 && error.response.status < 600);

    if (isRetryable && retryCount < 2) {
      originalRequest._retryCount = retryCount + 1;
      const delayMs = Math.pow(2, retryCount) * 500; // 500ms, 1000ms
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return apiClient(originalRequest);
    }

    // Track the exception in App Insights
    trackException(
      error instanceof Error ? error : new Error(String(error)),
      {
        url: originalRequest?.url ?? "unknown",
        method: originalRequest?.method ?? "unknown",
        statusCode: String(error.response?.status ?? "network_error"),
      }
    );

    return Promise.reject(error);
  }
);

export default apiClient;
