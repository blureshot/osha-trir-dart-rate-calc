/* OSHA incident rates: TRIR, DART, LTIR and Severity Rate. No dependencies, works in Node and in the browser. */
(function (root) {
  'use strict';
  var BASE = 200000; // 100 full-time workers x 40 hours x 50 weeks
  var HOURS_PER_FTE = 2000;

  // BLS Survey of Occupational Injuries and Illnesses, rates per 100 full-time workers.
  // trc, dart, dafw = 2024 industry rate table; trc2025 = 2025 news release (USDL-26-1712, Nov 18, 2026).
  // null = not used here.
  var BENCH = {
    private: { name: 'All private industry', naics: '-', trc: 2.3, dart: 1.4, dafw: 0.8, trc2025: 2.3 },
    construction: { name: 'Construction', naics: '23', trc: 2.2, dart: 1.3, dafw: 0.9, trc2025: 2.0 },
    specialty: { name: 'Specialty trade contractors', naics: '238', trc: 2.3, dart: 1.4, dafw: 1.0, trc2025: null },
    manufacturing: { name: 'Manufacturing', naics: '31-33', trc: 2.7, dart: 1.7, dafw: 0.8, trc2025: 2.5 },
    transport: { name: 'Transportation and warehousing', naics: '48-49', trc: 4.4, dart: null, dafw: null, trc2025: 4.4 },
    health: { name: 'Health care and social assistance', naics: '62', trc: 3.4, dart: null, dafw: null, trc2025: 3.2 }
  };

  function num(v) {
    if (v === undefined || v === null || v === '') return NaN;
    return typeof v === 'number' ? v : Number(String(v).replace(/[, _]/g, ''));
  }

  function rate(cases, hours, base) {
    var c = num(cases), h = num(hours);
    if (!(h > 0) || !(c >= 0)) return NaN;
    return c * (base || BASE) / h;
  }

  function round(v, d) {
    if (!isFinite(v)) return v;
    var m = Math.pow(10, d === undefined ? 2 : d);
    return Math.round(v * m) / m;
  }

  /* input: { recordable, dart, lostTime, lostDays, hours, employees }
     hours wins; if missing, hours = employees x 2,000 (estimate, flagged). */
  function calc(input) {
    var i = input || {}, errors = [], warnings = [];
    var hours = num(i.hours), estimated = false;
    if (!(hours > 0) && num(i.employees) > 0) { hours = num(i.employees) * HOURS_PER_FTE; estimated = true; }
    if (!(hours > 0)) errors.push('Total hours worked must be greater than 0 (or give the average number of employees).');
    var rec = num(i.recordable), dart = num(i.dart || 0), lt = num(i.lostTime || 0), days = num(i.lostDays || 0);
    [['recordable', rec], ['dart', dart], ['lostTime', lt], ['lostDays', days]].forEach(function (p) {
      if (!(p[1] >= 0)) errors.push(p[0] + ' must be a number 0 or greater.');
      else if (p[0] !== 'lostDays' && Math.floor(p[1]) !== p[1]) errors.push(p[0] + ' must be a whole number of cases.');
    });
    if (dart > rec) errors.push('DART cases cannot exceed total recordable cases.');
    if (lt > dart) errors.push('Lost-time (days away) cases are part of DART cases, so they cannot exceed them.');
    if (days > 0 && lt === 0) warnings.push('Lost workdays are entered but there are 0 days-away cases.');
    if (estimated) warnings.push('Hours estimated as employees x 2,000. Use actual hours from payroll for the OSHA 300A.');
    var ok = !errors.length;
    return {
      ok: ok, errors: errors, warnings: warnings, hours: hours, hoursEstimated: estimated,
      trir: ok ? rate(rec, hours) : NaN,
      dart: ok ? rate(dart, hours) : NaN,
      ltir: ok ? rate(lt, hours) : NaN,
      severity: ok ? rate(days, hours) : NaN
    };
  }

  /* Compare a result with a BLS industry. Returns per-rate { value, avg, diffPct, verdict }. */
  function compare(result, industry) {
    var b = BENCH[industry];
    if (!b) throw new Error('Unknown industry: ' + industry + '. Use one of: ' + Object.keys(BENCH).join(', '));
    function one(v, avg) {
      if (!isFinite(v) || avg === null) return { value: v, avg: avg, diffPct: null, verdict: 'no BLS average' };
      var d = avg ? (v - avg) / avg * 100 : null;
      var verdict = v < avg ? 'below average' : v > avg ? 'above average' : 'at average';
      return { value: v, avg: avg, diffPct: d === null ? null : round(d, 0), verdict: verdict };
    }
    return { industry: b.name, naics: b.naics, trir: one(result.trir, b.trc), dart: one(result.dart, b.dart), ltir: one(result.ltir, b.dafw) };
  }

  /* How many recordable cases keep TRIR at or below a target for given hours. */
  function maxCasesFor(target, hours) {
    var h = num(hours), t = num(target);
    if (!(h > 0) || !(t >= 0)) return NaN;
    return Math.floor(t * h / BASE + 1e-9);
  }

  var api = { BASE: BASE, HOURS_PER_FTE: HOURS_PER_FTE, BENCH: BENCH, rate: rate, calc: calc, compare: compare, maxCasesFor: maxCasesFor, round: round };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.OshaRate = api;
})(this);
