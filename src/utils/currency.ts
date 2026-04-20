import { UserFacingError } from "./errors.js";

export function normalizeCurrency(value: string): string {
  const normalized = value.trim().toLowerCase();

  if (!/^[a-z0-9]{3,5}$/.test(normalized)) {
    throw new UserFacingError(
      `Invalid currency code: ${value}. Please use a short code such as usd, eur, or inr.`,
    );
  }

  return normalized;
}

export function currencyLabel(currency: string): string {
  return currency.toUpperCase();
}
