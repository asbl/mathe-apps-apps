/* Aufgaben- und Prüftests für S25 Integrale: node apps/s25_integrale/tasks.test.js
   Unabhängige Referenz: Integrale und Flächen werden numerisch (Simpson-Regel) nachgerechnet, Stammfunktionen durch Ableiten
   mit dem Differenzenquotienten geprüft. */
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
const LA = globalThis.LA, M = LA.app.modes, X = LA.app._test, lies = LA.inputs.luecken.lies;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const nah = (a, b, msg, tol) => assert.ok(Math.abs(a - b) <= (tol || 1e-6) * Math.max(1, Math.abs(b)), msg + ': ' + a + ' / ' + b);
const gesehen = new Set();
const falsch = (modus, t, ans, code) => {
  const c = M[modus].check(t, ans);
  assert.ok(!c.ok, modus + ' akzeptiert falsch: ' + JSON.stringify(ans) + ' bei ' + t.key);
  assert.ok(manifest.errorCodes[c.errorCode] && c.tip && !/[{}]|undefined|tip\./.test(c.tip), c.errorCode + ': ' + c.tip);
  if (code) assert.strictEqual(c.errorCode, code, modus + ' ' + t.key + ' ' + JSON.stringify(ans));
  gesehen.add(c.errorCode);
};
/** LaTeX-Term auswerten: nur, was die App selbst erzeugt */
const rechne = (s, x) => Function('x', 'return ' + s.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/e\^\{([^}]*)\}/g, (_, e) => '*Math.exp(' + (e === 'x' ? 'x' : e === '-x' ? '-x' : e.replace('x', '*x')) + ')').replace(/x\^\{(\d)\}/g, '*(x**$1)').replace(/(^|[^*\w(-])x|(\(|^|[+-])x/g, m => m.replace('x', '1*x')).replace(/(\d|\))x/g, '$1*x').replace(/(^|[+-])\*/g, '$1' + '1*'))(x);
const simpson = (f, a, b) => { const N = 2000, d = (b - a) / N; let s = f(a) + f(b); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * f(a + i * d); return s * d / 3; };
const F = (d, x) => X.wert(d.f, x), flaecheVon = d => { const [a, b] = d.i1 == null ? [d.a, d.b] : [d.p, d.q0], u = x => (d.q ? X.wert(d.q, x) : 0); if (d.i1 != null) return simpson(x => Math.abs(F(d, x)), a, 0) + simpson(x => Math.abs(F(d, x)), 0, b); return simpson(x => Math.abs(F(d, x) - u(x)), a, b); };
function pruefe(modus, t) {
  const d = t.data;
  if (modus === 'stamm') { for (const x of [-1.3, 0.4, 1.7]) nah((rechne(t.solution, x + 1e-5) - rechne(t.solution, x - 1e-5)) / 2e-5, F(d, x), 'F′ = f bei ' + t.solution, 1e-5); if (d.c != null) nah(rechne(t.solution, d.px), d.py, 'P auf dem Graphen'); }
  if (modus === 'integral') nah(lies(t.solution), simpson(x => F(d, x), d.a, d.b), 'Integral');
  if (modus === 'flaeche') { nah(lies(t.solution), flaecheVon(d), 'Fläche'); for (const x of d.i1 == null ? [d.a, d.b] : [d.p, 0, d.q0]) nah(F(d, x), d.q ? X.wert(d.q, x) : 0, 'Grenze'); }
  if (modus === 'deuten' && !d.ctx) nah(lies(t.solution), d.frage === 'integral' ? simpson(x => F(d, x), d.p, d.q0) : flaecheVon(d), 'Bilanz');
}
for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S']) test(`${mode.id} Stufe ${level} ${lp}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 29 + mode.id.length), keys = new Set();
  for (let i = 0; i < 80; i++) {
    const t = M[mode.id].generate(level, lp, rng), d = t.data; keys.add(t.key);
    for (const s of [t.prompt, ...t.hints.map(x => x.text), M[mode.id].label(t), M[mode.id].praise(t)]) assert.ok(s && !/[{}\\]|undefined|NaN|null|^\w+\.[\w.]+$/.test(s), s);
    pruefe(mode.id, t);
    if (mode.id === 'aufgabe') { nah(lies(t.solution[1]), simpson(x => F(d, x), d.p, 0), 'Teil'); nah(lies(t.solution[2]), flaecheVon(d), 'Fläche'); }
    if (t.choices) { assert.strictEqual(new Set(t.choices.map(c => c.value)).size, lp === 'F' ? 3 : 4); for (const c of t.choices) if (c.value !== t.solution) falsch(mode.id, t, c.value); }
    for (const l of mode.id === 'aufgabe' ? t.solution.map((wert, k) => ({ n: k, wert })) : [t.solution]) assert.ok(M[mode.id].check(t, l).ok, 'Musterlösung ' + JSON.stringify(l) + ' ' + t.key);
  }
  assert.ok(keys.size >= 12, 'genug verschiedene Aufgaben: ' + keys.size);
});
test('stamm: jede Konstante gilt, typische Fehler werden erkannt', () => {
  const t = M.stamm.bau({ f: { k: [2, -6, 3] } }), e = M.stamm.bau({ f: { e: 6, r: 3, c: 2 } }), p = M.stamm.bau({ f: { k: [0, -6, 4] }, px: 1, py: 2, c: 2 + 3 - 4 / 3 }), ok = (x, s) => assert.ok(M.stamm.check(x, s).ok, s);
  for (const s of ['x^3-3x^2+2x', 'x^3-3x^2+2x+7', 'x^3-3x^2+2x+c', 'x^3-3x^2+2x+C', 'F(x)=x^3-3x^2+2x', 'x(x^2-3x+2)-\\frac12']) ok(t, s);
  ok(e, '2e^{3x}+2x'); ok(e, '2e^{3x}+2x-5');
  falsch('stamm', t, '6x-6', 'ABLEITUNG'); falsch('stamm', t, '3x^2-6x+2', 'FUNKTION'); falsch('stamm', t, '3x^3-6x^2+2x', 'FAKTOR'); falsch('stamm', t, '9x^3-12x^2+2x', 'FAKTOR'); falsch('stamm', t, 'x^3-3x^2', 'KONSTANTE'); falsch('stamm', t, 'x^3-3x^2+2', 'KONSTANTE'); falsch('stamm', t, 'x^3+3x^2+2x', 'WRONG'); falsch('stamm', t, 'x^3+', 'SYNTAX');
  falsch('stamm', e, '6e^{3x}+2x', 'INNERE'); falsch('stamm', e, '18e^{3x}+2x', 'INNERE'); falsch('stamm', e, '2e^{3x}', 'KONSTANTE'); falsch('stamm', e, '2e^{3x}+2', 'KONSTANTE');
  const q = M.stamm.bau({ f: { k: [0, 6] }, px: 1, py: 5, c: 2 });
  ok(q, '3x^2+2'); falsch('stamm', q, '3x^2', 'C_FEHLT'); falsch('stamm', q, '3x^2+c', 'C_FEHLT'); falsch('stamm', q, '3x^2+4', 'C_FEHLT'); assert.ok(p);
});
test('integral, flaeche, deuten: typische Fehler', () => {
  const i = M.integral.bau({ f: { k: [0, 2, 3] }, a: 1, b: 2, i: 10 });      // F = x³ + x²: 12 − 2
  assert.ok(M.integral.check(i, '20/2').ok);
  falsch('integral', i, '−10', 'GRENZEN'); falsch('integral', i, '12', 'NUR_OBEN'); falsch('integral', i, '14', 'ADDIERT'); falsch('integral', i, '11', 'OHNE_STAMM'); falsch('integral', i, '10,01', 'GERUNDET'); falsch('integral', i, '7', 'WRONG'); falsch('integral', i, '', 'SYNTAX');
  const eine = M.flaeche.bau({ f: { k: [0, -6, 6] }, a: 0, b: 1, i: -1, A: 1 }), z = { f: { k: [0, -12, -6, 6] }, p: -1, q0: 2, i1: 2.5, i2: -16, i: -13.5, A: 18.5 }, zwei = M.flaeche.bau(z);
  falsch('flaeche', eine, '−1', 'NEGATIV'); falsch('flaeche', zwei, '−27/2', 'BILANZ'); falsch('flaeche', zwei, '13,5', 'BILANZ'); falsch('flaeche', zwei, '16', 'EIN_TEIL'); assert.ok(M.flaeche.check(zwei, '37/2').ok && M.flaeche.check(zwei, '18,5').ok);
  const b = X.bauBilanz(z, 'integral');
  assert.ok(M.deuten.check(b, '−13,5').ok); falsch('deuten', b, '18,5', 'BETRAG'); falsch('deuten', b, '13,5', 'VORZEICHEN'); falsch('deuten', b, '16', 'EIN_TEIL');
});
test('Vorrat: genug Funktionen, alle Ergebnisse mit kleinem Nenner', () => {
  for (const [name, min] of [['PARABEL', 40], ['KUBISCH', 20], ['ZWISCHEN', 100]]) { const l = X[name](); assert.ok(l.length >= min, name + ' ' + l.length); for (const d of l) assert.ok(X.bruch(d.A)[1] <= 6, name + ' ' + d.A); }
});
test('pruefung: je 5 BE, Musterlösungen und Texte', () => {
  const rng = LA.rng.mulberry32(8);
  for (const niveau of [1, 2]) for (const bau of LA.app.pruefung[niveau]) for (let i = 0; i < 60; i++) {
    const teile = bau(rng);
    assert.strictEqual(teile.reduce((s, x) => s + x.be, 0), 5);
    for (const x of teile) { pruefe(x.modus, x.task); assert.ok(M[x.modus].check(x.task, x.task.solution).ok, x.task.key); for (const s of [x.task.prompt, ...x.task.hints.map(z => z.text), M[x.modus].label(x.task)]) assert.ok(!/[{}\\]|undefined|NaN|null/.test(s), s); }
  }
});
test('jeder Fehlercode des Manifests wird ausgelöst', () => assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []));
console.log(n + ' Tests bestanden (S25 Integrale).');
