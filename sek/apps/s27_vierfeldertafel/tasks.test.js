/* Aufgaben- und Prüftests für S27 Vierfeldertafel: node apps/s27_vierfeldertafel/tasks.test.js
   Unabhängige Referenz: Die Tafel wird durch Abzählen von 100 000 Personen aus den Zahlen des Aufgabentexts aufgebaut. */
'use strict';
const assert = require('assert');
const path = require('path');
let root = path.join(__dirname, '..', '..');
if (!require('fs').existsSync(path.join(root, 'core', 'texts.json'))) root = process.env.LA_ENGINE || path.join(__dirname, '..', '..', '..', '..', 'engines', 'sek');
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js', 'inputs.js'].forEach(f => require(path.join(root, 'core', f)));
require(path.join(root, 'core', 'components', 'mathtasten.js'));
require('./data.js'); require('./app.js');
const LA = globalThis.LA, M = LA.app.modes, { lies, felder, text } = LA.app._test;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const nah = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, msg + ': ' + a + ' / ' + b);
const gesehen = new Set();
const falsch = (modus, t, ans, code) => {
  const c = M[modus].check(t, ans);
  assert.ok(!c.ok, modus + ' akzeptiert falsch: ' + ans + ' bei ' + t.key);
  assert.ok(manifest.errorCodes[c.errorCode] && c.tip && !/[{}]|undefined|tip\./.test(c.tip), c.errorCode + ': ' + c.tip);
  if (code) assert.strictEqual(c.errorCode, code, modus + ' ' + t.key + ' ' + ans);
  gesehen.add(c.errorCode);
};
const sauber = s => assert.ok(s && !/[{}]|undefined|NaN|^(sach|text|e|u|\w+\.h[12])\./.test(s), s);
/** Personen [A∩B, A∩B̄, Ā∩B, Ā∩B̄] nur aus den Zahlen des Aufgabentexts (Stufe 1, 2 und 3) */
function zaehle(d) {
  const z = text(d).match(/\d+(,\d+)?/g).map(Number), N = d.stufe === 3 ? z[0] : 100000;
  let A, AB, B;
  if (d.stufe === 1) { [A, B, AB] = z.map(p => N * p / 100); }
  if (d.stufe === 2) { A = N * z[0] / 100; AB = A * z[1] / 100; B = N * z[2] / 100; }
  if (d.stufe === 3) { A = N * z[1] / 100; AB = A * z[2] / 100; B = z[3]; assert.strictEqual(z[4], N); }
  return { N, z: [AB, A - AB, B - AB, N - A - B + AB] };
}
function probe(d) {
  const { N, z: [p, q, r, s] } = zaehle(d);
  assert.ok([p, q, r, s].every(x => x > 0 && Number.isInteger(x)), 'ganze, positive Anzahlen: ' + [p, q, r, s]);
  const soll = [p, q, p + q, r, s, r + s, p + r, q + s];
  felder(d).forEach((v, k) => nah(v / 100, soll[k] / N, 'Feld ' + k));
  return { p: p / N, q: q / N, r: r / N, s: s / N, a: (p + q) / N, b: (p + r) / N };
}
/** Term „0,4 + 0,5 − 0,2“ oder „0,2 : 0,4“ ausrechnen */
const rechne = s => Function('return ' + s.replace(/−/g, '-').replace(/:/g, '/').replace(/,/g, '.'))();
for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S']) test(`${mode.id} Stufe ${level} ${lp}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 17 + mode.id.length), keys = new Set();
  for (let i = 0; i < 300; i++) {
    const m = M[mode.id], t = m.generate(level, lp, rng), d = t.data;
    keys.add(t.key);
    for (const s of [t.prompt, ...t.hints.map(x => x.text), m.label(t), m.praise(t), text(d)]) sauber(s);
    if (mode.id === 'unabhaengig' && level === 3) {      // der Text nennt nur die Ränder
      const [a, b] = text(d, 'rand').match(/\d+/g).map(x => x / 100);
      nah(lies(t.solution), a * b, 'Produkt'); assert.ok(m.check(t, t.solution).ok);
      continue;
    }
    const W = probe(d);
    if (mode.id === 'ausfuellen') { const N = d.n || 1, { p, q, r, s, a, b } = W; t.solution.forEach((x, k) => nah(lies(x), [p, q, a, r, s, 1 - a, b, 1 - b][k] * N, 'Eintrag ' + k)); }
    if (mode.id === 'rechnen') {
      const soll = { nurA: W.q, oder: W.p + W.q + W.r, genau: W.q + W.r, weder: W.s, bed: W.p / W.a, bedB: W.p / W.b };
      const art = Object.keys(soll).find(k => t.key.startsWith(k + d.sach));
      nah(lies(t.solution), soll[art], t.prompt);
      for (const [x, code] of d.erg.codes) assert.ok(Math.abs(x - d.erg.p) > 1e-9, 'Fehlerwert ist nicht die Lösung: ' + code);
    }
    if (mode.id === 'unabhaengig') {
      const ja = Math.abs(W.p - W.a * W.b) < 1e-9;
      assert.ok(t.solution.startsWith(ja ? 'Unabhängig' : 'Abhängig'), t.solution);
      assert.strictEqual(new Set(t.choices.map(c => c.value)).size, lp === 'F' ? 3 : 4, 'verschiedene Antworten');
    }
    if (mode.id === 'term') {
      const soll = { oder: W.p + W.q + W.r, nichtbeide: 1 - W.p, weder: W.s, bed: W.p / W.a, bedB: W.p / W.b }[d.art];
      nah(rechne(d.v.term), soll, d.v.term);
      assert.strictEqual(new Set(t.choices.map(c => c.value)).size, lp === 'F' ? 3 : 4, 'verschiedene Antworten');
    }
    if (mode.id === 'aufgabe') { nah(lies(t.solution[1]), W.p / W.b, 'bedingt'); nah(lies(t.solution[2]), W.a * W.b, 'Produkt'); }
    if (t.choices) for (const c of t.choices) if (c.value !== t.solution) falsch(mode.id, t, c.value);
    const loes = mode.id === 'aufgabe' ? t.solution.map((wert, k) => ({ n: k, wert })) : [t.solution];
    for (const l of loes) assert.ok(m.check(t, l).ok, mode.id + ' Musterlösung ' + JSON.stringify(l) + ' ' + t.key);
  }
  assert.ok(keys.size >= 40, 'genug verschiedene Aufgaben: ' + keys.size);
});
test('beide Urteile zur Unabhängigkeit kommen vor', () => {
  const rng = LA.rng.mulberry32(2), r = new Set();
  for (let i = 0; i < 60; i++) r.add(M.unabhaengig.generate(1, 'S', rng).solution.split(',')[0]);
  assert.deepStrictEqual([...r].sort(), ['Abhängig', 'Unabhängig']);
});
const dez = x => String(Math.round(x * 1e6) / 1e6).replace('.', ',');
/* A = 0,4; B unter A = 0,8; B unter Ā = 0,3 */
const BSP = (stufe, nn) => ({ sach: 'schule', stufe, n: nn || 0, z: [32, 8, 18, 42], a: 4, c: 8 });
const SOLL = [0.32, 0.08, 0.4, 0.18, 0.42, 0.6, 0.5, 0.5];
test('typische Fehler in der Tafel', () => {
  const t = M.ausfuellen.bau(BSP(2)), f = (a, code) => falsch('ausfuellen', t, a.map(dez), code);
  assert.deepStrictEqual(t.solution, SOLL.map(dez));
  assert.ok(M.ausfuellen.check(t, ['8/25', '2/25', '2/5', '0,18', '0,42', '3/5', '1/2', '0,5']).ok);
  f(SOLL.map(x => x * 100), 'PROZENT'); f([0.8, -0.4, 0.4, -0.3, 0.9, 0.6, 0.5, 0.5], 'NEGATIV'); f([0.8, 0.08, 0.4, 0.18, 0.42, 0.6, 0.5, 0.5], 'BEDINGT_ALS_SCHNITT');
  f([0.32, 0.18, 0.5, 0.08, 0.42, 0.5, 0.4, 0.6], 'VERTAUSCHT'); f([0.32, 0.1, 0.4, 0.18, 0.42, 0.6, 0.5, 0.5], 'SUMME'); f([0.22, 0.18, 0.4, 0.28, 0.32, 0.6, 0.5, 0.5], 'WRONG');
  falsch('ausfuellen', t, ['', '1', '1', '1', '1', '1', '1', '1'], 'SYNTAX');
  const z = M.ausfuellen.bau(BSP(3, 200));
  assert.ok(M.ausfuellen.check(z, ['64', '16', '80', '36', '84', '120', '100', '100']).ok);
  falsch('ausfuellen', z, SOLL.map(dez), 'ANTEIL');
});
test('typische Fehler beim Rechnen', () => {
  const t = art => M.rechnen.bau(BSP(art.startsWith('bed') ? 3 : 1, art.startsWith('bed') ? 200 : 0), art), f = (art, ans, code) => falsch('rechnen', t(art), ans, code);
  assert.deepStrictEqual(['nurA', 'oder', 'genau', 'weder', 'bed', 'bedB'].map(a => t(a).solution), ['0,08', '0,58', '0,26', '0,42', '4/5', '16/25']);
  assert.ok(M.rechnen.check(t('bedB'), '0,64').ok && M.rechnen.check(t('bedB'), '64/100').ok && M.rechnen.check(t('bedB'), '0,32/0,5').ok);
  f('nurA', '0,4', 'RAND'); f('nurA', '0,32', 'FALSCHE_ZELLE'); f('nurA', '0,92', 'GEGENEREIGNIS');
  f('oder', '0,9', 'ODER_ADDIERT'); f('oder', '0,26', 'GENAU'); f('oder', '0,32', 'UND_ODER'); f('genau', '0,58', 'GENAU'); f('weder', '0,68', 'UND_ODER');
  f('bedB', '0,32', 'BEZUG_ALLE'); f('bedB', '0,8', 'UMGEKEHRT'); f('bedB', '0,4', 'OHNE_BEDINGUNG'); f('bedB', '0,5', 'NUR_BEDINGUNG');
  f('bedB', '0,645', 'GERUNDET'); f('bedB', '0,9', 'WRONG'); f('bedB', '64', 'PROZENT'); f('bedB', '−0,1', 'NEGATIV'); f('bedB', '', 'SYNTAX');
});
test('typische Fehler zur Unabhängigkeit', () => {
  const t = M.unabhaengig.bauWert(BSP(2)), f = (ans, code) => falsch('unabhaengig', t, ans, code);
  assert.strictEqual(t.solution, '0,2');
  f('0,9', 'ADDIERT'); f('0', 'DISJUNKT'); f('0,4', 'KLEINER'); f('0,1', 'DIFFERENZ');
});
test('pruefung: je 5 BE, gleicher Sachverhalt, Musterlösungen stimmen', () => {
  const rng = LA.rng.mulberry32(8);
  for (const niveau of [1, 2]) for (const bau of LA.app.pruefung[niveau]) for (let i = 0; i < 100; i++) {
    const teile = bau(rng);
    assert.strictEqual(teile.reduce((s, x) => s + x.be, 0), 5);
    assert.strictEqual(new Set(teile.map(x => x.task.data.sach + x.task.data.z.join() + x.task.data.n)).size, 1);
    for (const x of teile) { assert.ok(M[x.modus].check(x.task, x.task.solution).ok, x.task.key); for (const s of [x.task.prompt, ...x.task.hints.map(z => z.text), M[x.modus].label(x.task)]) sauber(s); }
  }
});
test('jeder Fehlercode des Manifests wird ausgelöst', () => assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []));
console.log(n + ' Tests bestanden (S27 Vierfeldertafel).');
