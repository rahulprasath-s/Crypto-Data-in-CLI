import axios from "axios";

import { getCoinGeckoConfig } from "../config/coingecko.js";
import type {
  CoinDetailResponse,
  CoinDetails,
  CoinMarket,
  CoinSearchResponse,
  CoinSearchResult,
} from "../types/crypto.js";
import { UserFacingError } from "../utils/errors.js";

const coinGeckoConfig = getCoinGeckoConfig();

const api = axios.create({
  baseURL: coinGeckoConfig.baseURL,
  timeout: 10000,
  headers: coinGeckoConfig.apiKey && coinGeckoConfig.headerName
    ? {
        [coinGeckoConfig.headerName]: coinGeckoConfig.apiKey,
      }
    : undefined,
});

interface MarketsOptions {
  currency: string;
  perPage: number;
  page?: number;
  ids?: string[];
}

async function getMarkets({
  currency,
  perPage,
  page = 1,
  ids,
}: MarketsOptions): Promise<CoinMarket[]> {
  try {
    const response = await api.get<CoinMarket[]>("/coins/markets", {
      params: {
        vs_currency: currency,
        order: "market_cap_desc",
        per_page: perPage,
        page,
        sparkline: false,
        price_change_percentage: "24h",
        ids: ids?.join(","),
      },
    });

    return response.data;
  } catch (error) {
    throw mapApiError(error);
  }
}

export async function getTopCoins(currency: string, limit: number): Promise<CoinMarket[]> {
  return getMarkets({
    currency,
    perPage: limit,
  });
}

export async function getTopMovers(
  currency: string,
  limit: number,
): Promise<{ gainers: CoinMarket[]; losers: CoinMarket[] }> {
  const sampleSize = Math.min(Math.max(limit * 8, 50), 250);
  const markets = await getMarkets({
    currency,
    perPage: sampleSize,
  });

  const withChange = markets.filter(
    (coin) => typeof coin.price_change_percentage_24h === "number",
  );

  const sorted = [...withChange].sort(
    (left, right) =>
      (right.price_change_percentage_24h ?? Number.NEGATIVE_INFINITY) -
      (left.price_change_percentage_24h ?? Number.NEGATIVE_INFINITY),
  );

  return {
    gainers: sorted.slice(0, limit),
    losers: sorted.slice(-limit).reverse(),
  };
}

export async function getCoinDetails(
  query: string,
  currency: string,
): Promise<CoinDetails> {
  const normalizedQuery = query.trim().toLowerCase();

  try {
    return await fetchCoinDetailsById(normalizedQuery, currency);
  } catch (error) {
    if (!isNotFoundError(error)) {
      throw mapApiError(error, query);
    }
  }

  try {
    const resolvedId = await resolveCoinId(normalizedQuery);
    return await fetchCoinDetailsById(resolvedId, currency);
  } catch (error) {
    throw mapApiError(error, query);
  }
}

async function fetchCoinDetailsById(
  id: string,
  currency: string,
): Promise<CoinDetails> {
  const response = await api.get<CoinDetailResponse>(`/coins/${id}`, {
    params: {
      localization: false,
      tickers: false,
      market_data: true,
      community_data: false,
      developer_data: false,
      sparkline: false,
    },
  });

  return mapCoinDetails(response.data, currency);
}

async function resolveCoinId(query: string): Promise<string> {
  const response = await api.get<CoinSearchResponse>("/search", {
    params: {
      query,
    },
  });

  const match = pickBestSearchMatch(response.data.coins, query);

  if (!match) {
    throw new UserFacingError(`Coin not found: ${query}`);
  }

  return match.id;
}

function pickBestSearchMatch(
  coins: CoinSearchResult[],
  query: string,
): CoinSearchResult | undefined {
  const normalizedQuery = query.toLowerCase();
  const rankValue = (coin: CoinSearchResult): number =>
    coin.market_cap_rank ?? Number.MAX_SAFE_INTEGER;
  const byRank = (left: CoinSearchResult, right: CoinSearchResult): number =>
    rankValue(left) - rankValue(right);

  const exactIdMatches = coins
    .filter((coin) => coin.id.toLowerCase() === normalizedQuery)
    .sort(byRank);

  if (exactIdMatches.length > 0) {
    return exactIdMatches[0];
  }

  const exactSymbolMatches = coins
    .filter((coin) => coin.symbol.toLowerCase() === normalizedQuery)
    .sort(byRank);

  if (exactSymbolMatches.length > 0) {
    return exactSymbolMatches[0];
  }

  const exactNameMatches = coins
    .filter((coin) => coin.name.toLowerCase() === normalizedQuery)
    .sort(byRank);

  return exactNameMatches[0];
}

function mapCoinDetails(data: CoinDetailResponse, currency: string): CoinDetails {
  const marketData = data.market_data;

  return {
    id: data.id,
    symbol: data.symbol,
    name: data.name,
    rank: data.market_cap_rank,
    currentPrice: marketData?.current_price?.[currency] ?? null,
    marketCap: marketData?.market_cap?.[currency] ?? null,
    high24h: marketData?.high_24h?.[currency] ?? null,
    low24h: marketData?.low_24h?.[currency] ?? null,
    circulatingSupply: marketData?.circulating_supply ?? null,
  };
}

function mapApiError(error: unknown, coinId?: string): UserFacingError {
  if (error instanceof UserFacingError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404 && coinId) {
      return new UserFacingError(`Coin not found: ${coinId}`);
    }

    if (error.response?.status === 401 || error.response?.status === 403) {
      return new UserFacingError(
        "CoinGecko rejected the API key. Check COINGECKO_DEMO_API_KEY or COINGECKO_PRO_API_KEY in your .env file.",
      );
    }

    if (error.response?.status === 429) {
      return new UserFacingError(
        "CoinGecko rate limit reached. Please wait a moment and try again.",
      );
    }

    return new UserFacingError(
      "Failed to fetch data from CoinGecko. Please try again later.",
    );
  }

  return new UserFacingError("Something went wrong while loading crypto data.");
}

function isNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}
