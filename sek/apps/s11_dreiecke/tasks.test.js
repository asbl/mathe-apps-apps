/* node apps/s11_dreiecke/tasks.test.js – Planfiguren, Schritte und Konstruierbarkeit unabhängig geprüft. */
'use strict';
const assert = require('assert');
const num = s => Number(s.replace(',', '.'));
require('../../tests/uebung_test.js')(__dirname, {
  planfigur: (t, d) => {
    const E = { α: 'A', β: 'B', γ: 'C' }, soll = [...t.data.text.matchAll(/([abcαβγ]) = /g)].map(m => E[m[1]] || m[1]).sort().join(), st = m => [...Object.keys(m.seiten), ...Object.keys(m.winkel)].sort().join();
    const treffer = d.misch.map((m, i) => (st(m) === soll ? '(' + (i + 1) + ')' : '')).filter(Boolean); assert.strictEqual(treffer.length, 1, t.key); return treffer[0];
  },
  schritt: (t, d) => {      // jeder angebotene Schritt wird gegen das wirkliche Dreieck geprüft; nur richtige Angaben dürfen richtig sein
    const B = Math.PI / 180, ga = 180 - d.al - d.be; assert.ok(Math.abs(d.c * Math.sin(d.al * B) / Math.sin(ga * B) - d.a) < 0.051 && Math.abs(d.c * Math.sin(d.be * B) / Math.sin(ga * B) - d.b) < 0.051);
    const passt = s => { let m; if ((m = s.match(/^Winkel . = (\d+)° bei ([AB])/))) return +m[1] === (m[2] === 'A' ? d.al : d.be); if ((m = s.match(/(?:um|Von) ([AB]) .*?([\d,]+) cm/))) return num(m[2]) === (m[1] === 'A' ? d.b : d.a); if ((m = s.match(/^β = (\d+)°/))) return +m[1] === d.be; return null; };
    assert.notStrictEqual(passt(t.solution), false, t.key + ': ' + t.solution);
    for (const s of t.liste) if (s !== t.solution) assert.notStrictEqual(passt(s), true, `${t.key}: Ablenker „${s}“ wäre auch richtig`);
    return true;
  },
  moeglich: (t, d) => {
    const so = d.seiten && d.seiten.slice().sort((a, b) => a - b);
    if (so) return so[0] + so[1] > so[2] ? 'ja' : 'nein, zwei Seiten sind zu kurz';
    if (d.winkel) return d.winkel.reduce((a, b) => a + b) === 180 ? 'ja' : 'nein, wegen der Winkelsumme';
    if (d.zwei) return d.zwei[0] + d.zwei[1] < 180 ? 'ja' : 'nein, wegen der Winkelsumme';
    return d.basis[0] === d.basis[1] ? 'ja' : 'nein, Seiten müssten gleich lang sein';
  }
});
