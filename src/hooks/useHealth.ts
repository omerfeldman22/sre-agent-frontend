import { useState, useEffect, useCallback } from "react";
import { getHealthStatus } from "../services/healthService";
import type { HealthStatus } from "../types";

export function useHealth(pollIntervalMs = 30_000) {
  const [data, setData] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    try {
      const result = await getHealthStatus();
      setData(result);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Backend unreachable"
      );
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, pollIntervalMs);
    return () => clearInterval(interval);
  }, [fetchHealth, pollIntervalMs]);

  return { data, loading, error, refetch: fetchHealth };
}
