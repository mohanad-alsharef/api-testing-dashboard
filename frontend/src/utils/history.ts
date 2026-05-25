import type { RunHistoryEntry } from "../types/api";

const STORAGE_KEY = "api-dashboard-runs";
const MAX_RUNS = 20;

export function loadRunHistory(): RunHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as RunHistoryEntry[];
  } catch {
    return [];
  }
}

export function saveRun(entry: Omit<RunHistoryEntry, "id">): RunHistoryEntry[] {
  const id = crypto.randomUUID();
  const full: RunHistoryEntry = { ...entry, id };
  const prev = loadRunHistory();
  const next = [full, ...prev].slice(0, MAX_RUNS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
