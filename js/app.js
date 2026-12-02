// UI wiring for Rent vs Buy. All math lives in calc.js.
import { $, money, num, readForm, onInput, kpis, table, ready } from './ui.js';
import { lineChart } from './chart.js';
import { analyze } from './calc.js';

function render() {
  const r = analyze(readForm($('#inputs')));
  const last = r.rows[r.rows.length - 1];
  const cross = r.crossoverYear;

  kpis($('#kpis'), [
    { label: `Owner net worth, year ${last.year}`, value: money(last.owner, 0), tone: 'main' },
    { label: `Renter net worth, year ${last.year}`, value: money(last.renter, 0) },
    { label: 'Monthly mortgage payment', value: money(r.monthlyPayment, 0) },
    { label: 'Owning pulls ahead', value: cross === null ? 'Not in horizon' : cross === 0 ? 'From the start' : `Year ${cross}` },
  ]);

  $('#verdict').textContent = cross === null
    ? `Renting and investing leads at year ${last.year}, by ${money(last.renter - last.owner, 0)}. Owning does not catch up within this horizon.`
    : cross === 0
      ? `Owning is ahead from the start, by ${money(last.owner - last.renter, 0)} at year ${last.year}.`
      : `Owning overtakes renting in year ${cross} and stays ahead through year ${last.year}.`;

  table($('#table'), ['Year', 'Home value', 'Mortgage balance', 'Owner net worth', 'Renter net worth'],
    r.rows.map((x) => [num(x.year), money(x.home, 0), money(x.balance, 0), money(x.owner, 0), money(x.renter, 0)]),
    { num: [0, 1, 2, 3, 4], tall: true, highlight: cross === null ? [] : [cross] });

  lineChart($('#chart'), {
    labels: r.rows.map((x) => String(x.year)),
    series: [
      { name: 'Owner', data: r.rows.map((x) => x.owner) },
      { name: 'Renter', data: r.rows.map((x) => x.renter) },
    ],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
