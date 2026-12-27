import { CURRENCIES, CURRENCY_CODES, DEFAULT_CURRENCY } from './constants';

const formatterCache = new Map();

export function normalizeCurrency(code) {
  return CURRENCY_CODES.includes(code) ? code : DEFAULT_CURRENCY;
}

export function getCurrencyInfo(code) {
  const safe = normalizeCurrency(code);
  return CURRENCIES.find((currency) => currency.code === safe) ?? CURRENCIES[0];
}

export function getCurrencySymbol(code) {
  return getCurrencyInfo(code).symbol;
}

/**
 * Formats a money amount with the chosen currency. Whole amounts drop the
 * ".00" so tiles stay calm; anything with cents always shows two decimals.
 */
export function formatMoney(amount, currency = DEFAULT_CURRENCY) {
  const code = normalizeCurrency(currency);
  const safe = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;
  const rounded = Math.round(safe * 100) / 100;
  const fractionDigits = Number.isInteger(rounded) ? 0 : 2;
  const key = `${code}:${fractionDigits}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    formatterCache.set(key, formatter);
  }
  try {
    return formatter.format(rounded);
  } catch {
    return `${getCurrencySymbol(code)}${rounded.toFixed(fractionDigits)}`;
  }
}

/** Short money label for chart axes, e.g. $1.2K. */
export function formatMoneyShort(amount, currency = DEFAULT_CURRENCY) {
  const safe = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;
  const symbol = getCurrencySymbol(currency);
  const absolute = Math.abs(safe);
  if (absolute >= 1_000_000) {
    return `${safe < 0 ? '-' : ''}${symbol}${Number((absolute / 1_000_000).toFixed(1))}M`;
  }
  if (absolute >= 1_000) {
    return `${safe < 0 ? '-' : ''}${symbol}${Number((absolute / 1_000).toFixed(1))}K`;
  }
  return formatMoney(safe, currency);
}

/** Parses a user-entered amount (commas and currency spaces allowed). */
export function parseAmount(input) {
  const cleaned = String(input ?? '')
    .replace(/,/g, '')
    .trim();
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const numeric = Number(cleaned);
  return Number.isFinite(numeric) ? numeric : null;
}
