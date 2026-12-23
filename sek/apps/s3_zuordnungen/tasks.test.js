/* node apps/s3_zuordnungen/tasks.test.js – Lösungen aus Text oder Tabelle unabhängig nachgerechnet. */
'use strict';
const num = s => Number(String(s).replace(/[  ]/g, '').replace(',', '.'));
const zahlen = s => [...s.replace(/[  ]/g, '').matchAll(/\d+(?:,\d+)?/g)].map(m => num(m[0]));
const nah = (a, b) => Math.abs(a - b) < 1e-6;
require('../../tests/uebung_test.js')(__dirname, {
  proportional: (t, d, level) => {
    const z = zahlen(t.data.text), q = zahlen(t.prompt);
    if (level === 3) return /Prozent|%/.test(t.prompt) ? z[0] * q[0] / 100 / z[1] : z[0] - z[1] * q[0];
    const cent = x => Math.round(x * 100) / 100;
    return z.length === 3 ? cent(z[2] / z[1] * z[0]) : cent(z[1] / z[0] * q[0]);
  },
  antiproportional: (t, d, level) => { const z = zahlen(t.data.text); return level === 2 ? z[0] * z[1] / z[2] : z[2] * z[0] * z[1] / z[3]; },
  tabelle: (t, d) => {
    const [x, y] = t.data.tabelle.map(r => r.slice(1)), i = [0, 1, 2].find(k => x[k] === '?' || y[k] === '?'), a = x.map(num), b = y.map(num);
    if (d.anti) { if (!nah(a[0] * b[0], a[1] * b[1])) throw new Error('kein festes Produkt'); return a[0] * b[0] / (x[i] === '?' ? b[i] : a[i]); }
    if (!nah(b[0] / a[0], b[1] / a[1])) throw new Error('kein fester Quotient');
    return x[i] === '?' ? b[i] * a[0] / b[0] : a[i] * b[0] / a[0];
  },
  erkennen: (t, d, level) => {
    if (level === 1) return { prop: 'proportional', anti: 'antiproportional', keine: 'keines von beiden' }[d.art];
    const [a, b] = t.data.tabelle.map(r => r.slice(1).map(num)), gleich = f => f(0) > 0 && nah(f(0), f(1)) && nah(f(1), f(2));
    return gleich(i => b[i] / a[i]) ? 'proportional' : gleich(i => b[i] * a[i]) ? 'antiproportional' : 'keines von beiden';
  },
  verhaeltnis: (t, d) => d.v,
  tempo: (t, d, level) => { if (level === 3) return d.v; const [s, m] = zahlen(t.data.text); return s * 60 / m; }
});
