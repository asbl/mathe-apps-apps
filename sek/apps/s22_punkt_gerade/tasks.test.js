/* Aufgaben- und Prüftests für S22 Punkt und Gerade: node apps/s22_punkt_gerade/tasks.test.js
   Unabhängige Referenz: Punkte werden durch Einsetzen in die Gleichung geprüft, der Lotfußpunkt durch Absuchen vieler Werte von r. */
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
const LA = globalThis.LA, M = LA.app.modes, { lies, num } = LA.app._test;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const gesehen = new Set();
const falsch = (modus, t, ans, code) => {
  const c = M[modus].check(t, ans);
  assert.ok(!c.ok, modus + ' akzeptiert falsch: ' + JSON.stringify(ans) + ' bei ' + t.key);
  assert.ok(manifest.errorCodes[c.errorCode] && c.tip && !/[{}]|undefined|tip\./.test(c.tip), c.errorCode + ': ' + c.tip);
  if (code) assert.strictEqual(c.errorCode, code, modus + ' ' + t.key + ' ' + JSON.stringify(ans));
  gesehen.add(c.errorCode);
};
const auf = (d, r) => d.A.map((a, i) => a + r * d.u[i]);                       // Punkt der Geraden zum Parameter r
const abst = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
/** kleinster Abstand von P zu g: feines Raster, ohne Skalarprodukt */
const naechster = (d, P) => { let best = [1e9, 0]; for (let i = -4000; i <= 4000; i++) { const l = abst(auf(d, i / 1000), P); if (l < best[0]) best = [l, i / 1000]; } return best; };
const liegtAuf = (d, P) => naechster(d, P)[0] < 1e-9;
const s = a => a.map(num);

for (const mode of manifest.modes) for (const level of mode.levels) test(`${mode.id} Stufe ${level}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 19 + mode.id.length), keys = new Set(), urteile = new Set();
  for (let i = 0; i < 120; i++) {
    const t = M[mode.id].generate(level, 'S', rng), d = t.data;
    keys.add(t.key);
    for (const x of [t.prompt, ...t.hints.map(z => z.text), M[mode.id].label(t), M[mode.id].praise(t)]) assert.ok(x && !/[{}]|undefined|NaN|^\w+\.(p|h1|h2)/.test(x), x);
    const probe = p => { p.r.forEach((r, k) => assert.ok(Math.abs(p.A[k] + r * p.u[k] - p.P[k]) < 1e-9)); assert.strictEqual(liegtAuf(p, p.P), p.auf, 'Punktprobe'); urteile.add(p.auf); };
    const punkt = q => { assert.ok(liegtAuf(q, q.Q)); if (q.art === 'r') assert.ok(abst(auf(q, q.r), q.Q) < 1e-9); else assert.ok(Math.abs(q.Q[q.k] - q.wert) < 1e-9); assert.ok(q.Q.every(Number.isInteger)); };
    if (mode.id === 'gerade' || mode.id === 'aufgabe') { if (d.art === 'zwei') assert.ok(liegtAuf(d, d.B)); }
    if (mode.id === 'probe') probe(d);
    if (mode.id === 'punkt') punkt(d);
    if (mode.id === 'lot') { const [, r] = naechster(d, d.P); assert.ok(Math.abs(r - d.r) < 1e-9, 'nächster Punkt'); assert.ok(abst(auf(d, r), d.Q) < 1e-9); }
    if (mode.id === 'aufgabe') { probe(d.probe); punkt(d.punkt); }
    for (const l of mode.id === 'aufgabe' ? t.solution.map((wert, k) => ({ n: k, wert })) : [t.solution]) assert.ok(M[mode.id].check(t, l).ok, 'Musterlösung ' + JSON.stringify(l));
  }
  assert.ok(keys.size >= 40, 'genug verschiedene Aufgaben: ' + keys.size);
  if (mode.id === 'probe' || mode.id === 'aufgabe') assert.strictEqual(urteile.size, 2, 'beide Fälle kommen vor');
});
test('Zahlen', () => {
  assert.deepStrictEqual(['−3/2', '0,5', '4', '6/4'].map(lies), [-1.5, 0.5, 4, 1.5]);
  assert.deepStrictEqual([-1.5, 0, -0, 7].map(num), ['−3/2', '0', '0', '7']);
  assert.ok(['', '−', '1/', '1/0', '3,'].every(x => isNaN(lies(x))));
});
test('gerade: jede richtige Gleichung gilt, typische Fehler werden erkannt', () => {
  const t = { key: 'zwei', data: { art: 'zwei', A: [1, 2, 3], u: [2, -1, 4], v: {} } }, B = [3, 1, 7], ok = (A, u) => M.gerade.check(t, s([...A, ...u])).ok, f = (A, u, code) => falsch('gerade', t, s([...A, ...u]), code);
  assert.ok(ok([1, 2, 3], [2, -1, 4]) && ok(B, [-2, 1, -4]) && ok([-1, 3, -1], [4, -2, 8]) && ok([2, 1.5, 5], [1, -0.5, 2]));
  f([1, 2, 3], B, 'ORTSVEKTOR'); f(B, [1, 2, 3], 'ORTSVEKTOR'); f([1, 2, 3], [4, 3, 10], 'SUMME'); f([1, 2, 3], [0, 0, 0], 'NULLVEKTOR'); f([1, 2, 3], [2, 1, 4], 'VORZEICHEN'); f([1, 2, 3], [2, -1, 5], 'RICHTUNG'); f([0, 0, 0], [2, -1, 4], 'STUETZ');
  falsch('gerade', t, ['', '1', '1', '1', '1', '1'], 'SYNTAX');
  const p = { key: 'par', data: { art: 'parallel', A: [1, 2, 3], u: [2, -1, 4], v: {} } };
  falsch('gerade', p, s([2, -1, 4, 1, 2, 3]), 'ORTSVEKTOR'); falsch('gerade', p, s([2, -1, 4, 2, 4, 6]), 'VERTAUSCHT');
});
test('probe: Werte und Entscheidung werden getrennt geprüft', () => {
  const t = { key: 'probe', data: { A: [1, 2, 3], u: [2, -1, 4], P: [5, 0, 7], r: [2, 2, 1], auf: false, v: {} } }, f = (r, urteil, code) => falsch('probe', t, { r: s(r), urteil }, code);
  assert.ok(M.probe.check(t, { r: ['4/2', '2', '1'], urteil: 'nein' }).ok);
  f([2, 2, 1], 'ja', 'URTEIL'); f([-2, 2, 1], 'nein', 'VORZEICHEN'); f([4, 2, 4], 'nein', 'NICHT_GETEILT'); f([3, 2, 1], 'nein', 'ZEILE');
});
test('punkt und lot: typische Fehler', () => {
  const r = { key: 'r', data: { art: 'r', A: [1, 2, 3], u: [2, -1, 4], r: 2, Q: [5, 0, 11], v: {} } }, e = { key: 'e', data: { art: 'ebene', A: [1, 2, 4], u: [3, -1, 2], r: -2, k: 2, wert: 0, Q: [-5, 4, 0], v: {} } }, l = { key: 'l', data: { art: 'lot', A: [0, 0, 1], u: [1, 1, 1], r: 1, Q: [1, 1, 2], P: [2, 0, 2], v: {} } };
  falsch('punkt', r, s([4, -2, 8]), 'STUETZ_FEHLT'); falsch('punkt', r, s([-3, 4, -5]), 'VORZEICHEN'); falsch('punkt', r, s([3, 1, 7]), 'PARAMETER'); falsch('punkt', r, s([5, 0, 10]), 'NICHT_AUF_G');
  falsch('punkt', e, s([4, 1, 6]), 'KOORDINATE'); falsch('punkt', e, s([-5, 5, 0]), 'NICHT_AUF_G'); falsch('punkt', e, s([1, 1, 1]), 'WRONG');
  falsch('lot', l, s([2, 0, 2]), 'AUSGANGSPUNKT'); falsch('lot', l, s([0, 0, 1]), 'NICHT_SENKRECHT'); falsch('lot', l, s([1, 0, 2]), 'NICHT_AUF_G');
});
test('pruefung: je 5 BE, gleiche Gerade, Musterlösungen stimmen', () => {
  const rng = LA.rng.mulberry32(8);
  for (const niveau of [1, 2]) for (const bau of LA.app.pruefung[niveau]) for (let i = 0; i < 60; i++) {
    const teile = bau(rng);
    assert.strictEqual(teile.reduce((z, x) => z + x.be, 0), 5);
    assert.strictEqual(new Set(teile.map(x => [x.task.data.A, x.task.data.u].join())).size, 1);
    for (const x of teile) { assert.ok(M[x.modus].check(x.task, x.task.solution).ok, x.task.key); for (const z of [x.task.prompt, ...x.task.hints.map(y => y.text)]) assert.ok(!/[{}]|undefined|NaN|^\w+\.(p|h1|h2)/.test(z), z); if (x.task.data.Q) assert.ok(liegtAuf(x.task.data, x.task.data.Q)); }
  }
});
test('jeder Fehlercode des Manifests wird ausgelöst', () => assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []));
console.log(n + ' Tests bestanden (S22 Punkt und Gerade).');
