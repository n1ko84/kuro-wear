export type CurrencyCode = 'USD' | 'JPY' | 'EUR' | 'GBP';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number;
  label: string;
  roundTo: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', rate: 1, label: 'USD $', roundTo: 1 },
  JPY: { code: 'JPY', symbol: '¥', rate: 152, label: 'JPY ¥', roundTo: 100 },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92, label: 'EUR €', roundTo: 1 },
  GBP: { code: 'GBP', symbol: '£', rate: 0.79, label: 'GBP £', roundTo: 1 },
};

export const CURRENCY_LIST: CurrencyCode[] = ['USD', 'JPY', 'EUR', 'GBP'];

export function convertUsd(usdAmount: number, code: CurrencyCode): number {
  const cfg = CURRENCIES[code];
  const raw = usdAmount * cfg.rate;
  return Math.round(raw / cfg.roundTo) * cfg.roundTo;
}

export function formatPrice(usdAmount: number, code: CurrencyCode): string {
  const cfg = CURRENCIES[code];
  const converted = convertUsd(usdAmount, code);
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}
