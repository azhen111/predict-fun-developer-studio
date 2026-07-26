import { ArrowLeft, Clock } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMarket, useOrderbook } from "../api/queries";
import { Badge, marketStatusTone, tradingStatusTone } from "../components/Badge";
import { DataState } from "../components/DataState";
import { JsonViewer } from "../components/JsonViewer";
import { PageHeader } from "../components/PageHeader";
import { DASH, fallback, formatDateTime, formatPrice, formatSize, titleCase } from "../lib/format";
import type { MarketOutcome } from "../api/types";

const POLL_OPTIONS: { label: string; value: number | false }[] = [
  { label: "Off", value: false },
  { label: "2s", value: 2000 },
  { label: "5s", value: 5000 },
  { label: "10s", value: 10000 },
  { label: "30s", value: 30000 },
];

function OverviewField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm text-slate-800 dark:text-slate-200">{value}</p>
    </div>
  );
}

function OutcomeRow({ outcome }: { outcome: MarketOutcome }) {
  return (
    <tr className="border-b border-slate-100 last:border-0 dark:border-slate-800">
      <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200">
        {outcome.name || DASH}
      </td>
      <td className="py-2 pr-4 text-slate-500 dark:text-slate-400">
        {formatPrice(outcome.bestBid?.price ?? null)}
      </td>
      <td className="py-2 pr-4 text-slate-500 dark:text-slate-400">
        {formatPrice(outcome.bestAsk?.price ?? null)}
      </td>
      <td className="py-2 text-slate-500 dark:text-slate-400">{outcome.status ? titleCase(outcome.status) : DASH}</td>
    </tr>
  );
}

export function MarketDetail() {
  const { marketId } = useParams<{ marketId: string }>();
  const [pollMs, setPollMs] = useState<number | false>(5000);

  const marketQuery = useMarket(marketId);
  const orderbookQuery = useOrderbook(marketId, pollMs);

  const market = marketQuery.data;
  const orderbook = orderbookQuery.data;
  const bids = orderbook?.bids ?? [];
  const asks = orderbook?.asks ?? [];
  const bestBid = bids[0]?.[0] ?? null;
  const bestAsk = asks[0]?.[0] ?? null;
  const spread = bestBid !== null && bestAsk !== null ? bestAsk - bestBid : null;

  return (
    <div>
      <Link
        to="/markets"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Market Explorer
      </Link>

      <DataState
        isLoading={marketQuery.isLoading}
        isError={marketQuery.isError}
        errorMessage={marketQuery.error instanceof Error ? marketQuery.error.message : undefined}
        onRetry={() => marketQuery.refetch()}
      >
        {market && (
          <>
            <PageHeader
              title={market.title || market.question || `Market ${market.id}`}
              subtitle={market.question && market.question !== market.title ? market.question : undefined}
              actions={
                <div className="flex items-center gap-2">
                  <Badge tone={marketStatusTone(market.status)}>{titleCase(market.status)}</Badge>
                  <Badge tone={tradingStatusTone(market.tradingStatus)}>{titleCase(market.tradingStatus)}</Badge>
                </div>
              }
            />

            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Overview</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                <OverviewField label="Market ID" value={String(market.id)} />
                <OverviewField label="Category" value={fallback(market.categorySlug)} />
                <OverviewField label="Market Variant" value={fallback(market.marketVariant, titleCase)} />
                <OverviewField label="Market Type" value={fallback(market.marketType, titleCase)} />
                <OverviewField label="Start Time" value={formatDateTime(market.startsAt || market.boostStartsAt)} />
                <OverviewField label="End Time" value={formatDateTime(market.endsAt || market.boostEndsAt)} />
                <OverviewField
                  label="Decimal Precision"
                  value={fallback(market.decimalPrecision, (v) => String(v))}
                />
                <OverviewField
                  label="Fee Rate"
                  value={fallback(market.feeRateBps, (v) => `${(v / 100).toFixed(2)}%`)}
                />
              </div>
              {market.description && (
                <p className="mt-4 whitespace-pre-line border-t border-slate-100 pt-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  {market.description}
                </p>
              )}
            </section>

            <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Outcomes</h2>
              {market.outcomes && market.outcomes.length > 0 ? (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      <th className="pb-2 pr-4 font-medium">Outcome</th>
                      <th className="pb-2 pr-4 font-medium">Best Bid</th>
                      <th className="pb-2 pr-4 font-medium">Best Ask</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {market.outcomes.map((outcome, idx) => (
                      <OutcomeRow key={outcome.onChainId?.toString() ?? idx} outcome={outcome} />
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No outcome data available.</p>
              )}
            </section>

            <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Orderbook</h2>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    Near-real-time REST polling
                  </span>
                  <div className="flex overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                    {POLL_OPTIONS.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => setPollMs(opt.value)}
                        className={`px-2.5 py-1 text-xs font-medium transition ${
                          pollMs === opt.value
                            ? "bg-indigo-600 text-white"
                            : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <DataState
                isLoading={orderbookQuery.isLoading}
                isError={orderbookQuery.isError}
                errorMessage={orderbookQuery.error instanceof Error ? orderbookQuery.error.message : undefined}
                onRetry={() => orderbookQuery.refetch()}
              >
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <OverviewField label="Best Bid" value={formatPrice(bestBid)} />
                  <OverviewField label="Best Ask" value={formatPrice(bestAsk)} />
                  <OverviewField label="Spread" value={spread !== null ? spread.toFixed(4) : DASH} />
                  <OverviewField label="Bid Levels" value={String(bids.length)} />
                  <OverviewField label="Ask Levels" value={String(asks.length)} />
                </div>
                <p className="mb-3 text-xs text-slate-400 dark:text-slate-500">
                  Last refreshed{" "}
                  {orderbook && "__fetchedAt" in orderbook
                    ? formatDateTime((orderbook as { __fetchedAt: number }).__fetchedAt)
                    : DASH}
                </p>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                      Bids
                    </p>
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="text-xs text-slate-400 dark:text-slate-500">
                          <th className="pb-1 font-medium">Price</th>
                          <th className="pb-1 font-medium">Size</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bids.slice(0, 10).map((level, idx) => (
                          <tr key={idx} className="border-t border-slate-100 dark:border-slate-800">
                            <td className="py-1 text-emerald-600 dark:text-emerald-400">{formatPrice(level[0])}</td>
                            <td className="py-1 text-slate-600 dark:text-slate-300">{formatSize(level[1])}</td>
                          </tr>
                        ))}
                        {bids.length === 0 && (
                          <tr>
                            <td colSpan={2} className="py-3 text-slate-400 dark:text-slate-500">
                              No bid depth.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-red-500 dark:text-red-400">
                      Asks
                    </p>
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="text-xs text-slate-400 dark:text-slate-500">
                          <th className="pb-1 font-medium">Price</th>
                          <th className="pb-1 font-medium">Size</th>
                        </tr>
                      </thead>
                      <tbody>
                        {asks.slice(0, 10).map((level, idx) => (
                          <tr key={idx} className="border-t border-slate-100 dark:border-slate-800">
                            <td className="py-1 text-red-500 dark:text-red-400">{formatPrice(level[0])}</td>
                            <td className="py-1 text-slate-600 dark:text-slate-300">{formatSize(level[1])}</td>
                          </tr>
                        ))}
                        {asks.length === 0 && (
                          <tr>
                            <td colSpan={2} className="py-3 text-slate-400 dark:text-slate-500">
                              No ask depth.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </DataState>
            </section>

            <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <JsonViewer title="Raw JSON — Market" data={market} />
              <JsonViewer title="Raw JSON — Orderbook" data={orderbook} />
            </section>
          </>
        )}
      </DataState>
    </div>
  );
}
