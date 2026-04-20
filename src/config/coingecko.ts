interface CoinGeckoConfig {
  apiKey?: string;
  baseURL: string;
  headerName?: "x-cg-demo-api-key" | "x-cg-pro-api-key";
}

export function getCoinGeckoConfig(): CoinGeckoConfig {
  const demoApiKey = process.env.COINGECKO_DEMO_API_KEY?.trim();
  const proApiKey = process.env.COINGECKO_PRO_API_KEY?.trim();

  if (proApiKey) {
    return {
      apiKey: proApiKey,
      baseURL: "https://pro-api.coingecko.com/api/v3",
      headerName: "x-cg-pro-api-key",
    };
  }

  return {
    apiKey: demoApiKey,
    baseURL: "https://api.coingecko.com/api/v3",
    headerName: demoApiKey ? "x-cg-demo-api-key" : undefined,
  };
}
