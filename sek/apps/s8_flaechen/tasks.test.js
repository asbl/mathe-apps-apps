/* node apps/s8_flaechen/tasks.test.js – zweiter Rechenweg je Aufgabe; Kästchenfiguren und Koordinaten werden ausgezählt. */
'use strict';
const v = (t, d) => d.v;
require('../../tests/uebung_test.js')(__dirname, {
  rechteck: v, dreieck: v, koerper: v,
  zusammen: (t, d, level) => {
    if (level > 1) return d.v;
    const z = new Set(d.zellen.map(String)); if (d.fl) return z.size;
    let innen = 0; for (const [x, y] of d.zellen) { if (z.has(`${x + 1},${y}`)) innen++; if (z.has(`${x},${y + 1}`)) innen++; } return 4 * z.size - 2 * innen;
  },
  koordinaten: (t, { ps }) => {      // Satz von Pick
    const ggt = (a, b) => (b ? ggt(b, a % b) : Math.abs(a)); let rand = 0, innen = 0;
    ps.forEach((p, i) => { const q = ps[(i + 1) % ps.length]; rand += ggt(q[0] - p[0], q[1] - p[1]); });
    for (let x = 0; x <= 8; x++) for (let y = 0; y <= 5; y++) { const s = ps.map((p, i) => { const q = ps[(i + 1) % ps.length]; return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); }); if (s.every(k => k > 0) || s.every(k => k < 0)) innen++; }
    return innen + rand / 2 - 1;
  }
});
