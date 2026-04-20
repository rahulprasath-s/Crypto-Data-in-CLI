import { stdin, stdout } from "node:process";
import readline from "node:readline/promises";

import chalk from "chalk";
import { Command } from "commander";

import { getCoinDetails } from "../services/coingecko.js";
import { currencyLabel, normalizeCurrency } from "../utils/currency.js";
import { renderCoinDetails } from "../utils/coin-display.js";
import { isUserFacingError } from "../utils/errors.js";
import { printSectionTitle } from "../utils/formatter.js";

const EXIT_COMMANDS = new Set(["exit", "quit", "q"]);
const RESERVED_COMMANDS = new Set(["prices", "movers", "coin", "interactive", "app", "help"]);

export function createInteractiveCommand(): Command {
  const command = new Command("interactive");

  command
    .alias("app")
    .description("Launch the interactive crypto dashboard prompt.")
    .option("-c, --currency <currency>", "Default currency for the session.", "usd")
    .action(async (options) => {
      await startInteractiveMode(options.currency);
    });

  return command;
}

export async function startInteractiveMode(initialCurrency = "usd"): Promise<void> {
  let currency = normalizeCurrency(initialCurrency);
  const rl = readline.createInterface({
    input: stdin,
    output: stdout,
    terminal: true,
  });

  printInteractiveWelcome(currency);

  try {
    while (true) {
      const answer = await rl.question(chalk.green(`crypto:${currencyLabel(currency)}> `));
      const input = answer.trim();

      if (!input) {
        continue;
      }

      const normalizedInput = input.toLowerCase();

      if (EXIT_COMMANDS.has(normalizedInput)) {
        console.log(chalk.cyan("Closing Crypto Dashboard."));
        break;
      }

      if (normalizedInput === "help") {
        printInteractiveHelp(currency);
        continue;
      }

      if (normalizedInput === "clear") {
        console.clear();
        printInteractiveWelcome(currency);
        continue;
      }

      if (normalizedInput === "currency") {
        console.log(`Current currency: ${currencyLabel(currency)}`);
        continue;
      }

      if (normalizedInput.startsWith("currency ")) {
        const nextCurrency = input.split(/\s+/, 2)[1];

        try {
          currency = normalizeCurrency(nextCurrency);
          console.log(chalk.cyan(`Currency set to ${currencyLabel(currency)}.`));
        } catch (error) {
          printInteractiveError(error);
        }

        continue;
      }

      try {
        const coin = await getCoinDetails(input, currency);
        renderCoinDetails(coin, currency);
        console.log("");
      } catch (error) {
        printInteractiveError(error);
      }
    }
  } finally {
    rl.close();
  }
}

export function shouldStartInteractiveMode(argv: string[]): boolean {
  return argv.length <= 2 && Boolean(stdin.isTTY && stdout.isTTY);
}

export function rewriteBareCoinQuery(argv: string[]): string[] {
  const firstArg = argv[2];

  if (!firstArg || firstArg.startsWith("-") || RESERVED_COMMANDS.has(firstArg)) {
    return argv;
  }

  return [argv[0], argv[1], "coin", ...argv.slice(2)];
}

function printInteractiveWelcome(currency: string): void {
  printSectionTitle("Crypto Dashboard Interactive");
  console.log(`Type a symbol or coin id like ${chalk.bold("btc")}, ${chalk.bold("eth")}, or ${chalk.bold("sol")}.`);
  console.log(
    `Commands: ${chalk.bold("help")}, ${chalk.bold("currency <code>")}, ${chalk.bold("clear")}, ${chalk.bold("exit")}.`,
  );
  console.log(`Current currency: ${chalk.bold(currencyLabel(currency))}`);
  console.log("");
}

function printInteractiveHelp(currency: string): void {
  printSectionTitle("Interactive Commands");
  console.log(`Current currency: ${chalk.bold(currencyLabel(currency))}`);
  console.log(`- Enter a symbol or id like ${chalk.bold("btc")} or ${chalk.bold("bitcoin")} to fetch details.`);
  console.log(`- Use ${chalk.bold("currency eur")} to change the active currency.`);
  console.log(`- Use ${chalk.bold("clear")} to reset the screen.`);
  console.log(`- Use ${chalk.bold("exit")} to close the app.`);
  console.log("");
}

function printInteractiveError(error: unknown): void {
  if (isUserFacingError(error)) {
    console.log(chalk.red(error.message));
    console.log("");
    return;
  }

  if (error instanceof Error) {
    console.log(chalk.red(`Unexpected error: ${error.message}`));
    console.log("");
    return;
  }

  console.log(chalk.red("Unexpected error."));
  console.log("");
}
