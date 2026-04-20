import { Command } from "commander";

import { getCoinDetails } from "../services/coingecko.js";
import { normalizeCurrency } from "../utils/currency.js";
import { renderCoinDetails } from "../utils/coin-display.js";

export function createCoinCommand(): Command {
  const command = new Command("coin");

  command
    .description("Show detailed data for a single coin by symbol or CoinGecko id.")
    .argument("<query>", "Crypto symbol or CoinGecko id, such as btc or bitcoin.")
    .option("-c, --currency <currency>", "Display prices in a different currency.", "usd")
    .action(async (query: string, options) => {
      const currency = normalizeCurrency(options.currency);
      const coin = await getCoinDetails(query, currency);

      renderCoinDetails(coin, currency);
    });

  return command;
}
