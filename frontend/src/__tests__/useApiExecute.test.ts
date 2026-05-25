import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { useApiExecute } from "../hooks/useApiExecute";

describe("useApiExecute", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          status_code: 200,
          response_time_ms: 42,
          headers: {},
          body: { ok: true },
          schema_valid: null,
          schema_errors: [],
          assertion_results: [],
          overall_pass: true,
          error: null,
        }),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns result on successful execute", async () => {
    const { result } = renderHook(() => useApiExecute());

    await act(async () => {
      await result.current.execute({
        url: "https://example.com",
        method: "GET",
        headers: {},
        body: null,
      });
    });

    await waitFor(() => {
      expect(result.current.result?.status_code).toBe(200);
      expect(result.current.loading).toBe(false);
    });
  });
});
