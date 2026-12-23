/* node apps/s5_symmetrie/tasks.test.js – die berechnete Symmetrie wird gegen eine von Hand geprüfte Liste und die Muster per Spiegelung geprüft. */
'use strict';
const assert = require('assert');
// Figur: [Zahl der Symmetrieachsen, punktsymmetrisch] – von Hand bestimmt
const HAND = { dreieck: [3, 0], quadrat: [4, 1], rechteck: [2, 1], raute: [2, 1], parallelogramm: [0, 1], sechseck: [6, 1], fuenfeck: [5, 0], achteck: [8, 1], gleichschenklig: [1, 0], drachen: [1, 0], trapez: [1, 0], schief: [0, 0], pfeil: [1, 0], doppelpfeil: [2, 1],
  stern5: [5, 0], stern4: [4, 1], stern6: [6, 1], plus: [4, 1], blitz: [0, 1], haus: [1, 0], treppe: [1, 0], ecke: [0, 0], haken: [0, 0], propeller: [2, 1], windrad: [0, 0], prozent: [0, 1], einfahrt: [2, 1], brille: [2, 1], ampel: [1, 0], schild: [1, 0], schleife: [2, 1],
  wuerfel5: [4, 1], wuerfel2: [2, 1], wuerfel3: [2, 1], wuerfel6: [2, 1], A: [1, 0], E: [1, 0], F: [0, 0], H: [2, 1], K: [1, 0], M: [1, 0], N: [0, 1], T: [1, 0], V: [1, 0], X: [2, 1], Y: [1, 0], Z: [0, 1] };
const F = { achse: ([a]) => a > 0, punkt: ([, p]) => !!p, eine: ([a]) => a === 1, mehr: ([a]) => a > 1, mehrzwei: ([a]) => a > 2, nurpunkt: ([a, p]) => !a && !!p, beides: ([a, p]) => a > 0 && !!p };
require('../../tests/uebung_test.js')(__dirname, {
  achsen: (t, d) => HAND[d.n][0],
  einordnen: (t, d) => { const [a, p] = HAND[d.n]; return a && p ? 'achsen- und punktsymmetrisch' : a ? 'nur achsensymmetrisch' : p ? 'nur punktsymmetrisch' : 'keine Symmetrie'; },
  auswahl: (t, d) => d.ns.map((n, i) => (F[d.q](HAND[n]) ? i + 1 : 0)).filter(Boolean),
  muster: (t, d) => {
    const alle = new Set([...d.voll, ...t.solution]), n = d.n, p = { senkrecht: (x, y) => [n - 1 - x, y], waagrecht: (x, y) => [x, n - 1 - y], diagonal: (x, y) => [y, x], punkt: (x, y) => [n - 1 - x, n - 1 - y] }[d.achse];
    for (const i of alle) { const [x, y] = p(i % n, Math.floor(i / n)); assert.ok(alle.has(y * n + x), 'nicht symmetrisch: ' + t.key); }
    for (const i of t.solution) { assert.ok(!d.voll.includes(i)); const [x, y] = p(i % n, Math.floor(i / n)); assert.ok(d.voll.includes(y * n + x), 'Kästchen nicht erzwungen'); }
    return true;
  }
}, (LA, test) => test('berechnete Symmetrie stimmt mit der Handliste überein', () => {
  assert.deepStrictEqual(Object.keys(LA.app.FIG).sort(), Object.keys(HAND).sort());
  for (const n in HAND) assert.deepStrictEqual([LA.app.SYM[n].achsen.length, LA.app.SYM[n].punkt ? 1 : 0], HAND[n], n);
}));
