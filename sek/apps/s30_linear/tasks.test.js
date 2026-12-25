/* Aufgaben- und Prüftests für S30 Lineare Funktionen: node apps/s30_linear/tasks.test.js
   Unabhängige Referenz: Lösungen durch Einsetzen. */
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
const LA = globalThis.LA, M = LA.app.modes, { term, termUm, wert } = LA.app._test, z = LA.inputs.luecken.lies;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const gesehen = new Set(), TEXT = /[{}]|undefined|NaN|\[object|^\w+\.(p|h1|h2|ok)/;
const falsch = (modus, t, ans, code) => {
  const c = M[modus].check(t, ans);
  assert.ok(!c.ok, modus + ' akzeptiert falsch: ' + JSON.stringify(ans) + ' bei ' + t.key);
  assert.ok(manifest.errorCodes[c.errorCode] && c.tip && !TEXT.test(c.tip) && !/^tip\./.test(c.tip), c.errorCode + ': ' + c.tip);
  assert.strictEqual(c.errorCode, code, modus + ' ' + t.key + ' ' + JSON.stringify(ans));
  gesehen.add(c.errorCode);
};
const y = (d, x) => wert(d.m) * x + d.b;
/* unabhängige Probe der Musterlösung */
function probe(id, t) {
  const d = t.data, s = t.solution;
  if (id === 'ablesen' || id === 'punkte') { assert.strictEqual(z(s[0]), wert(d.m)); assert.strictEqual(z(s[1]), d.b); }
  if (id === 'punkte' && d.P) for (const [x, v] of [d.P, d.Q]) { assert.ok(Math.abs(y(d, x) - v) < 1e-9 && Number.isInteger(v) && Math.abs(v) <= 5 && Math.abs(x) <= 5); assert.ok(d.P[0] < d.Q[0]); }
  if (id === 'zeichnen') for (const [x, v] of s) { assert.ok(Math.abs(y(d, x) - v) < 1e-9, t.key); assert.ok(Number.isInteger(x) && Number.isInteger(v) && Math.abs(x) <= 5 && Math.abs(v) <= 5, t.key); }
  if (id === 'wert') {
    if (d.art === 'y') assert.strictEqual(z(s), y(d, d.n));
    if (d.art === 'x') assert.ok(Math.abs(y(d, z(s)) - y(d, d.n)) < 1e-9);
    if (d.art === 'null') assert.ok(Math.abs(y(d, z(s))) < 1e-9, t.key + ' ' + s);
  }
  if (id === 'sache') {
    if (d.art === 'auf') assert.ok(z(s[0]) === d.m[0] && z(s[1]) === d.b);
    if (d.art === 'wert') assert.strictEqual(z(s), d.m[0] * d.n + d.b);
    if (d.art === 'zeit') assert.strictEqual(d.m[0] * z(s) + d.b, d.m[0] * d.n + d.b);
    if (d.art === 'gleich') assert.ok(d.m[0] * z(s) + d.b === d.m2 * z(s) + d.b2 && d.m2 > 0 && d.m2 < d.m[0]);
    if (d.n !== undefined) assert.ok(d.m[0] * d.n + d.b > 0, 'sinnvoller Wert ' + t.key);
  }
  if (id === 'erzeugen') {
    const m = z(s[0]), b = z(s[1]);
    if (d.art === 'durch') assert.ok(Math.abs(m * d.P[0] + b - d.P[1]) < 1e-9);
    if (d.art === 'parallel') assert.ok(Math.abs(m - wert(d.m)) < 1e-9 && b !== d.b);
    if (d.art === 'kreuz') assert.ok(b === d.b && m * wert(d.m) < 0);
    if (d.art === 'steiler') assert.ok(b === 0 && Math.abs(m) > Math.abs(wert(d.m)));
  }
}

for (const mode of manifest.modes) for (const level of mode.levels) test(`${mode.id} Stufe ${level}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 31 + mode.id.length), keys = new Set();
  for (let i = 0; i < 400; i++) {
    const t = M[mode.id].generate(level, 'S', rng);
    keys.add(t.key);
    for (const x of [t.prompt, ...t.hints.map(h => h.text), M[mode.id].label(t), M[mode.id].praise(t)]) assert.ok(x && !TEXT.test(x), t.key + ': ' + x);
    const c = M[mode.id].check(t, t.solution);
    assert.ok(c.ok, 'Musterlösung ' + t.key + ' ' + JSON.stringify(t.solution) + ' ' + c.errorCode);
    assert.ok(!TEXT.test(M[mode.id].brief(t.solution)));
    probe(mode.id, t);
  }
  assert.ok(keys.size >= 17, 'genug verschiedene Aufgaben: ' + keys.size);
});

test('Terme', () => {
  assert.strictEqual(term([1, 1], 0), 'x');
  assert.strictEqual(term([-1, 1], 2), '−x + 2');
  assert.strictEqual(term([-3, 2], -1), '−3/2·x − 1');
  assert.strictEqual(term([0, 1], -2), '−2');
  assert.strictEqual(termUm([-2, 1], 4), '4 − 2x');
});

test('ablesen und punkte: typische Fehler', () => {
  const t = M.ablesen.bau({ art: 'ablesen', m: [3, 2], b: 1 });
  falsch('ablesen', t, ['1', '3/2'], 'VERTAUSCHT');
  falsch('ablesen', t, ['−3/2', '1'], 'VORZEICHEN');
  falsch('ablesen', t, ['2/3', '1'], 'KEHRWERT');
  falsch('ablesen', t, ['3', '1'], 'NUR_DY');
  falsch('ablesen', t, ['2', '1'], 'STEIGUNG');
  falsch('ablesen', t, ['3/2', '−1'], 'VORZEICHEN_B');
  falsch('ablesen', t, ['3/2', '−2/3'], 'XACHSE');
  falsch('ablesen', t, ['3/2', '4'], 'B_FALSCH');
  falsch('ablesen', t, ['5', '5'], 'WRONG');
  falsch('ablesen', t, ['', '1'], 'SYNTAX');
  assert.ok(M.ablesen.check(t, ['1,5', '1']).ok, 'Dezimalzahl gilt');
  const p = M.punkte.bau({ art: 'pkt', m: [2, 1], b: 1, P: [1, 3], Q: [3, 7] });
  falsch('punkte', p, ['2', '3'], 'Y_ALS_B');
  falsch('punkte', p, ['4', '1'], 'NUR_DY');
});

test('zeichnen: typische Fehler', () => {
  const t = M.zeichnen.bau({ art: 'zeichnen1', m: [2, 1], b: 1 });
  assert.ok(M.zeichnen.check(t, [[2, 5], [-1, -1]]).ok, 'zwei beliebige Punkte');
  falsch('zeichnen', t, [[0, 2], [1, 3]], 'VERTAUSCHT');
  falsch('zeichnen', t, [[0, 1], [1, -1]], 'VORZEICHEN');
  falsch('zeichnen', t, [[0, 1], [2, 2]], 'KEHRWERT');
  falsch('zeichnen', t, [[0, -2], [1, 0]], 'B_FALSCH');
  falsch('zeichnen', t, [[1, 0], [1, 3]], 'SENKRECHT');
});

test('wert und sache: typische Fehler', () => {
  const a = M.wert.bau({ art: 'y', m: [3, 1], b: 2, n: 4 });
  falsch('wert', a, '12', 'B_VERGESSEN'); falsch('wert', a, '11', 'VERTAUSCHT'); falsch('wert', a, '1', 'WRONG');
  const b = M.wert.bau({ art: 'x', m: [3, 1], b: 2, n: 4 });
  falsch('wert', b, '44', 'EINGESETZT'); falsch('wert', b, '12', 'NICHT_GETEILT'); falsch('wert', b, '16/3', 'VORZEICHEN');
  const c = M.wert.bau({ art: 'null', m: [3, 1], b: 6 });
  falsch('wert', c, '6', 'YACHSE'); falsch('wert', c, '2', 'VORZEICHEN'); falsch('wert', c, '−18', 'MAL_STATT_DURCH'); falsch('wert', c, '−6', 'NICHT_GETEILT');
  const auf = M.sache.bau({ ding: 'kerze', art: 'auf', m: [-2, 1], b: 20 });
  falsch('sache', auf, ['20', '−2'], 'VERTAUSCHT'); falsch('sache', auf, ['2', '20'], 'VORZEICHEN');
  const w = M.sache.bau({ ding: 'taxi', art: 'wert', m: [2, 1], b: 4, n: 6 });
  falsch('sache', w, '12', 'B_VERGESSEN');
  const zt = M.sache.bau({ ding: 'taxi', art: 'zeit', m: [2, 1], b: 4, n: 6 });
  falsch('sache', zt, '8', 'B_VERGESSEN'); falsch('sache', zt, '12', 'NICHT_GETEILT');
  const g = M.sache.bau({ ding: 'rad', art: 'gleich', m: [4, 1], b: 2, n: 5, m2: 2, b2: 12 });
  falsch('sache', g, '10', 'NICHT_GETEILT'); falsch('sache', g, '10/6', 'ADDIERT'); falsch('sache', g, '22', 'PREIS_STATT_MENGE');
});

test('erzeugen: viele Lösungen, verletzte Bedingung wird genannt', () => {
  const a = M.erzeugen.bau({ art: 'achse', steigt: false, b: 2 });
  for (const ans of [['−1', '2'], ['−7', '2'], ['−1/3', '2']]) assert.ok(M.erzeugen.check(a, ans).ok, ans.join(' '));
  falsch('erzeugen', a, ['1', '2'], 'RICHTUNG'); falsch('erzeugen', a, ['0', '2'], 'RICHTUNG'); falsch('erzeugen', a, ['−1', '3'], 'ACHSE');
  const d = M.erzeugen.bau({ art: 'durch', steigt: true, P: [2, 3] });
  assert.ok(M.erzeugen.check(d, ['5', '−7']).ok); falsch('erzeugen', d, ['1', '0'], 'PUNKT');
  const p = M.erzeugen.bau({ art: 'parallel', m: [1, 2], b: 1, oben: true });
  assert.ok(M.erzeugen.check(p, ['0,5', '4']).ok); falsch('erzeugen', p, ['2', '4'], 'NICHT_PARALLEL'); falsch('erzeugen', p, ['1/2', '1'], 'IDENTISCH'); falsch('erzeugen', p, ['1/2', '−1'], 'LAGE');
  const s = M.erzeugen.bau({ art: 'steiler', steigt: false, m: [2, 1], b: 1 });
  assert.ok(M.erzeugen.check(s, ['−3', '0']).ok); falsch('erzeugen', s, ['−1', '0'], 'FLACHER');
});

test('alle Fehlercodes kommen vor', () => {
  assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []);
});
console.log(`S30: ${n} Tests bestanden.`);
