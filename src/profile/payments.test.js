import { describe, expect, it } from 'vitest';
import { DEMO_PROFILE } from './demoProfile.js';
import {
  filterRecords,
  formatMoney,
  formatMonth,
  initials,
  landStats,
  maintenanceStats,
  ringDash,
} from './payments.js';

describe('land payments', () => {
  const s = landStats(DEMO_PROFILE.land);

  it('is 40 of 120: 80 left, one third done', () => {
    expect(s.paid).toBe(40);
    expect(s.total).toBe(120);
    expect(s.remaining).toBe(80);
    expect(s.percent).toBe(33);
    expect(s.fraction).toBeCloseTo(1 / 3, 10);
  });

  it('computes the money to the cent', () => {
    expect(s.paidAmount).toBe(44791.6); // 40 × 1119.79
    expect(s.remainingAmount).toBe(89583.2); // 80 × 1119.79
    expect(s.totalAmount).toBe(134374.8);
    expect(s.paidAmount + s.remainingAmount).toBeCloseTo(s.totalAmount, 2);
  });

  it('never goes out of range', () => {
    expect(landStats({ paid: 500, total: 120, monthlyAmount: 1 }).remaining).toBe(0);
    expect(landStats({ paid: -3, total: 120, monthlyAmount: 1 }).paid).toBe(0);
  });
});

describe('maintenance history', () => {
  const m = DEMO_PROFILE.maintenance;

  it('has 12 monthly records mixing paid and pending', () => {
    expect(m.records).toHaveLength(12);
    const s = maintenanceStats(m.records, m.monthlyAmount);
    expect(s.paid + s.pending).toBe(12);
    expect(s.paid).toBeGreaterThan(0);
    expect(s.pending).toBeGreaterThan(0);
    expect(s.dueAmount).toBe(s.pending * 54);
    expect(s.paidAmount).toBe(s.paid * 54);
  });

  it('filters and sorts newest first without mutating the source', () => {
    const copy = JSON.stringify(m.records);
    const all = filterRecords(m.records, 'all');
    expect(all[0]).toMatchObject({ year: 2026, month: 12 });
    expect(all.at(-1)).toMatchObject({ month: 1 });
    expect(filterRecords(m.records, 'pending').every((r) => r.status === 'pending')).toBe(true);
    expect(filterRecords(m.records, 'paid').every((r) => r.status === 'paid')).toBe(true);
    expect(JSON.stringify(m.records)).toBe(copy);
  });
});

describe('formatting', () => {
  it('formats money in both languages', () => {
    expect(formatMoney(1119.79, 'en')).toBe('1,119.79 USD');
    expect(formatMoney(54, 'es')).toBe('54.00 USD');
    expect(formatMoney(134374.8, 'en')).toBe('134,374.80 USD');
  });

  it('formats months', () => {
    expect(formatMonth({ year: 2026, month: 3 }, 'en')).toBe('March 2026');
    expect(formatMonth({ year: 2026, month: 3 }, 'es')).toBe('Marzo 2026');
    expect(formatMonth({ year: 2026, month: 12 }, 'es')).toBe('Diciembre 2026');
  });

  it('draws the ring: filled part = fraction of the circumference', () => {
    const r = 60;
    const { circumference, dash, gap } = ringDash(1 / 3, r);
    expect(circumference).toBeCloseTo(2 * Math.PI * r, 8);
    expect(dash).toBeCloseTo(circumference / 3, 8);
    expect(dash + gap).toBeCloseTo(circumference, 8);
    expect(ringDash(2, r).dash).toBeCloseTo(circumference, 8);
    expect(ringDash(-1, r).dash).toBe(0);
  });

  it('makes initials', () => {
    expect(initials('Eliel Lopez Garzon')).toBe('EL');
    expect(initials('  ana ')).toBe('A');
  });
});
