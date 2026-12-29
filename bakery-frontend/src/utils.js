export const num = (v) => Number(v) || 0;

export const money = (n) => `Rs. ${num(n).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

export const compact = (n) => {
  const v = num(n);
  if (v >= 100000) return `${(v / 1000).toFixed(0)}k`;
  if (v >= 1000) return `${(v / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(Math.round(v));
};

export const fmtDate = (d) =>
  d
    ? new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

export const shortDate = (d) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—';

export const today = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export const statusTone = (s) => (s === 'Completed' ? 'success' : s === 'Pending' ? 'warn' : 'neutral');
export const modeTone = (m) => (m === 'Cash' ? 'success' : m === 'Card' ? 'info' : 'brand');
export const payTone = (s) => (s === 'Paid' ? 'success' : s === 'Partial' ? 'warn' : 'neutral');

export const isLow = (i) => num(i.current_stock) <= num(i.reorder_level);

const EMOJI = { cake: '🎂', 'custom cake': '🎂', pastry: '🥐', cookies: '🍪', bread: '🥖', savory: '🥟' };
export const categoryEmoji = (c) => EMOJI[(c || '').toLowerCase()] || '🍞';

const HUES = [24, 14, 36, 150, 200, 280, 340];
export const hueFor = (name = '') => HUES[[...name].reduce((s, ch) => s + ch.charCodeAt(0), 0) % HUES.length];
