import type { Merchant } from './store/types';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const formatInr = (n: number) => inr.format(n);

export const merchantName = (m: Merchant) => ({ amazon: 'Amazon', flipkart: 'Flipkart', other: 'Store' })[m];

/** Black or white text that stays readable on the creator's accent colour. */
export function onAccent(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const white = 1.05 / (l + 0.05);
  // White wins whenever it meets WCAG AA (4.5:1); otherwise take the stronger of the two.
  return white >= 4.5 || white > (l + 0.05) / 0.05 ? '#ffffff' : '#111111';
}

// Every internal link goes through path() so a site served from a subfolder (GitHub Pages) still works.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const path = (p: string) => `${BASE}${p}`;
