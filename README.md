# Crypto Dashboard CLI

A small TypeScript command-line app that pulls cryptocurrency market data from CoinGecko and displays it in clean, readable terminal output.

## Features

- `crypto prices` for the top market-cap coins
- `crypto movers` for the strongest 24-hour gainers and losers
- `crypto coin <id>` for a single coin detail view
- symbol lookup for the coin detail command, like `btc` or `eth`
- interactive mode so you can launch the app once and keep typing symbols
- `--currency` support on every command
- `--limit` support on list commands
- friendly error messages for bad input and missing coins

## Tech Stack

- Node.js
- TypeScript
- Commander
- Axios
- Chalk
- cli-table3

## Install

```bash
npm install
```

## Run In Development

```bash
npm run dev
npm run dev -- prices
npm run dev -- movers --limit 3
npm run dev -- coin btc --currency eur
npm run dev -- interactive
```

## Build And Run

```bash
npm run build
node dist/index.js
node dist/index.js prices
node dist/index.js movers --limit 5
node dist/index.js coin eth --currency usd
```

## Optional Local Binary

If you want to run the CLI as `crypto` instead of `node dist/index.js`, link it locally:

```bash
npm link
crypto prices
crypto
```

## Command Reference

```bash
crypto prices [--currency usd] [--limit 10]
crypto movers [--currency usd] [--limit 5]
crypto coin <symbol-or-id> [--currency usd]
crypto interactive [--currency usd]
```

If you run `crypto` or `node dist/index.js` in a normal terminal with no arguments, the app starts in interactive mode.

Examples:

```bash
node dist/index.js btc
node dist/index.js
node dist/index.js prices --limit 5
node dist/index.js movers --limit 3
node dist/index.js coin btc --currency eur
node dist/index.js coin notarealcoin
```

## Interactive Mode

Inside the app you can type:

```text
btc
eth
currency eur
sol
help
exit
```

## Example Output

```text
Top Crypto Prices (USD)
┌──────────┬────────┬─────────────┬────────────┬──────┐
│ Name     │ Symbol │ Price (USD) │ 24h Change │ Rank │
├──────────┼────────┼─────────────┼────────────┼──────┤
│ Bitcoin  │ BTC    │ $75,061     │ -0.08%     │ 1    │
│ Ethereum │ ETH    │ $2,304      │ -0.47%     │ 2    │
│ Tether   │ USDT   │ $1.00       │ -0.01%     │ 3    │
│ XRP      │ XRP    │ $1.42       │ -0.03%     │ 4    │
│ BNB      │ BNB    │ $626.11     │ +0.90%     │ 5    │
└──────────┴────────┴─────────────┴────────────┴──────┘
```

## Error Handling

- invalid `--limit` values are rejected with a clear message
- unknown coin ids return `Coin not found: <id>`
- API failures are shown as a short CoinGecko fetch error instead of a stack trace
