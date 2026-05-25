interface SchemaEditorProps {
  value: string;
  onChange: (value: string) => void;
}

/** Optional JSON Schema for response validation. */
export function SchemaEditor({ value, onChange }: SchemaEditorProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700">
        Response JSON Schema (optional)
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
        placeholder='{"type": "object", "properties": {"id": {"type": "integer"}}}'
        className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-sm"
      />
    </div>
  );
}

export function parseSchema(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  return JSON.parse(trimmed) as Record<string, unknown>;
}
