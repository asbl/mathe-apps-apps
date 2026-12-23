/* node apps/s6_terme/tasks.test.js – Termwerte, Proben und Terme werden unabhängig nachgerechnet. */
'use strict';
const assert = require('assert');
/** Term der App mit Werten auswerten: „3x − 2y“, „(x − 4)^{2}“, „x : 2 + 3x“ */
const wert = (t, w) => {
  const js = t.replace(/−/g, '-').replace(/·/g, '*').replace(/ : /g, '/').replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)(?=[a-z(])/g, '$1*').replace(/\^\{(\d)\}/g, '**$1').replace(/-(?=[(xy])/g, '-1*').replace(/[a-z]/g, m => '(' + w[m] + ')');
  if (!/^[-+*/().\d\s]+$/.test(js)) throw new Error('Term: ' + js);
  return Function('return (' + js + ')')();
};
const nah = (a, b) => Math.abs(a - b) < 1e-9;
require('../../tests/uebung_test.js')(__dirname, {
  einsetzen: (t, d) => wert(t.data.term, d),
  rueckwaerts: (t, d, level) => { const [l, r] = t.data.term.split(' = '); const c = Number(r.replace('−', '-')); assert.ok(nah(wert(l, { x: t.solution, y: d.y }), c), t.data.term); return true; },
  folgen: (t, d) => {
    const s = d.f.slice(1).map((x, i) => x - d.f[i]), q = d.f.slice(1).map((x, i) => x / d.f[i]), je = (l, k) => l.every((x, i) => i < k || nah(x, l[i - k]));
    const zweite = s.slice(1).map((x, i) => x - s[i]);
    const ungerade = q.filter((_, i) => i % 2 === 0), gerade = s.filter((_, i) => i % 2 === 1);
    assert.ok(je(s, 1) || je(s, 2) || je(zweite, 1) || je(q, 1) || (je(ungerade, 1) && je(gerade, 1)), 'keine Regel: ' + d.f);
    return d.f[d.i];
  },
  aufstellen: (t, d) => {
    const x = 7.3, { k, b } = d, soll = { minus: k * x - b, plus: k * x + b, summe: (x + b) * k, differenz: (x - b) * k, von: b - k * x, quadratmal: k * x * x, malquadrat: (k * x) ** 2, malquadratdiff: (x - b) ** 2 * k, quadratsumme: (x + b) ** 2, prozentweniger: (x + 10 * b) * 0.8, haelfte: x / 2 + k * x }[d.id];
    for (const w of t.liste) assert.strictEqual(nah(wert(w, { x }), soll), w === t.solution, t.key + ' ' + w);
    return true;
  },
  figur: (t, d) => {
    const a = 1.7, soll = d.flaeche ? (d.b * d.h - d.p * d.q) * a * a : 2 * (d.b + d.h) * a;
    for (const w of t.liste) assert.strictEqual(nah(wert(w, { a }), soll), w === t.solution, t.key + ' ' + w);
    return true;
  }
});
