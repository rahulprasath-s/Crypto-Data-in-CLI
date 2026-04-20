import { Command } from "commander";

import { getTopCoins } from "../services/coingecko.js";
import { currencyLabel, normalizeCurrency } from "../utils/currency.js";
import {
  colorizePercentage,
  createTable,
  formatCurrency,
  formatRank,
  printSectionTitle,
} from "../utils/formatter.js";
import { parsePositiveInteger } from "../utils/validation.js";

const DEFAULT_LIMIT = 10;

export function createPricesCommand(): Command {
  const command = new Command("prices");

  command
    .description("Show current prices for top cryptocurrencies.")
    .option("-c, --currency <currency>", "Display prices in a different currency.", "usd")
    .option("-l, --limit <number>", "Number of coins to show.", parsePositiveInteger, DEFAULT_LIMIT)
    .action(async (options) => {
      const currency = normalizeCurrency(options.currency);
      const limit = options.limit as number;
      const coins = await getTopCoins(currency, limit);

      if (coins.length === 0) {
        printSectionTitle("Top Crypto Prices");
        console.log("No price data available right now.");
        return;
      }

      printSectionTitle(`Top Crypto Prices (${currencyLabel(currency)})`);

      const table = createTable([
        "Name",
        "Symbol",
        `Price (${currencyLabel(currency)})`,
        "24h Change",
        "Rank",
      ]);

      coins.forEach((coin) => {
        table.push([
          coin.name,
          coin.symbol.toUpperCase(),
          formatCurrency(coin.current_price, currency),
          colorizePercentage(coin.price_change_percentage_24h),
          formatRank(coin.market_cap_rank),
        ]);
      });

      console.log(table.toString());
    });

  return command;
}
