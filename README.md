# OSHA TRIR, DART, LTIR and Severity Rate calculator

[![test](https://github.com/blureshot/osha-trir-dart-rate-calc/actions/workflows/test.yml/badge.svg)](https://github.com/blureshot/osha-trir-dart-rate-calc/actions/workflows/test.yml)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/blureshot/osha-trir-dart-rate-calc)

**Open the page:** https://blureshot.github.io/osha-trir-dart-rate-calc/

Small, dependency-free calculator for the four OSHA incident rates that safety managers, EHS teams and contractor prequalification forms ask for. Browser page plus a Node CLI (`osha-rate`), MIT licensed.

| Rate | Formula | OSHA 300A columns |
|---|---|---|
| TRIR (Total Recordable Incident Rate) | recordable cases x 200,000 / hours worked | G + H + I + J |
| DART (Days Away, Restricted or Transferred) | DART cases x 200,000 / hours worked | H + I |
| LTIR (Lost Time Incident Rate) | days-away cases x 200,000 / hours worked | H |
| Severity Rate | days away from work x 200,000 / hours worked | K |

200,000 hours = 100 employees x 40 hours a week x 50 weeks, so every rate reads as cases per 100 full-time workers.

## Features

- All four rates from one set of 300A numbers.
- Hours from payroll, or an estimate from the average number of employees (employees x 2,000), flagged as an estimate.
- Checks that DART cases do not exceed recordable cases and that days-away cases do not exceed DART cases.
- Comparison with BLS Survey of Occupational Injuries and Illnesses averages for private industry, construction (NAICS 23), specialty trade contractors (238), manufacturing (31-33), transportation and warehousing (48-49) and health care (62).
- "TRIR target" helper: the largest number of recordable cases that keeps TRIR at or below a target for a given number of hours.
- The page has a Content Security Policy that blocks every network request.

## Command line

Node.js 18 or newer, nothing to install:

```
git clone https://github.com/blureshot/osha-trir-dart-rate-calc
cd osha-trir-dart-rate-calc

$ node bin/osha-rate.js --recordable 6 --dart 3 --lost 2 --days 25 --hours 400000 --industry construction
Hours: 400,000
TRIR 3.00  DART 1.50  LTIR 1.00  Severity 12.50
vs BLS Construction (NAICS 23, 2024):
  TRIR 3.00 vs 2.2: above average (+36%)
  DART 1.50 vs 1.3: above average (+15%)
  LTIR 1.00 vs 0.9: above average (+11%)

$ node bin/osha-rate.js --max-cases --target 2.0 --hours 300000
TRIR <= 2.0 at 300,000 hours: at most 3 recordable case(s)

$ node bin/osha-rate.js --recordable 1 --employees 50 --json
```

Industries for `--industry`: `private`, `construction`, `specialty`, `manufacturing`, `transport`, `health`. Exit code 1 on invalid input.

## Homebrew

```sh
brew install blureshot/tap/osha-trir-dart-rate-calc
osha-rate --help
```

## Docker

Public image (`node:20-alpine`, runs as a non-root user):

```sh
docker run --rm ghcr.io/blureshot/osha-trir-dart-rate-calc --recordable 6 --dart 3 --lost 2 --days 25 --hours 400000 --industry construction
docker run --rm ghcr.io/blureshot/osha-trir-dart-rate-calc --recordable 4 --employees 120 --json
```

## Library

```js
const o = require('./src/osha.js');
const r = o.calc({ recordable: 6, dart: 3, lostTime: 2, lostDays: 25, hours: 400000 });
// r.trir 3, r.dart 1.5, r.ltir 1, r.severity 12.5
o.compare(r, 'manufacturing');
```

## Benchmark source

BLS, Survey of Occupational Injuries and Illnesses: 2024 industry rate table (total recordable cases, DART and days-away rates per 100 full-time workers). The 2025 total recordable case rates from the BLS release of Nov 18, 2026 (USDL-26-1712) are kept in `BENCH[...].trc2025`. For transportation and health care no DART or days-away average is used. Check the current BLS tables before quoting a number in a bid or a safety report.

## Tests

```
node --test test/*.test.js
```

## Related

To see the public OSHA inspection, violation and penalty history of a contractor or supplier, look the company up on [OSHAVerify](https://oshaverify.com/?utm_source=github&utm_medium=readme&utm_campaign=osha-trir-dart-rate-calc).

## License

MIT
