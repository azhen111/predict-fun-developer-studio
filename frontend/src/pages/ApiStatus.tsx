import { Activity, PlayCircle } from "lucide-react";
import { useConnectivityCheck, useStatus } from "../api/queries";
import { DataState } from "../components/DataState";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import { DASH, fallback, formatDateTime, formatLatency } from "../lib/format";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-2.5 last:border-0 dark:border-slate-800">
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      <span className="mono text-sm font-medium text-slate-800 dark:text-slate-100">{value}</span>
    </div>
  );
}

export function ApiStatus() {
  const statusQuery = useStatus();
  const connectivityCheck = useConnectivityCheck();
  const data = statusQuery.data;

  return (
    <div>
      <PageHeader
        title="API Status"
        subtitle="Diagnostics for the connection between this backend and the official Predict.fun Testnet API."
        actions={
          <button
            onClick={() => connectivityCheck.mutate()}
            disabled={connectivityCheck.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-60"
          >
            <PlayCircle className="h-4 w-4" />
            {connectivityCheck.isPending ? "Running…" : "Run connectivity test"}
          </button>
        }
      />

      <DataState
        isLoading={statusQuery.isLoading}
        isError={statusQuery.isError}
        errorMessage={statusQuery.error instanceof Error ? statusQuery.error.message : undefined}
        onRetry={() => statusQuery.refetch()}
      >
        {data && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <StatCard label="Environment" value="Testnet" icon={Activity} />
              <StatCard label="Backend" value={data.backendHealthy ? "Healthy" : "Unhealthy"} icon={Activity} />
              <StatCard label="API Key Configured" value={data.apiKeyConfigured ? "Yes" : "No"} icon={Activity} />
              <StatCard
                label="Last Status Code"
                value={fallback(data.lastRequest?.statusCode, (v) => String(v))}
                icon={Activity}
              />
            </div>

            {connectivityCheck.data && (
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                Connectivity test succeeded — fetched {connectivityCheck.data.sampleMarketCount} sample market(s).
              </div>
            )}
            {connectivityCheck.isError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                Connectivity test failed:{" "}
                {connectivityCheck.error instanceof Error ? connectivityCheck.error.message : "Unknown error"}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Connection</h2>
                <InfoRow label="Predict.fun base URL" value={data.predictApiBaseUrl} />
                <InfoRow label="API key configured" value={data.apiKeyConfigured ? "Yes" : "No"} />
                <InfoRow label="Backend health" value={data.backendHealthy ? "OK" : "Unhealthy"} />
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Latest upstream request
                </h2>
                <InfoRow label="Method" value={fallback(data.lastRequest?.method)} />
                <InfoRow label="Path" value={fallback(data.lastRequest?.path)} />
                <InfoRow label="Status code" value={fallback(data.lastRequest?.statusCode, (v) => String(v))} />
                <InfoRow label="Latency" value={formatLatency(data.lastRequest?.latencyMs)} />
                <InfoRow label="Timestamp" value={formatDateTime(data.lastRequest?.timestamp)} />
                <InfoRow
                  label="Rate limit remaining"
                  value={fallback(data.lastRequest?.rateLimitRemaining, (v) => String(v))}
                />
                <InfoRow label="Rate limit" value={fallback(data.lastRequest?.rateLimitLimit, (v) => String(v))} />
                <InfoRow label="Rate limit reset" value={fallback(data.lastRequest?.rateLimitReset, (v) => `${v}s`)} />
                <InfoRow label="Latest error" value={data.lastRequest?.error || DASH} />
              </div>
            </div>
          </>
        )}
      </DataState>
    </div>
  );
}
