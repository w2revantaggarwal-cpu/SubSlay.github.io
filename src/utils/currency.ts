import type { CurrencyCode } from '@/src/types/subscription';

// Canonical values are stored in INR so switching currencies updates all values deterministically
export const CURRENCY_RATES_FROM_INR: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
};

const CURRENCY_LOCALES: Record<CurrencyCode, string> = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
};

export function convertFromINR(amountInINR: number, currency: CurrencyCode): number {
  const rate = CURRENCY_RATES_FROM_INR[currency];
  return amountInINR * rate;
}

export function convertToINR(amountInCurrency: number, currency: CurrencyCode): number {
  const rate = CURRENCY_RATES_FROM_INR[currency];
  return rate > 0 ? amountInCurrency / rate : amountInCurrency;
}

export function formatCurrency(
  amountInINR: number,
  currency: CurrencyCode,
  options: { compact?: boolean; decimals?: number } = {}
): string {
  const converted = convertFromINR(amountInINR, currency);
  const isWhole = Math.abs(converted - Math.round(converted)) < 0.005;
  const defaultDecimals = currency === 'INR' && isWhole ? 0 : 2;
  const decimals = options.decimals ?? defaultDecimals;

  return new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
    style: 'currency',
    currency,
    notation: options.compact ? 'compact' : 'standard',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(converted);
}
