/* Aufgaben- und Prüftests für S19 Tangenten: node apps/s19_tangenten/tasks.test.js
   Die Lösungen werden gegen eine unabhängige Rechnung geprüft: Differenzenquotient statt Ableitungsregeln. */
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
const LA = globalThis.LA, M = LA.app.modes, { tex, zahl } = LA.app._test, A = LA.algebra;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const gesehen = new Set();
/** Fehlversuch: Code im Manifest, Tipp vorhanden und ohne offenen Platzhalter */
const falsch = (modus, t, ans, code) => {
  const c = M[modus].check(t, ans);
  assert.ok(!c.ok, modus + ' akzeptiert falsch: ' + JSON.stringify(ans) + ' bei ' + t.key);
  assert.ok(manifest.errorCodes[c.errorCode] && c.tip && !/[{}]|undefined|tip\./.test(c.tip), c.errorCode + ': ' + c.tip);
  if (code) assert.strictEqual(c.errorCode, code, modus + ' ' + t.key + ' ' + JSON.stringify(ans));
  gesehen.add(c.errorCode);
};
/* unabhängige Referenz: f direkt aus den Koeffizienten, Steigung als symmetrischer Differenzenquotient */
const f = (d, x) => (d.f.k ? d.f.k[0] + (d.f.k[1] || 0) * x + (d.f.k[2] || 0) * x * x + (d.f.k[3] || 0) * x * x * x : d.f.e * Math.exp(d.f.r * x) + d.f.c);
const steig = (d, x) => (f(d, x + 1e-5) - f(d, x - 1e-5)) / 2e-5;
const nah = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-4, msg + ': ' + a + ' / ' + b);

for (const mode of manifest.modes) for (const level of mode.levels) test(`${mode.id} Stufe ${level}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 31 + mode.id.length), keys = new Set();
  for (let i = 0; i < 60; i++) {
    const t = M[mode.id].generate(level, 'S', rng), d = t.data;
    keys.add(t.key);
    for (const s of [t.prompt, ...t.hints.map(x => x.text), M[mode.id].label(t), M[mode.id].praise(t)]) assert.ok(s && !/[{}\\]|undefined|NaN|\.h1|\.p$/.test(s), s);
    nah(d.y, f(d, d.x), 'P liegt auf dem Graphen'); nah(d.m, steig(d, d.x), 'Steigung'); nah(d.b, f(d, d.x) - steig(d, d.x) * d.x, 'Achsenabschnitt');
    if (d.x2 != null) { nah(steig(d, d.x2), d.m, 'gleiche Steigung'); nah(f(d, d.x2), d.y2, 'Q liegt auf dem Graphen'); assert.notStrictEqual(d.x2, d.x); }
    for (const l of [].concat(mode.id === 'aufgabe' ? t.solution : [t.solution])) assert.ok(M[mode.id].check(t, l).ok, mode.id + ' Musterlösung: ' + JSON.stringify(l) + ' ' + t.key);
  }
  assert.ok(keys.size >= 12, 'genug verschiedene Aufgaben: ' + keys.size);
});

const D = { f: { k: [2, 0, -1.5, 0.25] }, x: 6, y: 2, m: 9, b: -52, x2: -2, y2: -6 }, E = { f: { e: 2, r: 3, c: -1 }, x: 0, y: 1, m: 6, b: 1 };
test('Schreibweise der Terme', () => {
  assert.strictEqual(tex(D.f), '\\frac{1}{4}x^{3}-\\frac{3}{2}x^{2}+2');
  assert.strictEqual(tex({ k: [0, -1, 1] }), 'x^{2}-x');
  assert.strictEqual(tex(E.f), '2e^{3x}-1');
  assert.strictEqual(tex({ e: -1, r: -1, c: 2 }), '-e^{-x}+2');
  assert.deepStrictEqual(['-3', '0{,}5', '\\frac12', '-\\frac{3}{4}'].map(zahl), [-3, 0.5, 0.5, -0.75]);
  assert.ok(['', '3x', '1+2', '\\frac{1}{}'].every(s => isNaN(zahl(s))));
});
test('ableiten: gleichwertige Terme gelten, typische Fehler werden erkannt', () => {
  const t = { key: 'D', data: D }, e = { key: 'E', data: E };
  for (const a of ['\\frac34x^2-3x', '0,75x^2-3x', '3x(\\frac{x}{4}-1)', '\\frac{3x^2-12x}{4}']) assert.ok(M.ableiten.check(t, a).ok, a);
  assert.ok(M.ableiten.check(e, '6e^{3x}').ok && M.ableiten.check(e, '6\\cdot e^{x\\cdot 3}').ok);
  falsch('ableiten', t, tex(D.f), 'FUNKTION'); falsch('ableiten', t, '\\frac34x^2-3x+2', 'KONSTANTE'); falsch('ableiten', t, '\\frac14x^2-\\frac32x', 'FAKTOR');
  falsch('ableiten', t, '\\frac34x^3-3x^2', 'EXPONENT'); falsch('ableiten', t, '\\frac34x^2+3x', 'WRONG'); falsch('ableiten', t, 'x+', 'SYNTAX');
  falsch('ableiten', { key: 'L', data: { f: { k: [1, 3, 1, 1] } } }, '3x^3+2x^2+3', 'EXPONENT');
  falsch('ableiten', e, '2e^{3x}', 'INNERE'); falsch('ableiten', e, '6e^{3x}-1', 'KONSTANTE'); falsch('ableiten', e, '2e^{3x}-1', 'FUNKTION');
});
test('steigung, tangente, parallel: typische Fehler', () => {
  const t = { key: 'D', data: D };
  assert.ok(M.steigung.check(t, 'm = 9').ok);
  falsch('steigung', t, 'm = 2', 'FUNKTIONSWERT'); falsch('steigung', t, 'm = -9', 'VORZEICHEN'); falsch('steigung', t, 'm = 7', 'WRONG');
  falsch('tangente', t, { m: '2', b: '-10' }, 'FUNKTIONSWERT'); falsch('tangente', t, { m: '9', b: '2' }, 'B_IST_Y'); falsch('tangente', t, { m: '9', b: '52' }, 'VORZEICHEN');
  falsch('tangente', t, { m: '9', b: '56' }, 'VORZEICHEN'); falsch('tangente', t, { m: '9', b: '1' }, 'WRONG'); falsch('tangente', t, { m: '8', b: '-52' }, 'WRONG'); falsch('tangente', t, { m: '9', b: 'x' }, 'SYNTAX');
  falsch('parallel', t, { x: '6', y: '2' }, 'AUSGANGSPUNKT'); falsch('parallel', t, { x: '-2', y: '9' }, 'Y_IST_STEIGUNG'); falsch('parallel', t, { x: '-2', y: '6' }, 'Y_FALSCH'); falsch('parallel', t, { x: '1', y: '1' }, 'WRONG');
  falsch('aufgabe', t, { art: 'tangente', wert: { m: '9', b: '2' } }, 'B_IST_Y');
});
test('pruefung: je 5 BE, Musterlösungen stimmen, Dreiecksfläche nachgerechnet', () => {
  const P = LA.app.pruefung, alle = Object.assign({}, M, LA.app.pruefmodi), rng = LA.rng.mulberry32(8);
  for (const niveau of [1, 2]) for (const bau of P[niveau]) for (let i = 0; i < 60; i++) {
    const teile = bau(rng);
    assert.strictEqual(teile.reduce((s, x) => s + x.be, 0), 5);
    assert.strictEqual(new Set(teile.map(x => x.task.data.x + tex(x.task.data.f))).size, 1, 'gleiche Funktion');
    for (const x of teile) { assert.ok(alle[x.modus].check(x.task, x.task.solution).ok, x.task.key); for (const s of [x.task.prompt, ...x.task.hints.map(z => z.text)]) assert.ok(!/[{}\\]|undefined|NaN|\.h1|\.p$/.test(s), s); }
    const fl = teile.find(x => x.modus === 'flaeche');
    if (fl) { const d = fl.task.data, x0 = d.x - f(d, d.x) / steig(d, d.x), y0 = f(d, d.x) - steig(d, d.x) * d.x; nah(fl.task.solution, Math.abs(x0 * y0) / 2, 'Fläche'); }
  }
  const t = { key: 'D', data: { f: { k: [0, 0, 1] }, x: 2, y: 4, m: 4, b: -4 } };      // t: y = 4x − 4, Dreieck 1 × 4 / 2 = 2
  const pr = LA.app.pruefmodi.flaeche;
  assert.ok(pr.check(t, 'A = 2').ok);
  M.flaeche = pr; falsch('flaeche', t, 'A = 4', 'HALB_VERGESSEN'); falsch('flaeche', t, 'A = 7', 'WRONG'); delete M.flaeche;
});
test('jeder Fehlercode des Manifests wird ausgelöst', () => assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []));
console.log(n + ' Tests bestanden (S19 Tangenten).');
