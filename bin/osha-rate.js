#!/usr/bin/env node
'use strict';
const o = require('../src/osha.js');
const HELP = `osha-rate: OSHA TRIR, DART, LTIR and Severity Rate (cases x 200,000 / hours)

Usage:
  osha-rate --recordable N --hours H [--dart N] [--lost N] [--days N] [--industry ID] [--json]
  osha-rate --recordable N --employees E ...     (hours estimated as E x 2,000)
  osha-rate --max-cases --target 2.0 --hours H   (largest case count that keeps TRIR <= target)

Options:
  --recordable  total recordable cases (OSHA 300A, columns G+H+I+J)
  --dart        days away + job transfer or restriction cases (H+I)
  --lost        days-away-from-work cases (H)
  --days        days away from work (K), for the Severity Rate
  --hours       total hours worked by all employees in the year
  --industry    ${Object.keys(o.BENCH).join(', ')} (BLS SOII averages)
  --json        print JSON`;

function parse(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) continue;
    const key = k.slice(2), nx = argv[i + 1];
    if (nx === undefined || nx.startsWith('--')) a[key] = true; else { a[key] = nx; i++; }
  }
  return a;
}
const f = (v) => (isFinite(v) ? v.toFixed(2) : '-');

function main(argv) {
  const a = parse(argv);
  if (a.help || a.h || argv.length === 0) { console.log(HELP); return 0; }
  if (a['max-cases']) {
    const n = o.maxCasesFor(a.target, a.hours);
    if (!isFinite(n)) { console.error('Need --target and --hours > 0'); return 2; }
    console.log(`TRIR <= ${a.target} at ${Number(a.hours).toLocaleString('en-US')} hours: at most ${n} recordable case(s)`);
    return 0;
  }
  const r = o.calc({ recordable: a.recordable, dart: a.dart, lostTime: a.lost, lostDays: a.days, hours: a.hours, employees: a.employees });
  let cmp = null;
  if (r.ok && a.industry) {
    try { cmp = o.compare(r, a.industry); } catch (e) { console.error(e.message); return 2; }
  }
  if (a.json) { console.log(JSON.stringify(Object.assign({}, r, { compare: cmp }), null, 2)); return r.ok ? 0 : 1; }
  if (!r.ok) { r.errors.forEach((e) => console.error('error: ' + e)); return 1; }
  console.log(`Hours: ${Math.round(r.hours).toLocaleString('en-US')}${r.hoursEstimated ? ' (estimated)' : ''}`);
  console.log(`TRIR ${f(r.trir)}  DART ${f(r.dart)}  LTIR ${f(r.ltir)}  Severity ${f(r.severity)}`);
  if (cmp) {
    console.log(`vs BLS ${cmp.industry} (NAICS ${cmp.naics}, 2024):`);
    for (const k of ['trir', 'dart', 'ltir']) {
      const c = cmp[k];
      console.log(`  ${k.toUpperCase()} ${f(c.value)} vs ${c.avg === null ? '-' : c.avg.toFixed(1)}: ${c.verdict}${c.diffPct === null ? '' : ` (${c.diffPct > 0 ? '+' : ''}${c.diffPct}%)`}`);
    }
  }
  r.warnings.forEach((w) => console.log('note: ' + w));
  return 0;
}
if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { main, parse };
