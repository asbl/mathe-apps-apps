/* node apps/s9_groessen/tasks.test.js – unabhängig nachgerechnet, Zeiten in Minuten. */
'use strict';
const F = { mm: 0.001, cm: 0.01, m: 1, km: 1000, mg: 0.001, g: 1, kg: 1000, t: 1e6, s: 1, min: 60, h: 3600 };
const uhr = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
require('../../tests/uebung_test.js')(__dirname, {
  umwandeln: (t, d) => d.v, ergaenzen: (t, d) => d.v,
  vergleichen: (t, d) => { const a = d.gross * F[d.gr], b = d.klein * F[d.kl], x = Math.abs(a - b) < 1e-9 ? 0 : (a - b) * (d.links ? 1 : -1); return x > 0 ? '>' : x < 0 ? '<' : '='; },
  zeit: (t, d) => { if (t.typ === 'zahl') { const [a, b] = t.data.text.match(/\d+:\d\d/g).map(uhr); return b - a; } const z = uhr(t.solution); if (z !== (d.hin ? d.start + d.d : d.start - d.d)) throw new Error(t.key); return true; },
  runden: (t, d) => { const s = Math.round(d.n * 10000), e = Math.round(d.st * 10000); return (Math.floor(s / e) + (s % e * 2 >= e ? 1 : 0)) * e / 10000; }
});
