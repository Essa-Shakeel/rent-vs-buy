import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../js/calc.js';

const near = (a, b, tol = 0.5) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Zero rates and appreciation: $300,000 with no down payment, 0% rate, 25 years gives a $1,000 payment.
// Rent of $1,000 a month equals the owner's $12,000 a year, so nothing is invested.
// Owner net worth = 300,000 - balance, and the balance falls by 12,000 a year: 12,000 / 24,000 / 36,000.
test('equal costs, zero rates: owner net worth is the principal paid, renter has nothing', () => {
  const r = analyze({ price: 300000, downPct: 0, rate: 0, amortYears: 25, rent: 1000, years: 3 });
  assert.equal(r.monthlyPayment, 1000);
  assert.equal(r.rows[1].owner, 12000);
  assert.equal(r.rows[2].owner, 24000);
  assert.equal(r.rows[3].owner, 36000);
  assert.equal(r.rows[3].renter, 0);
});

// Renting costs $6,000 a year, owning costs $12,000 a year. The renter invests the $6,000 gap at 10%
// at each year end: year 1 = 6,000; year 2 = 6,000 x 1.10 + 6,000 = 12,600.
test('renter invests the yearly gap at 10%: 6,000 after year 1, 12,600 after year 2', () => {
  const r = analyze({ price: 300000, downPct: 0, rate: 0, amortYears: 25, rent: 500, investReturn: 10, years: 2 });
  assert.equal(r.rows[1].renter, 6000);
  assert.equal(r.rows[2].renter, 12600);
  assert.equal(r.rows[1].owner, 12000);
  assert.equal(r.rows[2].owner, 24000);
});

// Owning costs 12,000 + 10% tax (30,000) = 42,000 a year against 6,000 rent. The renter invests 36,000 at 10%:
// year 1 = 36,000; year 2 = 36,000 x 1.10 + 36,000 = 75,600. Owner still has 24,000 after 2 years, so renting wins.
test('renting wins when owning costs far more: crossover year is null', () => {
  const r = analyze({ price: 300000, downPct: 0, rate: 0, amortYears: 25, taxPct: 10, rent: 500, investReturn: 10, years: 2 });
  assert.equal(r.rows[1].renter, 36000);
  assert.equal(r.rows[2].renter, 75600);
  assert.equal(r.rows[2].owner, 24000);
  assert.equal(r.crossoverYear, null);
});

// Home value = 549,900 x 1.03^20. 1.03^20 = 1.806111, so 549,900 x 1.806111 = 993,180.57.
test('default Windsor home appreciates 3% a year: value after 20 years is 993,180.57', () => {
  const r = analyze({ price: 549900, downPct: 10, rate: 4.39, amortYears: 25, appreciation: 3, years: 20 });
  near(r.rows[20].home, 993180.57, 0.5);
});

// Edge: empty form. Every number must be finite, never NaN.
test('empty inputs give finite numbers only', () => {
  const r = analyze({});
  assert.equal(r.monthlyPayment, 0);
  assert.equal(r.rows.length, 21);
  for (const row of r.rows) for (const v of Object.values(row)) assert.ok(Number.isFinite(v));
});
