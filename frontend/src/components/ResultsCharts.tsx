import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RunHistoryEntry } from "../types/api";

interface ResultsChartsProps {
  history: RunHistoryEntry[];
}

/** Charts for response time trend and pass/fail counts. */
export function ResultsCharts({ history }: ResultsChartsProps) {
  if (history.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
        Run more requests to see charts.
      </section>
    );
  }

  const lineData = [...history]
    .reverse()
    .map((h, i) => ({
      run: `#${i + 1}`,
      ms: h.response_time_ms,
    }));

  const passCount = history.filter((h) => h.overall_pass).length;
  const failCount = history.length - passCount;
  const barData = [
    { name: "Pass", count: passCount },
    { name: "Fail", count: failCount },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-2 text-sm font-semibold text-slate-700">
          Response time (ms)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={lineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="run" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Line type="monotone" dataKey="ms" stroke="#4f46e5" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-2 text-sm font-semibold text-slate-700">
          Pass vs fail (session)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#4f46e5" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
