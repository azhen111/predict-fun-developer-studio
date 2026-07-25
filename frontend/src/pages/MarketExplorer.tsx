import { ChevronLeft, ChevronRight, RefreshCw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMarkets } from "../api/queries";
import { Badge, marketStatusTone, tradingStatusTone } from "../components/Badge";
import { DataState } from "../components/DataState";
import { PageHeader } from "../components/PageHeader";
import { DASH, formatDateTime, titleCase } from "../lib/format";

const STATUS_OPTIONS = ["ALL", "REGISTERED", "PRICE_PROPOSED", "PRICE_DISPUTED", "PAUSED", "UNPAUSED", "RESOLVED", "REMOVED"];
const VARIANT_OPTIONS = [
  "ALL",
  "DEFAULT",
  "SPORTS_MATCH",
  "CRYPTO_UP_DOWN",
  "TWEET_COUNT",
  "SPORTS_TEAM_MATCH",
  "SPORTS_NBA",
  "SPORTS_FIFA_WORLD_CUP",
  "SPORTS_EXACT_SCORE",
  "SPORTS_HALFTIME_RESULT",
  "SPORTS_PROPS",
  "SPORTS_FIFA_FRIENDLIES",
];

const PAGE_SIZE = 25;

export function MarketExplorer() {
  const [cursorStack, setCursorStack] = useState<(string | undefined)[]>([undefined]);
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [variantFilter, setVariantFilter] = useState("ALL");

  const cursor = cursorStack[pageIndex];
  const marketsQuery = useMarkets({ limit: PAGE_SIZE, cursor });

  const markets = marketsQuery.data?.data ?? [];
  const nextCursor = marketsQuery.data?.cursor ?? undefined;

  const filtered = useMemo(() => {
    return markets.filter((m) => {
      if (statusFilter !== "ALL" && m.status !== statusFilter) return false;
      if (variantFilter !== "ALL" && m.marketVariant !== variantFilter) return false;
      if (search.trim()) {
        const haystack = `${m.title ?? ""} ${m.question ?? ""}`.toLowerCase();
        if (!haystack.includes(search.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [markets, statusFilter, variantFilter, search]);

  const goNext = () => {
    if (!nextCursor) return;
    const newStack = cursorStack.slice(0, pageIndex + 1);
    newStack.push(nextCursor);
    setCursorStack(newStack);
    setPageIndex(pageIndex + 1);
  };

  const goPrev = () => {
    if (pageIndex === 0) return;
    setPageIndex(pageIndex - 1);
  };

  return (
    <div>
      <PageHeader
        title="Market Explorer"
        subtitle="Search and filter markets in the current result set fetched from Predict.fun Testnet."
        actions={
          <button
            onClick={() => marketsQuery.refetch()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${marketsQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search loaded markets by title…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-400 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s === "ALL" ? "All statuses" : titleCase(s)}
            </option>
          ))}
        </select>
        <select
          value={variantFilter}
          onChange={(e) => setVariantFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-400 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          {VARIANT_OPTIONS.map((v) => (
            <option key={v} value={v}>
              {v === "ALL" ? "All variants" : titleCase(v)}
            </option>
          ))}
        </select>
      </div>

      <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
        Showing {filtered.length} of {markets.length} markets in current result set (page {pageIndex + 1}).
        Search and filters apply to the currently loaded page.
      </p>

      <DataState
        isLoading={marketsQuery.isLoading}
        isError={marketsQuery.isError}
        errorMessage={marketsQuery.error instanceof Error ? marketsQuery.error.message : undefined}
        isEmpty={filtered.length === 0}
        emptyMessage="No markets match your filters in this result set."
        onRetry={() => marketsQuery.refetch()}
      >
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5 font-medium">ID</th>
                <th className="px-4 py-2.5 font-medium">Title</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Trading Status</th>
                <th className="px-4 py-2.5 font-medium">Variant</th>
                <th className="px-4 py-2.5 font-medium">Category</th>
                <th className="px-4 py-2.5 font-medium">Updated At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((market) => (
                <tr key={market.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{market.id}</td>
                  <td className="px-4 py-2.5">
                    <Link
                      to={`/markets/${market.id}`}
                      className="font-medium text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                    >
                      {market.title || market.question || DASH}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge tone={marketStatusTone(market.status)}>{titleCase(market.status)}</Badge>
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge tone={tradingStatusTone(market.tradingStatus)}>
                      {titleCase(market.tradingStatus)}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                    {titleCase(market.marketVariant)}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                    {market.categorySlug || DASH}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">
                    {formatDateTime((market.updatedAt as string) || market.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={goPrev}
          disabled={pageIndex === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>
        <span className="text-xs text-slate-400 dark:text-slate-500">Cursor pagination</span>
        <button
          onClick={goNext}
          disabled={!nextCursor}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
