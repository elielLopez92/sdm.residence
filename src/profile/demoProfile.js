/**
 * DEMO DATA — the resident's profile and payments, hard-coded for the front-end demo.
 * Later this comes from the backend (same shape): replace the import in ProfilePage.
 * Maintenance `records` is a monthly history; `status` is 'paid' | 'pending'.
 */
export const DEMO_PROFILE = {
  resident: 'Eliel Lopez Garzon',
  email: 'lgeliel92@gmail.com',
  property: { areaM2: 300, lot: 9, block: 89 },
  land: { paid: 40, total: 120, monthlyAmount: 1119.79 }, // USD, 40 of 120 monthly payments
  maintenance: {
    monthlyAmount: 54, // USD
    records: [
      { year: 2026, month: 1, status: 'paid' },
      { year: 2026, month: 2, status: 'paid' },
      { year: 2026, month: 3, status: 'paid' },
      { year: 2026, month: 4, status: 'paid' },
      { year: 2026, month: 5, status: 'paid' },
      { year: 2026, month: 6, status: 'paid' },
      { year: 2026, month: 7, status: 'paid' },
      { year: 2026, month: 8, status: 'paid' },
      { year: 2026, month: 9, status: 'pending' }, // an older month still unpaid
      { year: 2026, month: 10, status: 'paid' },
      { year: 2026, month: 11, status: 'pending' },
      { year: 2026, month: 12, status: 'pending' }, // current month
    ],
  },
};
