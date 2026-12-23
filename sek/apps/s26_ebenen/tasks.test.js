/* Aufgaben- und Prüftests für S26 Ebenen: node apps/s26_ebenen/tasks.test.js
   Unabhängige Referenz: Punkte durch Einsetzen in die Gleichungen, Abstand und Spiegelpunkt durch Absuchen von Punkten der Ebene. */
'use strict';
const assert = require('assert');
const path = require('path');
let root = path.join(__dirname, '..', '..');
if (!require('fs').existsSync(path.join(root, 'core', 'texts.json'))) root = process.env.LA_ENGINE || path.join(__dirname, '..', '..', '..', '..', 'engines', 'sek');
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js', 'inputs.js'].forEach(f => require(path.join(root, 'core', f)));
for (const c of manifest.components) require(path.join(root, 'core', 'components', c + '.js'));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes, { eText, werte } = LA.app._test, num = LA.raum.num;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const gesehen = new Set(), nah = (a, b) => Math.abs(a - b) < 1e-9;
const falsch = (modus, t, ans, code) => {
  const c = M[modus].check(t, ans);
  assert.ok(!c.ok, modus + ' akzeptiert falsch: ' + JSON.stringify(ans) + ' bei ' + t.key);
  assert.ok(manifest.errorCodes[c.errorCode] && c.tip && !/[{}]|undefined|tip\./.test(c.tip), c.errorCode + ': ' + c.tip);
  assert.strictEqual(c.errorCode, code, modus + ' ' + t.key + ' ' + JSON.stringify(ans));
  gesehen.add(c.errorCode);
};
const inE = (d, p) => nah(d.n[0] * p[0] + d.n[1] * p[1] + d.n[2] * p[2], d.d), auf = (d, r) => d.A.map((a, i) => a + r * d.u[i]);
const abst = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
/** kürzeste Strecke von P zur Ebene: in zwei Koordinaten schrittweise verfeinert suchen, dritte aus der Gleichung */
function naechster(d) {
  const k = [0, 1, 2].reduce((a, b) => (Math.abs(d.n[b]) > Math.abs(d.n[a]) ? b : a)), [i, j] = [0, 1, 2].filter(x => x !== k);
  let m = [d.P[i], d.P[j]], best = null;
  for (let s = 4; s > 1e-7; s /= 1.6) { let neu = best; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const q = []; q[i] = m[0] + a * s; q[j] = m[1] + b * s; q[k] = (d.d - d.n[i] * q[i] - d.n[j] * q[j]) / d.n[k]; const l = abst(q, d.P); if (!neu || l < neu.l) neu = { q, l }; } best = neu; m = [best.q[i], best.q[j]]; }
  return best;
}
const TEXT = /[{}]|undefined|NaN|\[object|^\w+\.(p|h1|h2|ok)/;
function richtig(d) {
  const ganz = p => assert.ok(p.every(Number.isInteger), JSON.stringify(d));
  if (['normal', 'lot', 'drei', 'param'].includes(d.art)) { assert.ok(inE(d, d.A)); if (d.v2 && d.B) assert.ok(inE(d, d.B) && inE(d, d.C)); }
  if (d.art === 'achsen') d.S.forEach((s, i) => assert.ok(inE(d, [0, 1, 2].map(j => (i === j ? s : 0)))));
  if (d.art === 'koord') { assert.ok(inE(d, d.P)); ganz(d.P); }
  if (d.art === 'g' || d.art === 'durch') { assert.ok(inE(d, d.S) && abst(auf(d, d.r), d.S) < 1e-9 && !inE(d, auf(d, d.r + 1))); ganz(d.S); }
  if (d.art === 'lage') { const z = [inE(d, auf(d, 0)), inE(d, auf(d, 1)), inE(d, auf(d, -2.5))], a = r => d.n.reduce((s, x, i) => s + x * auf(d, r)[i], 0); assert.strictEqual(d.lage, z.every(Boolean) ? 'drin' : nah(a(0), a(1)) ? 'parallel' : 'schnitt'); }
  if (d.art === 'abstand' || d.art === 'spiegel') { const b = naechster(d); assert.ok(Math.abs(b.l - d.abst) < 1e-4, 'Abstand'); assert.ok(abst(b.q, d.F) < 1e-2 && abst(d.F, d.P.map((x, i) => (x + d.Q[i]) / 2)) < 1e-9, 'Mitte'); ganz(d.Q); }
}

for (const mode of manifest.modes) for (const level of mode.levels) test(`${mode.id} Stufe ${level}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 23 + mode.id.length), keys = new Set(), arten = {};
  for (let i = 0; i < 200; i++) {
    const t = M[mode.id].generate(level, 'S', rng), d = t.data;
    keys.add(t.key); arten[d.lage || d.art] = (arten[d.lage || d.art] || 0) + 1;
    for (const x of [t.prompt, ...t.hints.map(z => z.text), M[mode.id].label(t), M[mode.id].praise(t)]) assert.ok(x && !TEXT.test(x), x);
    (d.teile || [d]).forEach(richtig);
    for (const l of mode.id === 'aufgabe' ? t.solution.map((wert, k) => ({ n: k, wert })) : [t.solution]) { assert.ok(M[mode.id].check(t, l).ok, 'Musterlösung ' + JSON.stringify(l)); assert.ok(!TEXT.test(M[mode.id].brief(l))); }
    if (d.teile) for (const x of d.teile) for (const z of Object.values(werte(x))) assert.ok(!TEXT.test(z), z);
  }
  assert.ok(keys.size >= 60, 'genug verschiedene Aufgaben: ' + keys.size);
  const soll = { gleichung1: 2, gleichung2: 2, lage1: 2, lage2: 3 }[mode.id + level] || 1;
  assert.strictEqual(Object.keys(arten).length, soll, JSON.stringify(arten));
});
test('Schreibweise der Gleichung', () => {
  assert.deepStrictEqual([[[2, 3, -1], 6], [[-1, 0, 4], -3], [[0, 1, 0], 0]].map(x => eText(...x)), ['2x + 3y − z = 6', '−x + 4z = −3', 'y = 0']);
});
const s = a => a.map(num), bau = (m, d) => M[m].bau(d);
test('gleichung: jede Gleichung derselben Ebene gilt, typische Fehler werden erkannt', () => {
  const d = { art: 'drei', A: [1, 0, 1], u: [1, 2, 0], v2: [0, 1, 1], B: [2, 2, 1], C: [1, 1, 2], n: [2, -1, 1], d: 3 }, t = bau('gleichung', d), f = (w, code) => falsch('gleichung', t, s(w), code);
  assert.ok([[2, -1, 1, 3], [-4, 2, -2, -6], [1, -0.5, 0.5, 1.5]].every(w => M.gleichung.check(t, s(w)).ok));
  f([0, 0, 0, 3], 'NULLVEKTOR'); f([2, -1, 1, 4], 'RECHTS'); f([2, -1, 1, -3], 'VORZEICHEN_D'); f([1, 2, 0, 1], 'RICHTUNG'); f([2, 1, 1, 3], 'VORZEICHEN_N'); f([5, 1, 1, 3], 'NORMALE'); falsch('gleichung', t, ['', '1', '1', '1'], 'SYNTAX');
  const p = bau('gleichung', { art: 'normal', A: [1, 2, 3], H: null, n: [2, -1, 4], d: 12 });
  falsch('gleichung', p, s([1, 2, 3, 12]), 'ORTSVEKTOR'); falsch('gleichung', p, s([2, 2, 4, 12]), 'NORMALE');
});
test('punkte: typische Fehler', () => {
  const a = bau('punkte', { art: 'achsen', n: [2, 3, -1], d: 6, S: [3, 2, -6] }), k = bau('punkte', { art: 'koord', n: [2, 3, -1], d: 6, P: [4, -1, -1], k: 0 });
  falsch('punkte', a, s([3, 2, 6]), 'VORZEICHEN'); falsch('punkte', a, s([2, 3, -1]), 'KOEFFIZIENT'); falsch('punkte', a, s([6, 6, -6]), 'NICHT_GETEILT'); falsch('punkte', a, s([1, 2, 5]), 'WRONG');
  falsch('punkte', k, ['−4'], 'VORZEICHEN'); falsch('punkte', k, ['8'], 'NICHT_GETEILT'); falsch('punkte', k, ['5'], 'WRONG');
  assert.ok(M.punkte.check(k, ['8/2']).ok && /P\(a/.test(k.prompt));
});
test('schnitt und lage: typische Fehler', () => {
  const t = bau('schnitt', { art: 'g', n: [2, 1, 2], d: 6, A: [3, 3, 3], u: [1, 1, 3], B: [4, 4, 6], r: -1, S: [2, 2, 0] }), f = (w, c) => falsch('schnitt', t, s(w), c);
  f([-1, -1, -3], 'STUETZ_FEHLT'); f([4, 4, 6], 'VORZEICHEN'); f([5, 5, 9], 'NICHT_IN_E'); f([3, 0, 0], 'NICHT_AUF_G'); f([1, 1, 1], 'NICHT_AUF_G');
  const l = (u, A, w, lage) => bau('lage', { art: 'lage', n: [2, 1, 2], d: 6, A, u, w, lage }), a = l([1, 1, 3], [3, 3, 3], 9, 'schnitt'), b = l([1, -2, 0], [3, 3, 3], 0, 'parallel'), c = l([1, -2, 0], [1, 2, 1], 0, 'drin');
  falsch('lage', a, { w: '8', urteil: 'schnitt' }, 'SKALAR'); falsch('lage', a, { w: '9', urteil: 'drin' }, 'URTEIL'); falsch('lage', b, { w: '0', urteil: 'schnitt' }, 'URTEIL'); falsch('lage', b, { w: '0', urteil: 'drin' }, 'PUNKTPROBE'); falsch('lage', c, { w: '0', urteil: 'parallel' }, 'PUNKTPROBE');
});
test('abstand und Spiegelpunkt: typische Fehler', () => {
  const d = { n: [2, 1, 2], d: 6, P: [3, 3, 3], F: [1, 2, 1], Q: [-1, 1, -1], r: -1, abst: 3 }, a = bau('abstand', Object.assign({ art: 'abstand' }, d)), p = bau('abstand', Object.assign({ art: 'spiegel' }, d));
  falsch('abstand', a, ['−3'], 'NEGATIV'); falsch('abstand', a, ['9'], 'NICHT_GETEILT'); falsch('abstand', a, ['1'], 'WURZEL'); falsch('abstand', a, ['5'], 'OHNE_D'); falsch('abstand', a, ['7'], 'WRONG');
  falsch('abstand', p, s([1, 2, 1]), 'LOTFUSS'); falsch('abstand', p, s([3, 3, 3]), 'AUSGANGSPUNKT'); falsch('abstand', p, s([7, 5, 7]), 'FALSCHE_SEITE'); falsch('abstand', p, s([-3, 0, -3]), 'WRONG'); falsch('abstand', p, s([0, 0, 0]), 'NICHT_SENKRECHT');
});
test('pruefung: je 5 BE, gleiche Ebene, Musterlösungen und Texte', () => {
  const rng = LA.rng.mulberry32(8);
  for (const niveau of [1, 2]) for (const macht of LA.app.pruefung[niveau]) for (let i = 0; i < 1500; i++) {
    const teile = macht(rng);
    assert.strictEqual(teile.reduce((z, x) => z + x.be, 0), 5);
    assert.strictEqual(new Set(teile.map(x => [x.task.data.n, x.task.data.d].join())).size, 1);
    for (const x of teile) { richtig(x.task.data); assert.ok(M[x.modus].check(x.task, x.task.solution).ok, x.task.key); for (const z of [x.task.prompt, ...x.task.hints.map(y => y.text), M[x.modus].label(x.task)]) assert.ok(!TEXT.test(z), z); }
    assert.ok(!teile[1].task.data.B || !teile[1].task.prompt.includes('='), 'Teil b verrät die Gleichung aus Teil a nicht');
  }
});
test('Erklärung: Zahlen stimmen', () => {
  const d = { n: [2, 1, 2], d: 6, A: [3, 3, 3], u: [1, 1, 3], r: -1, S: [2, 2, 0], P: [3, 3, 3], F: [1, 2, 1], Q: [-1, 1, -1], abst: 3 };
  richtig(Object.assign({}, d, { art: 'g' })); richtig(Object.assign({}, d, { art: 'spiegel' })); richtig(Object.assign({}, d, { art: 'achsen', S: [3, 6, 3] }));
});
test('jeder Fehlercode des Manifests wird ausgelöst', () => assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []));
console.log(n + ' Tests bestanden (S26 Ebenen).');
