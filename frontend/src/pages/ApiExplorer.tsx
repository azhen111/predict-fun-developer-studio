import { Play } from "lucide-react";
import { useMemo, useState } from "react";
import { ApiRequestError, apiRequest, buildUrl } from "../api/client";
import type { RequestLog } from "../api/types";
import { JsonViewer } from "../components/JsonViewer";
import { PageHeader } from "../components/PageHeader";
import { formatLatency } from "../lib/format";

interface QueryParamDef {
  name: string;
  placeholder: string;
}

interface PresetDef {
  id: string;
  method: "GET";
  label: string;
  pathTemplate: string;
  pathParams: string[];
  queryParams: QueryParamDef[];
}

const PRESETS: PresetDef[] = [
  {
    id: "list-markets",
    method: "GET",
    label: "GET /markets",
    pathTemplate: "/markets",
    pathParams: [],
    queryParams: [
      { name: "limit", placeholder: "20" },
      { name: "cursor", placeholder: "" },
      { name: "status", placeholder: "OPEN | RESOLVED" },
      { name: "marketVariant", placeholder: "DEFAULT" },
      { name: "categorySlug", placeholder: "" },
      { name: "title", placeholder: "" },
    ],
  },
  {
    id: "get-market",
    method: "GET",
    label: "GET /markets/{id}",
    pathTemplate: "/markets/{id}",
    pathParams: ["id"],
    queryParams: [],
  },
  {
    id: "get-orderbook",
    method: "GET",
    label: "GET /markets/{id}/orderbook",
    pathTemplate: "/markets/{id}/orderbook",
    pathParams: ["id"],
    queryParams: [],
  },
  {
    id: "list-categories",
    method: "GET",
    label: "GET /categories",
    pathTemplate: "/categories",
    pathParams: [],
    queryParams: [
      { name: "limit", placeholder: "20" },
      { name: "cursor", placeholder: "" },
    ],
  },
  {
    id: "list-tags",
    method: "GET",
    label: "GET /tags",
    pathTemplate: "/tags",
    pathParams: [],
    queryParams: [],
  },
];

const PATH_PARAM_RE = /^[A-Za-z0-9_-]{1,64}$/;

interface ExecutionResult {
  data: unknown;
  statusCode: number;
  latencyMs: number;
  requestUrl: string;
  rateLimit: RequestLog | null;
}

export function ApiExplorer() {
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const preset = useMemo(() => PRESETS.find((p) => p.id === presetId)!, [presetId]);

  const [pathValues, setPathValues] = useState<Record<string, string>>({ id: "476" });
  const [queryValues, setQueryValues] = useState<Record<string, string>>({ limit: "20" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [error, setError] = useState<{ message: string; type: string; statusCode: number | null } | null>(null);
  const [pathError, setPathError] = useState<string | null>(null);

  const resolvedPath = useMemo(() => {
    let path = preset.pathTemplate;
    for (const key of preset.pathParams) {
      path = path.replace(`{${key}}`, encodeURIComponent(pathValues[key] || `{${key}}`));
    }
    return path;
  }, [preset, pathValues]);

  const previewUrl = useMemo(() => {
    const params: Record<string, string> = {};
    for (const q of preset.queryParams) {
      if (queryValues[q.name]) params[q.name] = queryValues[q.name];
    }
    return buildUrl(resolvedPath, params);
  }, [preset, queryValues, resolvedPath]);

  async function fetchLatestRateLimit(): Promise<RequestLog | null> {
    try {
      const res = await apiRequest<{ success: true; data: { lastRequest: RequestLog | null } }>("/status");
      return res.data.data.lastRequest;
    } catch {
      return null;
    }
  }

  async function execute() {
    setPathError(null);
    for (const key of preset.pathParams) {
      const value = pathValues[key] || "";
      if (!PATH_PARAM_RE.test(value)) {
        setPathError(`"${key}" must be a simple identifier (letters, numbers, dashes, underscores).`);
        return;
      }
    }

    setLoading(true);
    setResult(null);
    setError(null);

    const params: Record<string, string> = {};
    for (const q of preset.queryParams) {
      if (queryValues[q.name]) params[q.name] = queryValues[q.name];
    }

    try {
      const res = await apiRequest<unknown>(resolvedPath, params);
      const rateLimit = await fetchLatestRateLimit();
      setResult({ data: res.data, statusCode: res.statusCode, latencyMs: res.latencyMs, requestUrl: res.requestUrl, rateLimit });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.error.message, type: err.error.type, statusCode: err.error.statusCode });
        const rateLimit = await fetchLatestRateLimit();
        setResult({ data: null, statusCode: err.status, latencyMs: 0, requestUrl: previewUrl, rateLimit });
      } else {
        setError({ message: "Unexpected client error.", type: "client_error", statusCode: null });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="API Explorer"
        subtitle="Send validated requests to the local backend, which proxies the official Predict.fun Testnet API."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              Endpoint
            </label>
            <select
              value={presetId}
              onChange={(e) => {
                setPresetId(e.target.value);
                setResult(null);
                setError(null);
              }}
              className="mono w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            {preset.pathParams.length > 0 && (
              <div className="mt-4 space-y-3">
                {preset.pathParams.map((key) => (
                  <div key={key}>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      Path parameter: {key}
                    </label>
                    <input
                      value={pathValues[key] || ""}
                      onChange={(e) => setPathValues((prev) => ({ ...prev, [key]: e.target.value }))}
                      placeholder="e.g. 476"
                      className="mono w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                ))}
                {pathError && <p className="text-xs text-red-500">{pathError}</p>}
              </div>
            )}

            {preset.queryParams.length > 0 && (
              <div className="mt-4 space-y-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Query parameters
                </p>
                {preset.queryParams.map((q) => (
                  <div key={q.name}>
                    <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">{q.name}</label>
                    <input
                      value={queryValues[q.name] || ""}
                      onChange={(e) => setQueryValues((prev) => ({ ...prev, [q.name]: e.target.value }))}
                      placeholder={q.placeholder}
                      className="mono w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-950/60">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Local request URL preview
              </p>
              <p className="mono mt-1 break-all text-xs text-slate-600 dark:text-slate-300">{previewUrl}</p>
            </div>

            <button
              onClick={execute}
              disabled={loading}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-60"
            >
              <Play className="h-4 w-4" />
              {loading ? "Executing…" : "Execute"}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] uppercase tracking-wide text-slate-400 dark:text-slate-500">Status</p>
              <p
                className={`mt-1 text-lg font-semibold ${
                  result && result.statusCode < 400
                    ? "text-emerald-600 dark:text-emerald-400"
                    : result
                    ? "text-red-500"
                    : "text-slate-400"
                }`}
              >
                {result ? result.statusCode : DASH_PLACEHOLDER}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] uppercase tracking-wide text-slate-400 dark:text-slate-500">Latency</p>
              <p className="mt-1 text-lg font-semibold text-slate-800 dark:text-slate-100">
                {result ? formatLatency(result.latencyMs) : DASH_PLACEHOLDER}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] uppercase tracking-wide text-slate-400 dark:text-slate-500">Rate Limit</p>
              <p className="mt-1 text-lg font-semibold text-slate-800 dark:text-slate-100">
                {result?.rateLimit
                  ? `${result.rateLimit.rateLimitRemaining ?? DASH_PLACEHOLDER}/${result.rateLimit.rateLimitLimit ?? DASH_PLACEHOLDER}`
                  : DASH_PLACEHOLDER}
              </p>
            </div>
          </div>

          {error && (
            <JsonViewer
              title="Formatted error JSON"
              data={{ type: error.type, message: error.message, statusCode: error.statusCode }}
              defaultOpen
            />
          )}

          <JsonViewer title="Formatted response JSON" data={result?.data} defaultOpen={!error} />
        </div>
      </div>
    </div>
  );
}

const DASH_PLACEHOLDER = "—";
