/* node apps/s7_wahrscheinlichkeit/tasks.test.js – Wahrscheinlichkeiten durch vollständiges Abzählen geprüft. */
'use strict';
const assert = require('assert');
const pruefe = (t, z, n) => { assert.strictEqual(t.solution.z * n, z * t.solution.n, `${t.key}: ${JSON.stringify(t.solution)} statt ${z}/${n}`); return true; };
const E = { gerade: x => x % 2 === 0, durch3: x => x % 3 === 0, durch5: x => x % 5 === 0, prim: x => [2, 3, 5, 7, 11, 13, 17, 19, 23, 29].includes(x), ueber: (x, k) => x > k, quadrat: x => [1, 4, 9, 16, 25].includes(x) };
require('../../tests/uebung_test.js')(__dirname, {
  einmal: (t, d, level) => {
    if (level === 1) return pruefe(t, d.z, (t.data.bild.match(/<circle/g) || []).length);
    let z = 0; for (let x = 1; x <= d.n; x++) if (E[d.id](x, d.k) !== d.nicht) z++; return pruefe(t, z, d.n);
  },
  gegen: (t, d) => { const [a, b] = d.a, [c, e] = d.b; return pruefe(t, b * e - a * e - c * b, b * e); },
  zweimal: (t, d) => { let z = 0; for (const a of d.felder) for (const b of d.felder) if (d.s ? a + b === d.s : a === d.x && b === d.y) z++; return pruefe(t, z, d.felder.length ** 2); },
  ohne: (t, d) => {
    const topf = Array.from({ length: d.n }, (_, i) => (i < d.a ? 'a' : i < d.a + (d.b || 0) ? 'b' : 'c')); let z = 0;
    topf.forEach((x, i) => topf.forEach((y, j) => { if (i !== j && (d.beide ? x === 'a' && y === 'a' : (x === 'a' && y === 'b') || (x === 'b' && y === 'a'))) z++; }));
    return pruefe(t, z, d.n * (d.n - 1));
  }
});
