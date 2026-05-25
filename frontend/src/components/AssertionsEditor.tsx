import type { AssertionRule, AssertionType } from "../types/api";

interface AssertionsEditorProps {
  rules: AssertionRule[];
  onChange: (rules: AssertionRule[]) => void;
}

const TYPES: { value: AssertionType; label: string }[] = [
  { value: "status_equals", label: "Status equals" },
  { value: "status_in", label: "Status in list" },
  { value: "response_time_lt", label: "Response time < (ms)" },
  { value: "body_contains", label: "Body contains text" },
  { value: "json_path_equals", label: "JSON path equals" },
];

function defaultValue(type: AssertionType): AssertionRule["value"] {
  switch (type) {
    case "status_equals":
      return 200;
    case "status_in":
      return [200, 201];
    case "response_time_lt":
      return 500;
    case "body_contains":
      return "success";
    case "json_path_equals":
      return { path: "$.id", expected: 1 };
  }
}

/** Add/remove assertion rules with type-specific value inputs. */
export function AssertionsEditor({ rules, onChange }: AssertionsEditorProps) {
  const add = () =>
    onChange([...rules, { type: "status_equals", value: 200 }]);

  const updateType = (index: number, type: AssertionType) => {
    const next = [...rules];
    next[index] = { type, value: defaultValue(type) };
    onChange(next);
  };

  const updateValue = (index: number, raw: string) => {
    const next = [...rules];
    const t = next[index].type;
    try {
      if (t === "status_equals" || t === "response_time_lt") {
        next[index].value = Number(raw);
      } else if (t === "status_in") {
        next[index].value = JSON.parse(raw) as number[];
      } else if (t === "json_path_equals") {
        next[index].value = JSON.parse(raw) as {
          path: string;
          expected: unknown;
        };
      } else {
        next[index].value = raw;
      }
    } catch {
      next[index].value = raw as AssertionRule["value"];
    }
    onChange(next);
  };

  const valueToString = (rule: AssertionRule): string => {
    if (typeof rule.value === "object") return JSON.stringify(rule.value);
    return String(rule.value);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">
          Assertions
        </label>
        <button
          type="button"
          onClick={add}
          className="text-sm text-indigo-600 hover:text-indigo-800"
        >
          + Add rule
        </button>
      </div>
      {rules.map((rule, i) => (
        <div key={i} className="flex flex-wrap gap-2 rounded border border-slate-200 p-2">
          <select
            value={rule.type}
            onChange={(e) => updateType(i, e.target.value as AssertionType)}
            className="rounded border border-slate-300 px-2 py-1 text-sm"
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <input
            value={valueToString(rule)}
            onChange={(e) => updateValue(i, e.target.value)}
            className="min-w-[120px] flex-1 rounded border border-slate-300 px-2 py-1 font-mono text-sm"
            placeholder="Value"
          />
          <button
            type="button"
            onClick={() => onChange(rules.filter((_, j) => j !== i))}
            className="text-slate-500 hover:text-red-600"
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}
