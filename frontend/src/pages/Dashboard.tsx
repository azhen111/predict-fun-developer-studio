import { CheckCircle2, Clock, Gauge, ListChecks, ListTree, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useMarkets, useStatus } from "../api/queries";
import { Badge, marketStatusTone, tradingStatusTone } from "../components/Badge";
import { DataState } from "../components/DataState";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import { DASH, formatDateTime, formatLatency, titleCase } from "../lib/format";

export function Dashboard() {
  const marketsQuery = useMarkets({ limit: 50 });
  const statusQuery = useStatus();

  const markets = marketsQuery.data?.data ?? [];
  const openCount = markets.filter((m) => m.tradingStatus === "OPEN").length;
  const resolvedCount = markets.filter((m) => m.status === "RESOLVED").length;
  const recentMarkets = markets.slice(0, 8);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="A live snapshot of the official Predict.fun Testnet API."
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          label="Connection"
          value={statusQuery.data?.lastRequest?.error ? "Degraded" : statusQuery.isError ? "Offline" : "Connected"}
          hint="Predict.fun Testnet"
          icon={statusQuery.isError ? XCircle : CheckCircle2}
        />
        <StatCard
          label="Markets in current result set"
          value={marketsQuery.isLoading ? "…" : String(markets.length)}
          hint="Latest page fetched"
          icon={ListTree}
        />
        <StatCard
          label="Open in result set"
          value={marketsQuery.isLoading ? "…" : String(openCount)}
          hint="Trading status = OPEN"
          icon={ListChecks}
        />
        <StatCard
          label="Resolved in result set"
          value={marketsQuery.isLoading ? "…" : String(resolvedCount)}
          hint="Status = RESOLVED"
          icon={ListChecks}
        />
        <StatCard
          label="Latest API latency"
          value={formatLatency(statusQuery.data?.lastRequest?.latencyMs)}
          hint={
            statusQuery.data?.lastRequest?.timestamp
              ? `at ${formatDateTime(statusQuery.data.lastRequest.timestamp)}`
              : "No requests yet"
          }
          icon={Gauge}
        />
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Recent markets
          </h2>
          <Link
            to="/markets"
            className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            View Market Explorer →
          </Link>
        </div>

        <DataState
          isLoading={marketsQuery.isLoading}
          isError={marketsQuery.isError}
          errorMessage={marketsQuery.error instanceof Error ? marketsQuery.error.message : undefined}
          isEmpty={recentMarkets.length === 0}
          onRetry={() => marketsQuery.refetch()}
        >
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Title</th>
                  <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Status</th>
                  <th className="px-4 py-2.5 font-medium">Trading</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentMarkets.map((market) => (
                  <tr
                    key={market.id}
                    className="cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-2.5">
                      <Link to={`/markets/${market.id}`} className="font-medium text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
                        {market.title || market.question || DASH}
                      </Link>
                    </td>
                    <td className="hidden px-4 py-2.5 sm:table-cell">
                      <Badge tone={marketStatusTone(market.status)}>{titleCase(market.status)}</Badge>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge tone={tradingStatusTone(market.tradingStatus)}>
                        {titleCase(market.tradingStatus)}
                      </Badge>
                    </td>
                    <td className="hidden px-4 py-2.5 text-slate-500 dark:text-slate-400 md:table-cell">
                      {market.categorySlug || DASH}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataState>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
        <Clock className="h-3.5 w-3.5" />
        Data source: {statusQuery.data?.predictApiBaseUrl || "https://api-testnet.predict.fun/v1"}
      </div>
    </div>
  );
}
