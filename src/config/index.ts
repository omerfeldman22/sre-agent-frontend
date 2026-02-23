// Runtime env vars injected by docker-entrypoint.sh (production),
// falling back to Vite's compile-time env vars (development).
const runtimeEnv = (window as unknown as { __ENV?: Record<string, string> })
  .__ENV;

export const config = {
  apiBaseUrl:
    runtimeEnv?.VITE_API_BASE_URL ??
    import.meta.env.VITE_API_BASE_URL ??
    "/api",
  appInsightsConnectionString:
    runtimeEnv?.VITE_APPINSIGHTS_CONNECTION_STRING ??
    import.meta.env.VITE_APPINSIGHTS_CONNECTION_STRING ??
    "",
  environment:
    runtimeEnv?.VITE_ENVIRONMENT ??
    import.meta.env.VITE_ENVIRONMENT ??
    "development",
  appVersion:
    runtimeEnv?.VITE_APP_VERSION ??
    import.meta.env.VITE_APP_VERSION ??
    "1.0.0",
} as const;
