import type { FxRate } from '../data/types';

const symbols: Record<string, string> = { INR: '₹', USD: '$', EUR: '€', GBP: '£', THB: '฿', JPY: '¥', LKR: 'Rs', VND: '₫', IDR: 'Rp', NPR: 'Rs' };

function fmt(amount: number, code: string) {
  const digits = amount >= 100 || code === 'INR' || code === 'JPY' ? 0 : 2;
  const n = amount.toLocaleString(code === 'INR' ? 'en-IN' : 'en-US', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  return `${symbols[code] ?? code + ' '}${n}`;
}

/**
 * Prices are stored once in the country's local currency.
 * Shown as local first, then USD and INR (each only once, so India shows "₹600 · $6.28").
 */
export function formatPrice(amount: number | null | undefined, localCode: string, rates: FxRate[]): string | null {
  if (amount == null) return null;
  if (amount === 0) return 'Free';
  const perUsd = (code: string) => rates.find((r) => r.currency_code === code)?.units_per_usd;
  const local = perUsd(localCode);
  const parts = [fmt(amount, localCode)];
  if (local) {
    const usd = amount / local;
    for (const code of ['USD', 'INR']) {
      if (code === localCode) continue;
      const rate = perUsd(code);
      if (rate) parts.push(fmt(usd * rate, code));
    }
  }
  return parts.join(' · ');
}

export function rateNote(localCode: string, rates: FxRate[]): string | null {
  const local = rates.find((r) => r.currency_code === localCode);
  if (!local) return null;
  const inr = rates.find((r) => r.currency_code === 'INR');
  const exact = `${symbols[localCode] ?? localCode + ' '}${local.units_per_usd.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  const parts = [`$1 = ${exact}`];
  if (inr && localCode !== 'INR') parts.push(`₹100 = ${fmt((100 / inr.units_per_usd) * local.units_per_usd, localCode)}`);
  return `${parts.join(', ')} (rate as of ${new Date(local.as_of).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })})`;
}
