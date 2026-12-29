'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { execFileSync, spawnSync } = require('node:child_process');
const path = require('node:path');
const bin = path.join(__dirname, '..', 'bin', 'osha-rate.js');

test('cli prints rates and comparison', () => {
  const out = execFileSync(process.execPath, [bin, '--recordable', '6', '--dart', '3', '--lost', '2', '--days', '25', '--hours', '400000', '--industry', 'construction']).toString();
  assert.match(out, /TRIR 3\.00 {2}DART 1\.50 {2}LTIR 1\.00 {2}Severity 12\.50/);
  assert.match(out, /TRIR 3\.00 vs 2\.2: above average \(\+36%\)/);
});

test('cli json', () => {
  const out = execFileSync(process.execPath, [bin, '--recordable', '1', '--employees', '50', '--json']).toString();
  const j = JSON.parse(out);
  assert.strictEqual(j.trir, 2);
  assert.strictEqual(j.hoursEstimated, true);
});

test('cli exits 1 on invalid input', () => {
  const r = spawnSync(process.execPath, [bin, '--recordable', '1', '--dart', '3', '--hours', '1000']);
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr.toString(), /DART cases cannot exceed/);
});

test('cli max cases', () => {
  const out = execFileSync(process.execPath, [bin, '--max-cases', '--target', '2.0', '--hours', '300000']).toString();
  assert.match(out, /at most 3 recordable/);
});
