/* Aufgaben- und Prüftests für S24 Binomialverteilung: node apps/s24_binomialverteilung/tasks.test.js
   Unabhängige Referenz: Die Verteilung entsteht hier durch schrittweises Falten einzelner Versuche, ohne Binomialkoeffizient. */
'use strict';
const assert = require('assert');
const path = require('path');
let root = path.join(__dirname, '..', '..');
if (!require('fs').existsSync(path.join(root, 'core', 'texts.json'))) root = process.env.LA_ENGINE || path.join(__dirname, '..', '..', '..', '..', 'engines', 'sek');
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js', 'inputs.js'].forEach(f => require(path.join(root, 'core', f)));
require(path.join(root, 'core', 'components', 'mathtasten.js'));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes, X = LA.app._test, lies = LA.inputs.luecken.lies, alle = Object.assign({}, M, LA.app.pruefmodi);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const nah = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, msg + ': ' + a + ' / ' + b);
const gesehen = new Set();
const falsch = (modus, t, ans, code) => {
  const c = alle[modus].check(t, ans);
  assert.ok(!c.ok, modus + ' akzeptiert falsch: ' + JSON.stringify(ans) + ' bei ' + t.key);
  assert.ok(manifest.errorCodes[c.errorCode] && c.tip && !/[{}]|undefined|tip\./.test(c.tip), c.errorCode + ': ' + c.tip);
  if (code) assert.strictEqual(c.errorCode, code, modus + ' ' + t.key + ' ' + JSON.stringify(ans));
  gesehen.add(c.errorCode);
};
/** Verteilung der Trefferzahl nach n Versuchen */
const cache = {};
function verteilung(nn, p) { const k = nn + ':' + p; if (cache[k]) return cache[k]; let v = [1]; for (let i = 0; i < nn; i++) { const w = Array(v.length + 1).fill(0); v.forEach((x, j) => { w[j] += x * (1 - p); w[j + 1] += x * p; }); v = w; } return (cache[k] = v); }
const sum = (v, a, b) => v.slice(Math.max(0, a), b + 1).reduce((s, x) => s + x, 0);
const kenngroessen = v => { const mu = v.reduce((s, x, k) => s + k * x, 0); return [mu, Math.sqrt(v.reduce((s, x, k) => s + (k - mu) ** 2 * x, 0))]; };
/** Wahrscheinlichkeit eines Bereichs aus dem Text „P(3 ≤ X ≤ 5)“ */
function ausText(v, s) {
  let m;
  s = s.replace(/\u00a0/g, ' ');
  if ((m = /P\(X = (\d+)\)/.exec(s))) return v[+m[1]];
  if ((m = /P\(X ≤ (\d+)\)/.exec(s))) return sum(v, 0, +m[1]);
  if ((m = /P\(X < (\d+)\)/.exec(s))) return sum(v, 0, +m[1] - 1);
  if ((m = /P\(X ≥ (\d+)\)/.exec(s))) return sum(v, +m[1], v.length);
  m = /P\((\d+) ≤ X ≤ (\d+)\)/.exec(s); return sum(v, +m[1], +m[2]);
}
const wertTerm = w => { const z = w.map(lies); let c = 1; for (let i = 1; i <= z[1]; i++) c = c * (z[0] - z[1] + i) / i; return c * z[2] ** z[3] * z[4] ** z[5]; };
function pruefe(modus, t) {
  const d = t.data;
  if (modus === 'term' || modus === 'kterm') { const v = verteilung(d.n, d.p); if (d.art === 'genau') nah(wertTerm(t.solution), v[d.k], 1e-9, 'Term'); else { const w = lies(t.solution[0]) ** lies(t.solution[1]); nah(d.art === 'mind1' ? 1 - w : w, d.art === 'mind1' ? sum(v, 1, d.n) : d.art === 'kein' ? v[0] : v[d.n], 1e-9, d.art); } }
  if (modus === 'kenn') { const [mu, s] = kenngroessen(verteilung(d.n, d.p)); nah(d.mu, mu, 1e-6, 'μ'); nah(d.sigma, s, 1e-6, 'σ'); }
  if (modus === 'ablesen') { const soll = ausText(verteilung(d.n, d.p), t.prompt); nah(lies(t.solution[0]), soll, d.typ === 'bild' ? 0.0071 : 0.0101, t.prompt); }      // Runden auf 0,01, dazu nicht dargestellte Säulen (bis 0,002)
  if (modus === 'mup') { const v = verteilung(d.n, d.p); assert.strictEqual(v.indexOf(Math.max(...v)), d.mu, 'höchste Säule bei μ'); nah(kenngroessen(v)[0], d.mu, 1e-6, 'μ'); }
}
for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S']) test(`${mode.id} Stufe ${level} ${lp}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 23 + mode.id.length), keys = new Set();
  for (let i = 0; i < 120; i++) {
    const t = M[mode.id].generate(level, lp, rng); keys.add(t.key);
    for (const s of [t.prompt, ...t.hints.map(x => x.text), M[mode.id].label(t), M[mode.id].praise(t)]) assert.ok(s && !/[{}]|undefined|NaN|^\w+\.[\w.]+$/.test(s), s);
    if (mode.id === 'aufgabe') { const A = t.data.a, v = verteilung(A.n, A.p); assert.strictEqual(v.indexOf(Math.max(...v)), A.mu); nah(wertTerm(t.solution[1]), v[t.data.k], 1e-9, 'Term'); nah(lies(t.solution[2][0]), sum(v, A.a, A.b), 0.0051, 'Intervall'); } else pruefe(mode.id, t);
    if (mode.id === 'deuten') { assert.strictEqual(new Set(t.choices.map(c => c.value)).size, lp === 'F' ? 3 : 4); for (const c of t.choices) if (c.value !== t.solution) falsch('deuten', t, c.value); }
    for (const l of mode.id === 'aufgabe' ? t.solution.map((wert, k) => ({ n: k, wert })) : [t.solution]) assert.ok(M[mode.id].check(t, l).ok, 'Musterlösung ' + JSON.stringify(l) + ' ' + t.key);
  }
  assert.ok(keys.size >= 12, 'genug verschiedene Aufgaben: ' + keys.size);
});
test('Diagramm: Ablesen auf 0,005 genau gilt, Grenzfehler werden immer erkannt', () => {
  const rng = LA.rng.mulberry32(4);
  for (let i = 0; i < 400; i++) {
    const d = X.dAblesen(rng), t = M.ablesen.bau(d), v = verteilung(d.n, d.p), s = x => String(Math.round(x * 1000) / 1000).replace('.', ',');
    let abgelesen = 0; for (let k = d.a; k <= d.b; k++) abgelesen += Math.round(v[k] * 200) / 200;
    assert.ok(M.ablesen.check(t, [s(abgelesen)]).ok, t.key + ' ' + abgelesen);
    if (d.art !== 'gleich') falsch('ablesen', t, [s(sum(v, d.a, d.b + 1))], 'GRENZE');
    if (d.art === 'intervall') falsch('ablesen', t, [s(sum(v, d.a - 1, d.b))], 'GRENZE');
  }
});
test('term: typische Fehler', () => {
  const d = { ctx: 'rad', n: 10, p: 0.3, k: 4 }, t = M.term.bau(d, 'genau'), m = M.term.bau(d, 'mind1'), a = M.term.bau(d, 'alle'), f = (w, code) => falsch('term', t, w.split(' '), code);
  for (const w of ['10 4 0,3 4 0,7 6', '10 6 0,3 4 0,7 6', '10 4 0,7 6 0,3 4', '10 4 3/10 4 7/10 6']) assert.ok(M.term.check(t, w.split(' ')).ok, w);
  f('10 4 0,3 6 0,7 4', 'PQ_VERTAUSCHT'); f('4 10 0,3 4 0,7 6', 'BINOM_VERTAUSCHT'); f('10 3 0,3 4 0,7 6', 'BINOM'); f('10 4 0,3 4 0,3 6', 'GEGENP'); f('10 4 0,3 4 0,7 10', 'EXPONENT'); f('10 5 0,3 5 0,7 5', 'WRONG'); falsch('term', t, ['10', '', '1', '1', '1', '1'], 'SYNTAX');
  falsch('term', m, ['0,3', '10'], 'PQ_VERTAUSCHT'); falsch('term', a, ['0,7', '10'], 'PQ_VERTAUSCHT'); falsch('term', m, ['0,5', '10'], 'BASIS'); falsch('term', m, ['0,7', '9'], 'EXPONENT');
});
test('kenn, mup, ablesen: typische Fehler', () => {
  const K = { n: 25, p: 0.2, mu: 5, sigma: 2 }, k = art => M.kenn.bau(K, art);
  assert.ok(M.kenn.check(k('pn'), ['1/5', '25']).ok);
  falsch('kenn', k('ms'), ['5', '4'], 'VARIANZ'); falsch('kenn', k('ms'), ['20', '2'], 'GEGENP'); falsch('kenn', k('ms'), ['6', '2'], 'MU_FALSCH'); falsch('kenn', k('ms'), ['5', '3'], 'SIGMA_FALSCH');
  falsch('kenn', k('pn'), ['0,8', '25'], 'GEGENP'); falsch('kenn', k('pn'), ['0,6', '25'], 'WURZEL'); falsch('kenn', k('pn'), ['0,3', '25'], 'P_FALSCH'); falsch('kenn', k('pn'), ['20', '25'], 'PROZENT'); falsch('kenn', k('n'), ['1'], 'N_MAL'); falsch('kenn', k('n'), ['30'], 'N_FALSCH');
  const mup = LA.app.pruefmodi.mup, u = mup.bau({ n: 20, p: 0.2, mu: 4 });
  falsch('mup', u, ['5', '0,25'], 'MU_ABLESEN'); falsch('mup', u, ['4', '0,8'], 'GEGENP'); falsch('mup', u, ['4', '0,4'], 'P_FALSCH'); falsch('mup', u, ['4', '20'], 'PROZENT');
  const g = M.ablesen.bau({ typ: 'gegen', n: 20, p: 0.3, k: 5, f1: 0.42, soll: 0.58 }), s = M.ablesen.bau({ typ: 'symmetrie', n: 20, p: 0.5, k: 7, m: 13, f1: 0.13, soll: 0.13 }), diff = M.ablesen.bau({ typ: 'differenz', n: 20, p: 0.3, k: 4, m: 6, f1: 0.24, f2: 0.61, soll: 0.37 });
  falsch('ablesen', g, ['0,42'], 'GEGENEREIGNIS'); falsch('ablesen', s, ['0,87'], 'SYMMETRIE'); falsch('ablesen', diff, ['0,85'], 'ADDIERT'); falsch('ablesen', g, ['58'], 'PROZENT'); falsch('ablesen', diff, ['0,5'], 'WRONG');
  const v = verteilung(20, 0.2), b = M.ablesen.bau({ typ: 'bild', art: 'intervall', n: 20, p: 0.2, mu: 4, a: 3, b: 5, soll: sum(v, 3, 5), tol: 0.02 });
  falsch('ablesen', b, ['0,22'], 'EINZELWERT'); falsch('ablesen', b, ['0,9'], 'UNGENAU');
});
test('pruefung: je 5 BE, Musterlösungen und Texte', () => {
  const rng = LA.rng.mulberry32(8);
  for (const niveau of [1, 2]) for (const bau of LA.app.pruefung[niveau]) for (let i = 0; i < 80; i++) {
    const teile = bau(rng);
    assert.strictEqual(teile.reduce((s, x) => s + x.be, 0), 5);
    for (const x of teile) { pruefe(x.modus, x.task); assert.ok(alle[x.modus].check(x.task, x.task.solution).ok, x.task.key); for (const s of [x.task.prompt, ...x.task.hints.map(z => z.text), alle[x.modus].label(x.task)]) assert.ok(!/[{}]|undefined|NaN/.test(s), s); }
  }
});
test('jeder Fehlercode des Manifests wird ausgelöst', () => assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []));
console.log(n + ' Tests bestanden (S24 Binomialverteilung).');
