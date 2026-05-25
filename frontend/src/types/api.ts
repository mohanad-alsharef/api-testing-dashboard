export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

export type AssertionType =
  | "status_equals"
  | "status_in"
  | "response_time_lt"
  | "body_contains"
  | "json_path_equals";

export interface AssertionRule {
  type: AssertionType;
  value: number | number[] | string | { path: string; expected: unknown };
}

export interface ExecuteRequest {
  url: string;
  method: HttpMethod;
  headers: Record<string, string>;
  body: string | null;
  json_schema?: Record<string, unknown> | null;
  assertions?: AssertionRule[];
}

export interface AssertionResult {
  rule: AssertionRule;
  passed: boolean;
  message: string;
}

export interface ExecuteResponse {
  status_code: number | null;
  response_time_ms: number | null;
  headers: Record<string, string>;
  body: unknown;
  schema_valid: boolean | null;
  schema_errors: string[];
  assertion_results: AssertionResult[];
  overall_pass: boolean;
  error: string | null;
}

export interface RunHistoryEntry {
  id: string;
  timestamp: number;
  response_time_ms: number;
  overall_pass: boolean;
  status_code: number | null;
}
