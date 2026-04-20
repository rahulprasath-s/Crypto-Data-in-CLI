#!/usr/bin/env node

import "dotenv/config";

import { Command } from "commander";

import { createCoinCommand } from "./commands/coin.js";
import {
  createInteractiveCommand,
  rewriteBareCoinQuery,
  shouldStartInteractiveMode,
  startInteractiveMode,
} from "./commands/interactive.js";
import { createMoversCommand } from "./commands/movers.js";
import { createPricesCommand } from "./commands/prices.js";
import { isUserFacingError } from "./utils/errors.js";

const program = new Command();

program
  .name("crypto")
  .description("A polished CLI for tracking cryptocurrency market data.")
  .version("0.1.0")
  .showHelpAfterError();

program.addCommand(createPricesCommand());
program.addCommand(createMoversCommand());
program.addCommand(createCoinCommand());
program.addCommand(createInteractiveCommand());

if (shouldStartInteractiveMode(process.argv)) {
  await startInteractiveMode();
} else {
  try {
    await program.parseAsync(rewriteBareCoinQuery(process.argv));
  } catch (error) {
    if (isUserFacingError(error)) {
      console.error(error.message);
    } else if (error instanceof Error) {
      console.error(`Unexpected error: ${error.message}`);
    } else {
      console.error("Unexpected error.");
    }

    process.exitCode = 1;
  }
}
