interface BodyEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

/** JSON request body editor with format helper. */
export function BodyEditor({ value, onChange, disabled }: BodyEditorProps) {
  const formatJson = () => {
    try {
      const parsed = JSON.parse(value);
      onChange(JSON.stringify(parsed, null, 2));
    } catch {
      /* keep as-is if invalid */
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">
          Request body (JSON)
        </label>
        <button
          type="button"
          onClick={formatJson}
          disabled={disabled}
          className="text-sm text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
        >
          Format JSON
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={8}
        placeholder='{"key": "value"}'
        className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-sm disabled:bg-slate-50"
      />
    </div>
  );
}
