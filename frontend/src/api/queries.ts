import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./client";
import type {
  Category,
  Market,
  MarketsResponse,
  Orderbook,
  OrderbookResponse,
  StatusData,
  StatusResponse,
  Tag,
} from "./types";

export interface MarketsQueryParams {
  limit?: number;
  cursor?: string;
  status?: string;
  marketVariant?: string;
  categorySlug?: string;
  title?: string;
}

export function useMarkets(params: MarketsQueryParams) {
  return useQuery({
    queryKey: ["markets", params],
    queryFn: async () => {
      const result = await apiRequest<MarketsResponse>("/markets", {
        limit: params.limit,
        cursor: params.cursor,
        status: params.status,
        marketVariant: params.marketVariant,
        categorySlug: params.categorySlug,
        title: params.title,
      });
      return result.data;
    },
    placeholderData: (prev) => prev,
  });
}

export function useMarket(marketId: string | undefined) {
  return useQuery({
    queryKey: ["market", marketId],
    queryFn: async () => {
      const result = await apiRequest<{ success: true; data: Market }>(`/markets/${marketId}`);
      return result.data.data;
    },
    enabled: Boolean(marketId),
  });
}

export function useOrderbook(marketId: string | undefined, refetchIntervalMs: number | false) {
  return useQuery({
    queryKey: ["orderbook", marketId],
    queryFn: async () => {
      const result = await apiRequest<OrderbookResponse>(`/markets/${marketId}/orderbook`);
      return { ...result.data.data, __fetchedAt: Date.now() } as Orderbook & { __fetchedAt: number };
    },
    enabled: Boolean(marketId),
    refetchInterval: refetchIntervalMs,
  });
}

export function useCategories(params: { limit?: number; cursor?: string } = {}) {
  return useQuery({
    queryKey: ["categories", params],
    queryFn: async () => {
      const result = await apiRequest<{ success: true; data: Category[]; cursor?: string }>(
        "/categories",
        params
      );
      return result.data;
    },
  });
}

export function useTags() {
  return useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const result = await apiRequest<{ success: true; data: Tag[] }>("/tags");
      return result.data.data;
    },
  });
}

export function useStatus(refetchIntervalMs: number | false = false) {
  return useQuery({
    queryKey: ["status"],
    queryFn: async () => {
      const result = await apiRequest<StatusResponse>("/status");
      return result.data.data as StatusData;
    },
    refetchInterval: refetchIntervalMs,
  });
}

export function useConnectivityCheck() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const result = await apiRequest<{ success: true; data: { ok: boolean; sampleMarketCount: number } }>(
        "/status/check",
        undefined,
        "POST"
      );
      return result.data.data;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["status"] });
    },
  });
}
