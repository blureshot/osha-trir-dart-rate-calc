(function () {
  'use strict';
  var o = window.OshaRate, $ = function (id) { return document.getElementById(id); };
  var sel = $('ind');
  Object.keys(o.BENCH).forEach(function (k) {
    var opt = document.createElement('option');
    opt.value = k; opt.textContent = o.BENCH[k].name + ' (NAICS ' + o.BENCH[k].naics + ')';
    sel.appendChild(opt);
  });
  sel.value = 'construction';
  function f(v) { return isFinite(v) ? v.toFixed(2) : '-'; }
  function show(id, c) {
    var el = $(id), txt = f(c.value);
    if (c.avg !== null && isFinite(c.value)) txt += ' (BLS ' + c.avg.toFixed(1) + ', ' + c.verdict + (c.diffPct === null ? '' : ', ' + (c.diffPct > 0 ? '+' : '') + c.diffPct + '%') + ')';
    el.textContent = txt;
    el.className = c.avg === null || !isFinite(c.value) ? '' : c.value > c.avg ? 'bad' : 'good';
  }
  function run() {
    var r = o.calc({ recordable: $('rec').value, dart: $('dart').value, lostTime: $('lt').value, lostDays: $('days').value, hours: $('hours').value, employees: $('emp').value });
    var msg = $('msg');
    if (!r.ok) {
      ['r-trir', 'r-dart', 'r-ltir', 'r-sev'].forEach(function (id) { $(id).textContent = '-'; $(id).className = ''; });
      msg.textContent = r.errors.join(' '); msg.className = 'msg bad';
    } else {
      var c = o.compare(r, sel.value);
      show('r-trir', c.trir); show('r-dart', c.dart); show('r-ltir', c.ltir);
      $('r-sev').textContent = f(r.severity);
      msg.textContent = 'Hours: ' + Math.round(r.hours).toLocaleString('en-US') + (r.warnings.length ? '. ' + r.warnings.join(' ') : '');
      msg.className = 'msg';
    }
    var n = o.maxCasesFor($('target').value, r.hours);
    $('maxc').textContent = isFinite(n) ? 'At ' + Math.round(r.hours).toLocaleString('en-US') + ' hours, TRIR stays at or below ' + $('target').value + ' with at most ' + n + ' recordable case(s).' : '';
  }
  document.querySelectorAll('input,select').forEach(function (el) { el.addEventListener('input', run); });
  run();
})();
