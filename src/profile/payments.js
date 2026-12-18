// Pure helpers for the payments dashboard (no React): totals, progress, formatting, filtering.

const cents = (n) => Math.round(n * 100) / 100;

/** Land (lot) payment plan: `paid` of `total` monthly payments of `monthlyAmount`. */
export function landStats({ paid, total, monthlyAmount }) {
  const safeTotal = Math.max(1, total);
  const done = Math.min(Math.max(paid, 0), safeTotal);
  const fraction = done / safeTotal;
  return {
    paid: done,
    total: safeTotal,
    remaining: safeTotal - done,
    fraction,
    percent: Math.round(fraction * 100),
    paidAmount: cents(done * monthlyAmount),
    remainingAmount: cents((safeTotal - done) * monthlyAmount),
    totalAmount: cents(safeTotal * monthlyAmount),
  };
}

/** Maintenance history summary. */
export function maintenanceStats(records, monthlyAmount) {
  const paid = records.filter((r) => r.status === 'paid').length;
  const pending = records.length - paid;
  return {
    total: records.length,
    paid,
    pending,
    paidAmount: cents(paid * monthlyAmount),
    dueAmount: cents(pending * monthlyAmount),
  };
}

/** Newest month first, optionally only 'paid' or 'pending'. Does not mutate the input. */
export function filterRecords(records, filter = 'all') {
  return records
    .filter((r) => filter === 'all' || r.status === filter)
    .sort((a, b) => b.year - a.year || b.month - a.month);
}

const LOCALES = { es: 'es-MX', en: 'en-US' };

/** 1119.79 → "1,119.79 USD" */
export function formatMoney(amount, lang = 'es') {
  const number = amount.toLocaleString(LOCALES[lang] ?? LOCALES.es, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${number} USD`;
}

/** { year: 2026, month: 3 } → "Marzo 2026" / "March 2026" */
export function formatMonth({ year, month }, lang = 'es') {
  const text = new Intl.DateTimeFormat(LOCALES[lang] ?? LOCALES.es, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, 1)));
  return text.charAt(0).toUpperCase() + text.slice(1).replace(' de ', ' ');
}

/** Stroke lengths of a progress ring: `dash` is the filled part of the circumference. */
export function ringDash(fraction, radius) {
  const circumference = 2 * Math.PI * radius;
  const dash = Math.min(Math.max(fraction, 0), 1) * circumference;
  return { circumference, dash, gap: circumference - dash };
}

/** Initials for the avatar: "Eliel Lopez Garzon" → "EL". */
export function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}
