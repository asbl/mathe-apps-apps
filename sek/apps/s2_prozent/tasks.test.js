/* node apps/s2_prozent/tasks.test.js – Lösungen aus den Angaben im Aufgabentext bzw. in der Zeichnung unabhängig nachgerechnet. */
'use strict';
const zahlen = s => [...s.replace(/[  ]/g, '').matchAll(/\d+(?:,\d+)?/g)].map(m => Number(m[0].replace(',', '.')));
require('../../tests/uebung_test.js')(__dirname, {
  anteil: (t, d, level) => {
    const grau = (t.data.bild.match(/"ub-v"/g) || []).length, alle = grau + (t.data.bild.match(/"ub-leer"/g) || []).length;
    return level === 3 ? alle * zahlen(t.prompt)[0] / 100 : level === 2 ? grau / alle * 100 : { z: grau, n: alle };
  },
  prozentwert: (t, d, level) => {
    const z = zahlen(t.data.text).filter(x => !(level === 1 && x === 14 && /jünger/.test(t.data.text)));
    if (level === 1) return z[0] * z[1] / 100;
    if (level === 2) return z[0] * (1 + (/billiger|Rabatt|gesenkt|sparst/.test(t.data.text) ? -1 : 1) * z[1] / 100);
    return z[0] * (1 - z[1] / 100) * (1 + (/steigt/.test(t.data.text) ? 1 : -1) * z[2] / 100);
  },
  prozentsatz: (t, d, level) => {
    const z = zahlen(t.data.text);
    if (level === 1) return Math.min(...z) / Math.max(...z) * 100;
    if (level === 2) return Math.abs(z[1] - z[0]) / z[0] * 100;
    return Math.abs(z[1] - z[0]) / (/teurer/.test(t.prompt) ? z[0] : z[1]) * 100;
  },
  bruchteil: (t, d) => d.v,
  grundwert: (t, d, level) => {
    const z = zahlen(t.data.text);
    if (level < 3) return z[0] / z[1] * 100;
    const p = Number(t.data.text.match(/(\d+) %/)[1]), N = Number(t.data.text.replace(/ /g, '').match(/([\d,]+) €/)[1].replace(',', '.'));
    return N / (1 + (/stieg|teurer|Erhöhung/.test(t.data.text) ? p : -p) / 100);
  }
});
