import type { HttpMethod } from "../types/api";
import { BodyEditor } from "./BodyEditor";
import {
  HeadersEditor,
  headersToRecord,
  type HeaderRow,
} from "./HeadersEditor";

interface RequestBuilderProps {
  url: string;
  method: HttpMethod;
  headerRows: HeaderRow[];
  body: string;
  onUrlChange: (url: string) => void;
  onMethodChange: (method: HttpMethod) => void;
  onHeaderRowsChange: (rows: HeaderRow[]) => void;
  onBodyChange: (body: string) => void;
  onSend: () => void;
  loading: boolean;
}

const METHODS: HttpMethod[] = ["GET", "POST", "PUT", "DELETE"];

/** Main request configuration panel. */
export function RequestBuilder({
  url,
  method,
  headerRows,
  body,
  onUrlChange,
  onMethodChange,
  onHeaderRowsChange,
  onBodyChange,
  onSend,
  loading,
}: RequestBuilderProps) {
  const showBody = method === "POST" || method === "PUT";

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800">Request</h2>
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          value={method}
          onChange={(e) => onMethodChange(e.target.value as HttpMethod)}
          className="w-full rounded border border-slate-300 px-3 py-2 font-semibold sm:w-28"
        >
          {METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <input
          type="url"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          placeholder="https://api.example.com/endpoint"
          className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <HeadersEditor rows={headerRows} onChange={onHeaderRowsChange} />
      {showBody && (
        <BodyEditor value={body} onChange={onBodyChange} disabled={loading} />
      )}
      <button
        type="button"
        onClick={onSend}
        disabled={loading || !url.trim()}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-50 sm:w-auto"
      >
        {loading ? "Sending…" : "Send request"}
      </button>
    </section>
  );
}

export { headersToRecord };
