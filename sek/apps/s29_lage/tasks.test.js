/* Aufgaben- und Prüftests für S29 Lage: node apps/s29_lage/tasks.test.js
   Unabhängige Referenz: Lage über Determinanten aller Zeilenpaare, Punkte durch Einsetzen. */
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
const LA = globalThis.LA, M = Object.assign({}, LA.app.modes, LA.app.pruefmodi), { eText } = LA.app._test, num = LA.raum.num;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const gesehen = new Set(), s = a => a.map(num);
const falsch = (modus, t, ans, code) => {
  const c = M[modus].check(t, ans);
  assert.ok(!c.ok, modus + ' akzeptiert falsch: ' + JSON.stringify(ans) + ' bei ' + t.key);
  assert.ok(manifest.errorCodes[c.errorCode] && c.tip && !/[{}]|undefined|tip\./.test(c.tip), c.errorCode + ': ' + c.tip);
  assert.strictEqual(c.errorCode, code, modus + ' ' + t.key + ' ' + JSON.stringify(ans));
  gesehen.add(c.errorCode);
};
const sp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], minus = (a, b) => a.map((x, i) => x - b[i]), auf = (A, u, r) => A.map((a, i) => a + r * u[i]);
const PAARE = [[0, 1], [0, 2], [1, 2]], det2 = (a, b, [i, j]) => a[i] * b[j] - a[j] * b[i];
const vielfache = (a, b) => PAARE.every(p => det2(a, b, p) === 0);
const det3 = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
const geraden = d => (vielfache(d.u, d.v2) ? (vielfache(minus(d.B, d.A), d.u) ? 'identisch' : 'parallel') : det3(d.u, d.v2, minus(d.B, d.A)) ? 'windschief' : 'schnitt');
const TEXT = /[{}]|undefined|NaN|\[object|^\w+\.(p|h1|h2|ok)/;
function richtig(d) {
  const ganz = p => assert.ok(p.every(Number.isInteger), JSON.stringify(d));
  const aufBeiden = () => { ganz(d.S); assert.deepStrictEqual(auf(d.A, d.u, d.r), d.S); assert.deepStrictEqual(auf(d.B, d.v2, d.s), d.S); assert.ok(!vielfache(d.u, d.v2)); };
  if (d.art === 'richtPar') assert.ok(vielfache(d.u, d.v2) && d.u[d.k] === d.a);
  if (d.art === 'richtOrt') assert.ok(sp(d.u, d.v2) === 0 && d.u[d.k] === d.a && !vielfache(d.u, d.v2));
  if (d.art === 'geraden') assert.strictEqual(d.lage, geraden(d), JSON.stringify(d));
  if (d.art === 'spunkt' || d.art === 'koord' || d.art === 'eg') aufBeiden();
  if (d.art === 'koord') assert.ok(det2(d.u, d.v2, PAARE.find(p => !p.includes(d.k))) !== 0, 'a ist eindeutig');
  if (d.art === 'eg') assert.ok(sp(d.n, d.S) === d.d && sp(d.n, d.u) === 0 && sp(d.n, d.v2) === 0);
  if (d.art === 'ebenen') {
    const par = vielfache(d.n, d.m), gleich = par && d.n.every((x, i) => x * d.e === d.m[i] * d.d);
    assert.strictEqual(d.lage, par ? (gleich ? 'gleich' : 'eparallel') : sp(d.n, d.m) === 0 ? 'senkrecht' : 'schraeg', JSON.stringify(d));
  }
  if (d.art === 'sgerade' || d.art === 'koordebene') { ganz(d.w); assert.ok(!vielfache(d.n, d.m)); for (const r of [0, 1, -2]) assert.ok(sp(d.n, auf(d.P, d.w, r)) === d.d && sp(d.m, auf(d.P, d.w, r)) === d.e); }
}

for (const mode of manifest.modes) for (const level of mode.levels) test(`${mode.id} Stufe ${level}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 31 + mode.id.length), keys = new Set(), arten = {};
  for (let i = 0; i < 300; i++) {
    const t = M[mode.id].generate(level, 'S', rng), d = t.data;
    keys.add(t.key); arten[d.lage || d.art] = (arten[d.lage || d.art] || 0) + 1;
    for (const x of [t.prompt, ...t.hints.map(z => z.text), M[mode.id].label(t), M[mode.id].praise(t)]) assert.ok(x && !TEXT.test(x), x);
    (d.teile || [d]).forEach(richtig);
    for (const l of mode.id === 'aufgabe' ? t.solution.map((wert, k) => ({ n: k, wert })) : [t.solution]) { assert.ok(M[mode.id].check(t, l).ok, 'Musterlösung ' + JSON.stringify(l)); assert.ok(!TEXT.test(M[mode.id].brief(l))); }
  }
  assert.ok(keys.size >= 80, 'genug verschiedene Aufgaben: ' + keys.size);
  const soll = { lage1: 3, lage2: 4, ebenen1: 3, ebenen2: 4 }[mode.id + level] || 1;
  assert.strictEqual(Object.keys(arten).length, soll, JSON.stringify(arten));
});
const bau = (modus, d) => M[modus].bau(d);
test('richtung: typische Fehler', () => {
  const p = bau('richtung', { art: 'richtPar', A: [0, 0, 0], B: [0, 0, 0], u: [2, -1, 4], v2: [-6, 3, -12], k: 0, a: 2, f: -3 });
  falsch('richtung', p, ['−2'], 'VORZEICHEN'); falsch('richtung', p, ['−3'], 'FAKTOR'); falsch('richtung', p, ['7'], 'WRONG'); falsch('richtung', p, [''], 'SYNTAX');
  const o = bau('richtung', { art: 'richtOrt', A: [0, 0, 0], B: [0, 0, 0], u: [3, 1, 2], v2: [-2, 2, 2], k: 0, a: 3 });
  falsch('richtung', o, ['−3'], 'VORZEICHEN'); falsch('richtung', o, ['−6'], 'NICHT_GETEILT'); falsch('richtung', o, ['1'], 'WRONG');
});
test('lage zweier Geraden: typische Fehler', () => {
  const l = (lage, B, v2) => bau('lage', { art: 'geraden', lage, A: [1, 1, 1], u: [1, 2, 1], B, v2, f: 2, t: 1, S: lage === 'schnitt' ? [2, 3, 2] : null, r: 1, s: 1 });
  const i = l('identisch', [2, 3, 2], [2, 4, 2]), p = l('parallel', [4, 1, 3], [2, 4, 2]), x = l('schnitt', [3, 2, 2], [-1, 1, 0]), w = l('windschief', [3, 2, 4], [-1, 1, 0]);
  [i, p, x, w].forEach(t => richtig(t.data));
  falsch('lage', i, 'parallel', 'PUNKTPROBE'); falsch('lage', p, 'identisch', 'PUNKTPROBE'); falsch('lage', p, 'windschief', 'PARALLEL_VERKANNT');
  falsch('lage', x, 'parallel', 'NICHT_PARALLEL'); falsch('lage', x, 'windschief', 'GEMEINSAM'); falsch('lage', w, 'schnitt', 'GEMEINSAM');
});
test('schnitt: typische Fehler', () => {
  const d = { A: [1, 1, 1], u: [1, 2, 1], B: [3, 2, 2], v2: [-1, 1, 0], S: [2, 3, 2], r: 1, s: 1 }, t = bau('schnitt', Object.assign({ art: 'spunkt' }, d));
  richtig(t.data); falsch('schnitt', t, s([1, 1, 1]), 'NUR_EINE'); falsch('schnitt', t, s([3, 2, 2]), 'NUR_EINE'); falsch('schnitt', t, s([9, 9, 9]), 'WRONG');
  const k = bau('schnitt', Object.assign({ art: 'koord', k: 0, a: 3 }, d));
  falsch('schnitt', k, ['−3'], 'VORZEICHEN'); falsch('schnitt', k, ['2'], 'SCHNITTKOORD'); falsch('schnitt', k, ['8'], 'WRONG');
});
test('ebenen: typische Fehler', () => {
  const e = (lage, m, x) => bau('ebenen', { art: 'ebenen', lage, n: [1, 2, 2], d: 3, m, e: x, f: 2 });
  const g = e('gleich', [2, 4, 4], 6), p = e('eparallel', [2, 4, 4], 5), r = e('senkrecht', [2, 1, -2], 1), q = e('schraeg', [1, 0, 1], 1);
  [g, p, r, q].forEach(t => richtig(t.data));
  falsch('ebenen', g, 'eparallel', 'VIELFACHES'); falsch('ebenen', p, 'gleich', 'VIELFACHES'); falsch('ebenen', p, 'schraeg', 'PARALLEL_VERKANNT');
  falsch('ebenen', q, 'gleich', 'NICHT_PARALLEL'); falsch('ebenen', q, 'senkrecht', 'SKALAR'); falsch('ebenen', r, 'schraeg', 'SKALAR');
});
test('Schnittgerade: jede richtige Gleichung gilt, typische Fehler', () => {
  const t = bau('sgerade', { art: 'sgerade', n: [1, 1, 1], d: 6, m: [1, -1, 2], e: 5, P: [1, 2, 3], w: [3, -1, -2], achse: 0 });
  richtig(t.data);
  assert.ok(M.sgerade.check(t, s([4, 1, 1, -6, 2, 4])).ok, 'anderer Stützpunkt, Vielfaches');
  falsch('sgerade', t, s([1, 2, 3, 0, 0, 0]), 'NULLVEKTOR'); falsch('sgerade', t, s([1, 2, 3, 1, 1, 1]), 'NORMALE'); falsch('sgerade', t, s([1, 2, 3, 3, 1, -2]), 'VORZEICHEN'); falsch('sgerade', t, s([1, 2, 3, 1, 0, 0]), 'RICHTUNG');
  falsch('sgerade', t, s([6, 0, 0, 3, -1, -2]), 'NUR_EINE'); falsch('sgerade', t, s([0, 0, 0, 3, -1, -2]), 'WRONG');
});
test('Ebene durch zwei Geraden: typische Fehler', () => {
  const t = bau('ebene', { art: 'eg', A: [1, 1, 1], u: [1, 2, 1], B: [3, 2, 2], v2: [-1, 1, 0], S: [2, 3, 2], r: 1, s: 1, n: [1, 1, -3], d: -1 });
  richtig(t.data); assert.ok(M.ebene.check(t, s([-2, -2, 6, 2])).ok);
  falsch('ebene', t, s([0, 0, 0, 1]), 'NULLVEKTOR'); falsch('ebene', t, s([1, 1, -3, 1]), 'VORZEICHEN'); falsch('ebene', t, s([1, 1, -3, 4]), 'RECHTS'); falsch('ebene', t, s([1, 2, 1, 4]), 'RICHTUNG'); falsch('ebene', t, s([1, 1, 3, 1]), 'NORMALE');
});
test('pruefung: je 5 BE, Musterlösungen und Texte', () => {
  const rng = LA.rng.mulberry32(8);
  for (const niveau of [1, 2]) for (const macht of LA.app.pruefung[niveau]) for (let i = 0; i < 1500; i++) {
    const teile = macht(rng);
    assert.strictEqual(teile.reduce((z, x) => z + x.be, 0), 5);
    for (const x of teile) { richtig(x.task.data); assert.ok(M[x.modus].check(x.task, x.task.solution).ok, x.task.key); for (const z of [x.task.prompt, ...x.task.hints.map(y => y.text), M[x.modus].label(x.task)]) assert.ok(!TEXT.test(z), z); }
  }
});
test('Schreibweise der Gleichung', () => assert.strictEqual(eText([-1, 0, 4], -3), '−x + 4z = −3'));
test('jeder Fehlercode des Manifests wird ausgelöst', () => assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []));
console.log(n + ' Tests bestanden (S29 Lage).');
