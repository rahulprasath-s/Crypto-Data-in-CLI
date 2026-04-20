# Crypto Dashboard CLI

Crypto Dashboard CLI is a TypeScript command-line app that fetches live cryptocurrency market data from the CoinGecko API and presents it in a clean terminal interface.

It supports both command-based usage and an interactive app mode, so you can launch the CLI once and keep typing symbols like `btc`, `eth`, and `sol` to get fresh market data on demand.

## Features

- live CoinGecko-backed market data
- interactive terminal mode
- direct symbol lookup like `btc`
- `prices` view for top market-cap coins
- `movers` view for top 24h gainers and losers
- single-coin detail cards in a boxed layout
- currency switching with codes like `usd`, `eur`, and `inr`
- secure `.env`-based API key setup
- friendly error handling for missing coins, bad input, invalid API keys, and rate limits

## Tech Stack

- Node.js
- TypeScript
- Commander
- Axios
- Chalk
- cli-table3
- dotenv

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your CoinGecko API key

The app reads API keys from the root `.env` file.

Paste your key into [`.env`](/Users/rahul/Crypto-Dashboard/.env:1).

Add your demo key like this:

```bash
COINGECKO_DEMO_API_KEY=your_demo_key_here
```

If you have a Pro key instead, use:

```bash
COINGECKO_PRO_API_KEY=your_pro_key_here
```

You can use [`.env.example`](/Users/rahul/Crypto-Dashboard/.env.example:1) as the template.

### 3. Build the project

```bash
npm run build
```

## Run The App

### Interactive mode

Launch the CLI with no arguments:

```bash
node dist/index.js
```

That starts the interactive app, where you can type commands like:

```text
btc
eth
currency eur
sol
help
exit
```

### Direct symbol lookup

You can also query a coin directly:

```bash
node dist/index.js btc
node dist/index.js eth
node dist/index.js sol
```

### Command mode

```bash
node dist/index.js prices
node dist/index.js prices --limit 10 --currency usd
node dist/index.js movers --limit 5
node dist/index.js coin bitcoin --currency eur
node dist/index.js coin btc
```

## Optional Local Binary

If you want to run the CLI as `crypto` instead of `node dist/index.js`:

```bash
npm link
crypto
crypto btc
crypto prices
```

## Command Reference

```bash
crypto prices [--currency usd] [--limit 10]
crypto movers [--currency usd] [--limit 5]
crypto coin <symbol-or-id> [--currency usd]
crypto interactive [--currency usd]
```

Notes:

- `crypto` with no arguments starts the interactive mode in a normal terminal
- entering a bare symbol like `crypto btc` is automatically routed to the coin detail view
- `crypto interactive` and `crypto app` both launch the interactive session

## Example Output

### Interactive detail card

```text
┌──────────────────────────────┐
│        Bitcoin (BTC)         │
├────────────────────┬─────────┤
│ Current Price      │ $75,066 │
├────────────────────┼─────────┤
│ Market Cap         │ $1.5T   │
├────────────────────┼─────────┤
│ 24h High           │ $76,165 │
├────────────────────┼─────────┤
│ 24h Low            │ $73,854 │
├────────────────────┼─────────┤
│ Circulating Supply │ 20.02M  │
├────────────────────┼─────────┤
│ Rank               │ 1       │
├────────────────────┼─────────┤
│ Currency           │ USD     │
└────────────────────┴─────────┘
```

### Prices table

```text
Top Crypto Prices (USD)
┌──────────┬────────┬─────────────┬────────────┬──────┐
│ Name     │ Symbol │ Price (USD) │ 24h Change │ Rank │
├──────────┼────────┼─────────────┼────────────┼──────┤
│ Bitcoin  │ BTC    │ $75,059     │ -0.08%     │ 1    │
│ Ethereum │ ETH    │ $2,306      │ -0.42%     │ 2    │
│ Tether   │ USDT   │ $1.00       │ -0.00%     │ 3    │
│ XRP      │ XRP    │ $1.42       │ -0.07%     │ 4    │
│ BNB      │ BNB    │ $625.86     │ +0.86%     │ 5    │
└──────────┴────────┴─────────────┴────────────┴──────┘
```

## Development

Run directly from TypeScript:

```bash
npm run dev
npm run dev -- btc
npm run dev -- prices
npm run dev -- movers --limit 3
npm run dev -- coin eth --currency eur
npm run dev -- interactive
```

## Error Handling

The CLI handles common problems with readable terminal messages:

- invalid `--limit` values are rejected
- unknown coins return `Coin not found: <query>`
- invalid or rejected API keys show a clear `.env`-related message
- rate-limited requests show a retry-later message
- other API failures avoid raw stack traces

## Project Structure

```text
crypto-dashboard-cli/
├── src/
│   ├── commands/
│   ├── config/
│   ├── services/
│   ├── types/
│   └── utils/
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## Notes

- `.env` is ignored by git and should never be committed
- the app uses live HTTP requests to CoinGecko on each query
- this is live request/response market data, not WebSocket streaming
