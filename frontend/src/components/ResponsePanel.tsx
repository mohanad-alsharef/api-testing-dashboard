import type { ExecuteResponse } from "../types/api";

interface ResponsePanelProps {
  result: ExecuteResponse | null;
  fetchError: string | null;
}

/** Displays API response, schema check, and assertion results. */
export function ResponsePanel({ result, fetchError }: ResponsePanelProps) {
  if (fetchError) {
    return (
      <section className="rounded-xl border border-red-200 bg-red-50 p-4">
        <p className="font-medium text-red-800">Error</p>
        <p className="text-sm text-red-700">{fetchError}</p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-500">
        Send a request to see the response here.
      </section>
    );
  }

  const pass = result.overall_pass;
  const badgeClass = pass
    ? "bg-emerald-100 text-emerald-800"
    : "bg-red-100 text-red-800";

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-slate-800">Response</h2>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${badgeClass}`}>
          {pass ? "PASS" : "FAIL"}
        </span>
        {result.status_code != null && (
          <span className="rounded bg-slate-100 px-2 py-1 font-mono text-sm">
            Status {result.status_code}
          </span>
        )}
        {result.response_time_ms != null && (
          <span className="rounded bg-indigo-50 px-2 py-1 font-mono text-sm text-indigo-800">
            {result.response_time_ms} ms
          </span>
        )}
      </div>

      {result.error && (
        <p className="text-sm text-amber-800 bg-amber-50 rounded p-2">{result.error}</p>
      )}

      {result.schema_valid != null && (
        <div
          className={
            result.schema_valid
              ? "text-sm text-emerald-700"
              : "text-sm text-red-700"
          }
        >
          Schema: {result.schema_valid ? "Valid" : "Invalid"}
          {result.schema_errors.length > 0 && (
            <ul className="mt-1 list-disc pl-5">
              {result.schema_errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {result.assertion_results.length > 0 && (
        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-700">Assertions</p>
          <ul className="space-y-1">
            {result.assertion_results.map((ar, i) => (
              <li
                key={i}
                className={`rounded px-2 py-1 text-sm ${
                  ar.passed ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
                }`}
              >
                {ar.passed ? "✓" : "✗"} {ar.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <pre className="max-h-96 overflow-auto rounded bg-slate-900 p-4 text-xs text-slate-100">
        {JSON.stringify(result.body, null, 2)}
      </pre>
    </section>
  );
}
