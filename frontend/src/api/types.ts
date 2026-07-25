/**
 * The Predict.fun API is Beta. These types describe the fields we know
 * about today, but every field is optional and unknown fields are expected.
 * Never assume a field is present — always render a fallback.
 */

export interface ApiError {
  type: string;
  message: string;
  statusCode: number | null;
}

export interface ErrorEnvelope {
  success: false;
  error: ApiError;
}

export interface OutcomePrice {
  price: number | null;
  size: number | null;
}

export interface MarketOutcome {
  indexSet?: number | null;
  name?: string | null;
  onChainId?: string | null;
  status?: string | null;
  team?: unknown;
  variantData?: unknown;
  bestBid?: OutcomePrice | null;
  bestAsk?: OutcomePrice | null;
  [key: string]: unknown;
}

export interface Market {
  id: number | string;
  title?: string | null;
  question?: string | null;
  description?: string | null;
  categorySlug?: string | null;
  status?: string | null;
  tradingStatus?: string | null;
  marketVariant?: string | null;
  marketType?: string | null;
  decimalPrecision?: number | null;
  feeRateBps?: number | null;
  createdAt?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  updatedAt?: string | null;
  boostStartsAt?: string | null;
  boostEndsAt?: string | null;
  isVisible?: boolean | null;
  isNegRisk?: boolean | null;
  outcomes?: MarketOutcome[] | null;
  conditionId?: string | null;
  resolverAddress?: string | null;
  [key: string]: unknown;
}

export interface MarketsResponse {
  success: true;
  data: Market[];
  cursor?: string | null;
}

export interface MarketResponse {
  success: true;
  data: Market;
}

export type OrderbookLevel = [number, number];

export interface Orderbook {
  marketId?: number | string;
  asks?: OrderbookLevel[];
  bids?: OrderbookLevel[];
  updateTimestampMs?: number;
  lastOrderSettled?: Record<string, unknown> | null;
  [key: string]: unknown;
}

export interface OrderbookResponse {
  success: true;
  data: Orderbook;
}

export interface Category {
  id?: string | number;
  name?: string | null;
  level?: number | null;
  parentId?: string | number | null;
  makerRebateBps?: number | null;
  [key: string]: unknown;
}

export interface Tag {
  id?: string | number;
  name?: string | null;
  level?: number | null;
  parentId?: string | number | null;
  [key: string]: unknown;
}

export interface StatusData {
  environment: "testnet";
  backendHealthy: boolean;
  predictApiBaseUrl: string;
  apiKeyConfigured: boolean;
  lastRequest: RequestLog | null;
}

export interface RequestLog {
  method: string;
  path: string;
  statusCode: number | null;
  latencyMs: number;
  timestamp: string;
  rateLimitLimit: number | null;
  rateLimitRemaining: number | null;
  rateLimitReset: number | null;
  error: string | null;
}

export interface StatusResponse {
  success: true;
  data: StatusData;
}
