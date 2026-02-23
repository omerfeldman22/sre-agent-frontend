import apiClient from "./apiClient";
import type { HealthStatus } from "../types";

export async function getHealthStatus(): Promise<HealthStatus> {
  const { data } = await apiClient.get<HealthStatus>("/health");
  return data;
}
