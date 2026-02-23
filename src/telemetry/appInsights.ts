import { ApplicationInsights } from "@microsoft/applicationinsights-web";
import { config } from "../config";

let appInsights: ApplicationInsights | null = null;

export function initTelemetry(): void {
  if (!config.appInsightsConnectionString) {
    console.warn(
      "[Telemetry] No Application Insights connection string configured — telemetry disabled."
    );
    return;
  }

  appInsights = new ApplicationInsights({
    config: {
      connectionString: config.appInsightsConnectionString,
      enableAutoRouteTracking: true,
      enableCorsCorrelation: true,
      enableRequestHeaderTracking: true,
      enableResponseHeaderTracking: true,
      disableFetchTracking: false,
      enableAjaxPerfTracking: true,
    },
  });

  appInsights.loadAppInsights();
  appInsights.addTelemetryInitializer((item) => {
    if (item.tags) {
      item.tags["ai.cloud.role"] = "sre-agent-frontend";
      item.tags["ai.application.ver"] = config.appVersion;
    }
  });

  console.info("[Telemetry] Application Insights initialized.");
}

export function trackEvent(
  name: string,
  properties?: Record<string, string>
): void {
  appInsights?.trackEvent({ name }, properties);
}

export function trackException(error: Error, properties?: Record<string, string>): void {
  appInsights?.trackException(
    { exception: error },
    properties
  );
}

export function trackPageView(name: string, uri?: string): void {
  appInsights?.trackPageView({ name, uri });
}

export { appInsights };
