export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number | null;
  market_cap_rank: number | null;
  price_change_percentage_24h: number | null;
  high_24h: number | null;
  low_24h: number | null;
  circulating_supply: number | null;
}

export interface CoinDetails {
  id: string;
  symbol: string;
  name: string;
  rank: number | null;
  currentPrice: number | null;
  marketCap: number | null;
  high24h: number | null;
  low24h: number | null;
  circulatingSupply: number | null;
}

export interface CoinSearchResult {
  id: string;
  name: string;
  symbol: string;
  market_cap_rank?: number | null;
}

export interface CoinSearchResponse {
  coins: CoinSearchResult[];
}

export interface CoinDetailResponse {
  id: string;
  symbol: string;
  name: string;
  market_cap_rank: number | null;
  market_data?: {
    current_price?: Record<string, number>;
    market_cap?: Record<string, number>;
    high_24h?: Record<string, number>;
    low_24h?: Record<string, number>;
    circulating_supply?: number | null;
  };
}
