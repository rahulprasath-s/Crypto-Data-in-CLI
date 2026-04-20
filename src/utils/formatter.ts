import chalk from "chalk";
import Table from "cli-table3";

function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function currencyDigits(value: number): number {
  const absolute = Math.abs(value);

  if (absolute >= 1000) {
    return 0;
  }

  if (absolute >= 1) {
    return 2;
  }

  if (absolute >= 0.01) {
    return 4;
  }

  return 6;
}

function formatNumberFallback(value: number, maximumFractionDigits: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(value);
}

export function formatCurrency(
  value: number | null | undefined,
  currency: string,
): string {
  if (!isFiniteNumber(value)) {
    return "N/A";
  }

  const upperCurrency = currency.toUpperCase();
  const digits = currencyDigits(value);

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: upperCurrency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return `${upperCurrency} ${formatNumberFallback(value, digits)}`;
  }
}

export function formatCompactCurrency(
  value: number | null | undefined,
  currency: string,
): string {
  if (!isFiniteNumber(value)) {
    return "N/A";
  }

  const upperCurrency = currency.toUpperCase();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: upperCurrency,
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${upperCurrency} ${formatCompactNumber(value)}`;
  }
}

export function formatCompactNumber(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatRank(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) {
    return "N/A";
  }

  return value.toString();
}

export function formatPercentage(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) {
    return "N/A";
  }

  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function colorizePercentage(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) {
    return chalk.dim("N/A");
  }

  const formatted = formatPercentage(value);

  if (value > 0) {
    return chalk.green(formatted);
  }

  if (value < 0) {
    return chalk.red(formatted);
  }

  return chalk.yellow(formatted);
}

export function createTable(head: string[]) {
  return new Table({
    head: head.map((label) => chalk.cyan(label)),
    style: {
      head: [],
      border: [],
    },
  });
}

export function printSectionTitle(title: string): void {
  console.log(chalk.bold.cyan(title));
}

export function printKeyValueBlock(rows: Array<[label: string, value: string]>): void {
  const width = rows.reduce((max, [label]) => Math.max(max, label.length), 0);

  rows.forEach(([label, value]) => {
    console.log(`${chalk.bold(label.padEnd(width))}  ${value}`);
  });
}

export function printDetailBox(
  title: string,
  rows: Array<[label: string, value: string]>,
): void {
  const table = new Table({
    style: {
      head: [],
      border: [],
    },
    wordWrap: true,
  });

  table.push([
    {
      content: chalk.bold.cyan(title),
      hAlign: "center",
      colSpan: 2,
    },
  ]);

  rows.forEach(([label, value]) => {
    table.push([chalk.bold(label), value]);
  });

  console.log(table.toString());
}
