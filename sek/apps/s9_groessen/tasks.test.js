/* node apps/s9_groessen/tasks.test.js – unabhängig nachgerechnet, Zeiten in Minuten. */
'use strict';
const F = { mm: 0.001, cm: 0.01, m: 1, km: 1000, mg: 0.001, g: 1, kg: 1000, t: 1e6, s: 1, min: 60, h: 3600 };
const uhr = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
// Flächeneinheiten in m², unabhängig von der App angegeben
const A = { 'mm²': 1e-6, 'cm²': 1e-4, 'dm²': 1e-2, 'm²': 1, a: 100, ha: 1e4, 'km²': 1e6 };
const DING = { nadel: 'mm²', linse: 'mm²', nagel: 'cm²', marke: 'cm²', handy: 'cm²', hand: 'dm²', heft: 'dm²', platz: 'dm²', tuer: 'm²', zimmer: 'm²', turnhalle: 'm²', bauplatz: 'a', schulhof: 'a', feld: 'ha', wald: 'ha', stadt: 'km²', hessen: 'km²' };
require('../../tests/uebung_test.js')(__dirname, {
  flverstehen: (t, d) => d.art === 'raster' ? (t.data.bild.match(/class="ub-v"/g) || []).length : d.art === 'ding' ? DING[d.o] : Math.round(d.a * F[d.gr === 'dm' ? 'cm' : d.gr] * (d.gr === 'dm' ? 10 : 1) / F[d.kl === 'dm' ? 'cm' : d.kl] / (d.kl === 'dm' ? 10 : 1)) * d.b,
  flumwandeln: (t, d) => { const q = A[d.gr] / A[d.kl]; return Math.round((d.runter ? d.gross * q : d.gross) * 1e6) / 1e6; },
  flvergleichen: (t, d) => { const a = d.gross * A[d.gr], b = d.klein * A[d.kl], x = Math.abs(a - b) <= 1e-9 * Math.max(a, b) ? 0 : (a - b) * (d.links ? 1 : -1); return x > 0 ? '>' : x < 0 ? '<' : '='; },
  umwandeln: (t, d) => d.v, ergaenzen: (t, d) => d.v,
  vergleichen: (t, d) => { const a = d.gross * F[d.gr], b = d.klein * F[d.kl], x = Math.abs(a - b) < 1e-9 ? 0 : (a - b) * (d.links ? 1 : -1); return x > 0 ? '>' : x < 0 ? '<' : '='; },
  zeit: (t, d) => { if (t.typ === 'zahl') { const [a, b] = t.data.text.match(/\d+:\d\d/g).map(uhr); return b - a; } const z = uhr(t.solution); if (z !== (d.hin ? d.start + d.d : d.start - d.d)) throw new Error(t.key); return true; },
  runden: (t, d) => { const s = Math.round(d.n * 10000), e = Math.round(d.st * 10000); return (Math.floor(s / e) + (s % e * 2 >= e ? 1 : 0)) * e / 10000; }
});
