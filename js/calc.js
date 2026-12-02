// Rent vs buy: a year-by-year net worth race. Pure math, no DOM: unit-tested in Node.
// Both sides spend the same cash each year. The owner pays mortgage, tax, upkeep and insurance;
// the renter pays rent and invests whatever the owner spends above rent (or the owner invests the gap if renting costs more).
import { periodicRate, pmt, fv, clamp } from './fin.js';

const num = (v) => Math.max(0, Number(v) || 0);

/**
 * @param {object} inp percents in percent units (rate 4.39 = 4.39%); money in dollars
 * @returns {{monthlyPayment:number, loan:number, rows:object[], crossoverYear:number|null}}
 */
export function analyze(inp = {}) {
  const price = num(inp.price);
  const loan = price * (1 - clamp(num(inp.downPct) / 100, 0, 1));
  const down = price - loan;
  const closing = price * num(inp.closingPct) / 100;
  const amort = Math.max(1, Math.round(num(inp.amortYears) || 25));
  const years = clamp(Math.round(num(inp.years)) || 20, 1, 50);
  const i = periodicRate(num(inp.rate) / 100, 2, 12); // Canadian semi-annual compounding
  const m = pmt(i, amort * 12, loan);
  const tax = num(inp.taxPct) / 100, maint = num(inp.maintPct) / 100, ins = num(inp.insurance);
  const app = num(inp.appreciation) / 100, sell = num(inp.sellingPct) / 100;
  const rentUp = num(inp.rentIncrease) / 100, ret = num(inp.investReturn) / 100;

  // Balance after y full years. fv with a negative payment gives loan x growth less payments made.
  const balance = (y) => (y >= amort ? 0 : Math.max(0, fv(i, y * 12, -m, loan)));

  let ownerInv = 0, renterInv = down + closing; // renter starts with the cash the owner spent on the purchase
  const rows = [];
  for (let y = 0; y <= years; y++) {
    if (y > 0) {
      const home = price * (1 + app) ** y;
      const ownerCost = (y <= amort ? 12 * m : 0) + (tax + maint) * home + ins;
      const rent = num(inp.rent) * 12 * (1 + rentUp) ** (y - 1);
      const gap = ownerCost - rent; // > 0: renting is cheaper and the renter invests it
      ownerInv = ownerInv * (1 + ret) + Math.max(0, -gap);
      renterInv = renterInv * (1 + ret) + Math.max(0, gap);
    }
    const home = price * (1 + app) ** y;
    const ownerNW = home * (1 - sell) - balance(y) + ownerInv;
    rows.push({ year: y, home, balance: balance(y), owner: ownerNW, renter: renterInv });
  }

  // Earliest year from which owning stays ahead through the horizon; null if renting wins at the end.
  let crossoverYear = null;
  for (let k = rows.length - 1; k >= 0 && rows[k].owner >= rows[k].renter; k--) crossoverYear = rows[k].year;
  return { monthlyPayment: m, loan, rows, crossoverYear };
}
