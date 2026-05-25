interface HeaderRow {
  key: string;
  value: string;
}

interface HeadersEditorProps {
  rows: HeaderRow[];
  onChange: (rows: HeaderRow[]) => void;
}

/** Dynamic key/value rows for HTTP headers. */
export function HeadersEditor({ rows, onChange }: HeadersEditorProps) {
  const update = (index: number, field: "key" | "value", val: string) => {
    const next = rows.map((r, i) =>
      i === index ? { ...r, [field]: val } : r
    );
    onChange(next);
  };

  const addRow = () => onChange([...rows, { key: "", value: "" }]);
  const removeRow = (index: number) =>
    onChange(rows.filter((_, i) => i !== index));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">Headers</label>
        <button
          type="button"
          onClick={addRow}
          className="text-sm text-indigo-600 hover:text-indigo-800"
        >
          + Add header
        </button>
      </div>
      {rows.map((row, i) => (
        <div key={i} className="flex gap-2">
          <input
            placeholder="Key"
            value={row.key}
            onChange={(e) => update(i, "key", e.target.value)}
            className="flex-1 rounded border border-slate-300 px-2 py-1.5 text-sm"
          />
          <input
            placeholder="Value"
            value={row.value}
            onChange={(e) => update(i, "value", e.target.value)}
            className="flex-1 rounded border border-slate-300 px-2 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={() => removeRow(i)}
            className="px-2 text-slate-500 hover:text-red-600"
            aria-label="Remove header"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export function headersToRecord(rows: HeaderRow[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const { key, value } of rows) {
    if (key.trim()) out[key.trim()] = value;
  }
  return out;
}

export type { HeaderRow };
