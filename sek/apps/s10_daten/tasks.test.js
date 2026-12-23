/* node apps/s10_daten/tasks.test.js – Lösungen aus den gezeichneten Werten nachgerechnet; Zeichnung und Daten werden verglichen. */
'use strict';
const assert = require('assert');
const an = (ps, x) => { const i = ps.findIndex((p, k) => k < ps.length - 1 && x >= p[0] && x <= ps[k + 1][0]), [p, q] = [ps[i], ps[i + 1]]; return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); };
require('../../tests/uebung_test.js')(__dirname, {
  saeulen: (t, d) => {
    const h = [...t.data.bild.matchAll(/class="da-saeule"[^>]* height="([\d.]+)"/g)].map(m => Number(m[1])), k = h.map((x, i) => x / Math.abs(d.w[i])); assert.ok(k.every(x => Math.abs(x / k[0] - 1) < 0.01), 'Säulenhöhe');
    return d.art === 'wert' ? d.w[d.a] : d.art === 'diff' ? Math.abs(d.w[d.a] - d.w[d.b]) : d.art === 'summe' ? d.w[d.a] + d.w[d.b] : d.w.filter(x => x > d.gr).length;
  },
  verlauf: (t, d) => {
    if (d.art === 'rate') return Math.abs(d.ende - d.start) / d.t;
    if (d.art === 'weiter') return (d.ziel - d.start) / ((d.ende - d.start) / d.t);
    const w = d.ps.map(p => p[1]), max = Math.max(...w);
    if (d.art === 'zeit') return d.ps.find(p => p[1] === max)[0];
    if (d.art === 'pause') { const i = w.findIndex((v, k) => v === w[k + 1]); return (d.ps[i + 1][0] - d.ps[i][0]) * 60; }
    return d.art === 'diff' ? max - Math.min(...w) : an(d.ps, d.x);
  },
  zuordnen: (t, d) => { const soll = [d.a, { voll: d.r, neu: d.r, leer: -d.r, gleich: 0 }[d.art]]; assert.strictEqual(new Set(d.misch.map(String)).size, d.misch.length); assert.ok(d.misch.length >= 3); return 'ABCD'[d.misch.findIndex(m => m[0] === soll[0] && m[1] === soll[1])]; },
  mittelwert: (t, d) => d.w.reduce((a, b) => a + b, 0) / d.w.length
});
