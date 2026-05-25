import { useCallback, useState } from "react";
import { AssertionsEditor } from "./components/AssertionsEditor";
import { RequestBuilder, headersToRecord } from "./components/RequestBuilder";
import { ResponsePanel } from "./components/ResponsePanel";
import { ResultsCharts } from "./components/ResultsCharts";
import { SchemaEditor, parseSchema } from "./components/SchemaEditor";
import type { HeaderRow } from "./components/HeadersEditor";
import { useApiExecute } from "./hooks/useApiExecute";
import type { AssertionRule, HttpMethod } from "./types/api";
import { loadRunHistory, saveRun } from "./utils/history";
import type { RunHistoryEntry } from "./types/api";

export default function App() {
  const [url, setUrl] = useState("https://jsonplaceholder.typicode.com/posts/1");
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [headerRows, setHeaderRows] = useState<HeaderRow[]>([
    { key: "Accept", value: "application/json" },
  ]);
  const [body, setBody] = useState("{}");
  const [schemaText, setSchemaText] = useState("");
  const [assertions, setAssertions] = useState<AssertionRule[]>([
    { type: "status_equals", value: 200 },
    { type: "response_time_lt", value: 5000 },
  ]);
  const [history, setHistory] = useState<RunHistoryEntry[]>(loadRunHistory);

  const { execute, loading, result, error } = useApiExecute();

  const handleSend = useCallback(async () => {
    let json_schema: Record<string, unknown> | null = null;
    try {
      if (schemaText.trim()) {
        json_schema = parseSchema(schemaText);
      }
    } catch {
      alert("Invalid JSON Schema");
      return;
    }

    const showBody = method === "POST" || method === "PUT";
    const data = await execute({
      url: url.trim(),
      method,
      headers: headersToRecord(headerRows),
      body: showBody ? body : null,
      json_schema,
      assertions,
    });

    if (data && data.response_time_ms != null) {
      const updated = saveRun({
        timestamp: Date.now(),
        response_time_ms: data.response_time_ms,
        overall_pass: data.overall_pass,
        status_code: data.status_code,
      });
      setHistory(updated);
    }
  }, [url, method, headerRows, body, schemaText, assertions, execute]);

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-4 py-4 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">
          API Testing & Automation Dashboard
        </h1>
        <p className="text-sm text-slate-600">
          Send requests, validate JSON, and run assertion rules.
        </p>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-4">
        <RequestBuilder
          url={url}
          method={method}
          headerRows={headerRows}
          body={body}
          onUrlChange={setUrl}
          onMethodChange={setMethod}
          onHeaderRowsChange={setHeaderRows}
          onBodyChange={setBody}
          onSend={handleSend}
          loading={loading}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <SchemaEditor value={schemaText} onChange={setSchemaText} />
          <AssertionsEditor rules={assertions} onChange={setAssertions} />
        </div>

        <ResponsePanel result={result} fetchError={error} />
        <ResultsCharts history={history} />
      </main>
    </div>
  );
}
