# Rent vs Buy

A year-by-year net worth race between owning and renting-and-investing.

**Live demo: [essa-shakeel.github.io/rent-vs-buy/](https://essa-shakeel.github.io/rent-vs-buy/)**

[![Rent vs Buy screenshot](assets/preview.png)](https://essa-shakeel.github.io/rent-vs-buy/)

[![tests](https://github.com/Essa-Shakeel/rent-vs-buy/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/rent-vs-buy/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #23 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Housing & Real Estate.

## Features

- Year-by-year net worth for an owner and a renter who invests the difference
- Canadian semi-annual compounding on the mortgage payment
- Property tax, upkeep, insurance, closing and selling costs all included
- Crossover year: the first year owning stays ahead through the horizon
- Yearly table and chart, runs in your browser with nothing sent anywhere

## How it works

Owner net worth is `price x (1 + appreciation)^year x (1 - selling cost) - mortgage balance`, plus anything the owner invests. Renter net worth is the down payment and closing costs invested, plus each year's gap between owner costs and rent, grown at the investment return. The cheaper side invests the gap.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/rent-vs-buy.git
cd rent-vs-buy
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions. Government rates and limits change. They are editable in the tool, so verify them for the current year.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
