'use strict';
const test = require('node:test');
const assert = require('node:assert');
const o = require('../src/osha.js');

test('TRIR formula: cases x 200,000 / hours', () => {
  assert.strictEqual(o.rate(4, 200000), 4);
  assert.strictEqual(o.rate(3, 120000), 5);
  assert.ok(Number.isNaN(o.rate(1, 0)));
});

test('calc returns all four rates', () => {
  const r = o.calc({ recordable: 6, dart: 3, lostTime: 2, lostDays: 25, hours: 400000 });
  assert.ok(r.ok);
  assert.strictEqual(r.trir, 3);
  assert.strictEqual(r.dart, 1.5);
  assert.strictEqual(r.ltir, 1);
  assert.strictEqual(r.severity, 12.5);
});

test('hours estimated from employees', () => {
  const r = o.calc({ recordable: 1, employees: 50 });
  assert.strictEqual(r.hours, 100000);
  assert.strictEqual(r.hoursEstimated, true);
  assert.strictEqual(r.trir, 2);
  assert.ok(r.warnings.length);
});

test('DART cannot exceed recordable, lost time cannot exceed DART', () => {
  assert.ok(!o.calc({ recordable: 1, dart: 2, hours: 1000 }).ok);
  assert.ok(!o.calc({ recordable: 3, dart: 1, lostTime: 2, hours: 1000 }).ok);
  assert.ok(!o.calc({ recordable: 1.5, hours: 1000 }).ok);
  assert.ok(!o.calc({ recordable: 1 }).ok);
});

test('accepts strings with thousands separators', () => {
  const r = o.calc({ recordable: '2', hours: '100,000' });
  assert.strictEqual(r.trir, 4);
});

test('compare with BLS construction', () => {
  const c = o.compare(o.calc({ recordable: 2, dart: 1, lostTime: 1, hours: 200000 }), 'construction');
  assert.strictEqual(c.trir.avg, 2.2);
  assert.strictEqual(c.trir.verdict, 'below average');
  assert.strictEqual(c.trir.diffPct, -9);
  assert.strictEqual(c.dart.verdict, 'below average');
  assert.strictEqual(c.ltir.verdict, 'above average');
  assert.throws(() => o.compare({}, 'mining'));
});

test('no DART average for transport', () => {
  const c = o.compare(o.calc({ recordable: 2, dart: 1, hours: 100000 }), 'transport');
  assert.strictEqual(c.dart.verdict, 'no BLS average');
});

test('max cases for a TRIR target', () => {
  assert.strictEqual(o.maxCasesFor(2.0, 300000), 3);
  assert.strictEqual(o.maxCasesFor(2.2, 1000000), 11);
});
