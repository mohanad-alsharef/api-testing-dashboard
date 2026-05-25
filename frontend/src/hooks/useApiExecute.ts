import { useCallback, useState } from "react";
import type { ExecuteRequest, ExecuteResponse } from "../types/api";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";

/**
 * Hook to call POST /api/execute and track loading/error state.
 */
export function useApiExecute() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExecuteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (payload: ExecuteRequest) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const url = API_BASE ? `${API_BASE}/api/execute` : "/api/execute";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const detail = await res.json().catch(() => ({}));
        const msg =
          typeof detail.detail === "string"
            ? detail.detail
            : `Request failed (${res.status})`;
        setError(msg);
        return null;
      }

      const data: ExecuteResponse = await res.json();
      setResult(data);
      return data;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Network error";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { execute, loading, result, error };
}
