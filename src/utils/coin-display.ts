import type { CoinDetails } from "../types/crypto.js";
import { currencyLabel } from "./currency.js";
import {
  formatCompactCurrency,
  formatCompactNumber,
  formatCurrency,
  formatRank,
  printDetailBox,
} from "./formatter.js";

export function renderCoinDetails(coin: CoinDetails, currency: string): void {
  printDetailBox(`${coin.name} (${coin.symbol.toUpperCase()})`, [
    ["Current Price", formatCurrency(coin.currentPrice, currency)],
    ["Market Cap", formatCompactCurrency(coin.marketCap, currency)],
    ["24h High", formatCurrency(coin.high24h, currency)],
    ["24h Low", formatCurrency(coin.low24h, currency)],
    ["Circulating Supply", formatCompactNumber(coin.circulatingSupply)],
    ["Rank", formatRank(coin.rank)],
    ["Currency", currencyLabel(currency)],
  ]);
}
