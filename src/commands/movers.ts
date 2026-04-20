import { Command } from "commander";

import { getTopMovers } from "../services/coingecko.js";
import { currencyLabel, normalizeCurrency } from "../utils/currency.js";
import {
  colorizePercentage,
  createTable,
  formatCurrency,
  printSectionTitle,
} from "../utils/formatter.js";
import { parsePositiveInteger } from "../utils/validation.js";

const DEFAULT_LIMIT = 5;

function buildMoversTable(currency: string) {
  return createTable(["Name", "Symbol", `Price (${currencyLabel(currency)})`, "24h Change"]);
}

export function createMoversCommand(): Command {
  const command = new Command("movers");

  command
    .description("Show the top 24-hour gainers and losers.")
    .option("-c, --currency <currency>", "Display prices in a different currency.", "usd")
    .option(
      "-l, --limit <number>",
      "Number of gainers and losers to show.",
      parsePositiveInteger,
      DEFAULT_LIMIT,
    )
    .action(async (options) => {
      const currency = normalizeCurrency(options.currency);
      const limit = options.limit as number;
      const { gainers, losers } = await getTopMovers(currency, limit);

      printSectionTitle(`Top Gainers (${currencyLabel(currency)})`);
      if (gainers.length === 0) {
        console.log("No movers data available right now.");
      } else {
        const gainersTable = buildMoversTable(currency);
        gainers.forEach((coin) => {
          gainersTable.push([
            coin.name,
            coin.symbol.toUpperCase(),
            formatCurrency(coin.current_price, currency),
            colorizePercentage(coin.price_change_percentage_24h),
          ]);
        });
        console.log(gainersTable.toString());
      }

      console.log("");
      printSectionTitle(`Top Losers (${currencyLabel(currency)})`);
      if (losers.length === 0) {
        console.log("No movers data available right now.");
      } else {
        const losersTable = buildMoversTable(currency);
        losers.forEach((coin) => {
          losersTable.push([
            coin.name,
            coin.symbol.toUpperCase(),
            formatCurrency(coin.current_price, currency),
            colorizePercentage(coin.price_change_percentage_24h),
          ]);
        });
        console.log(losersTable.toString());
      }
    });

  return command;
}
