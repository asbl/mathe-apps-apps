/* Aufgaben- und Prüftests für S28 Graphen: node apps/s28_graphen/tasks.test.js
   Unabhängige Referenz: Ableitungen und Vorzeichen werden numerisch aus den gezeichneten Kurven bestimmt. */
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
const LA = globalThis.LA, M = LA.app.modes, { dfn, ffn, fx, wert, loesungVon, VORRAT, fragen } = LA.app._test;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const gesehen = new Set();
const falsch = (modus, t, ans, code) => {
  const c = M[modus].check(t, ans);
  assert.ok(!c.ok, modus + ' akzeptiert falsch: ' + ans + ' bei ' + t.key);
  assert.ok(manifest.errorCodes[c.errorCode] && c.tip && !/[{}]|undefined|tip\./.test(c.tip), c.errorCode + ': ' + c.tip);
  if (code) assert.strictEqual(c.errorCode, code, modus + ' ' + t.key + ' ' + ans);
  gesehen.add(c.errorCode);
};
const sauber = s => assert.ok(s && !/[{}]|undefined|NaN|^(g|w|a|erk|\w+\.[ph]\w*)\./.test(s), s);
/** numerische Ableitung und Vergleich zweier Kurven auf [-3,5; 3,5] */
const abl = f => x => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;
const PUNKTE = Array.from({ length: 57 }, (_, i) => -3.5 + i / 8);
const gleich = (f, g) => PUNKTE.every(x => Math.abs(f(x) - g(x)) < 1e-4 * (1 + Math.abs(f(x))));
/** Vorzeichenwechsel bzw. Verlauf von f′ rund um eine Stelle */
const vz = (f, x) => [Math.sign(f(x - 0.2)), Math.abs(f(x)) < 1e-9 ? 0 : Math.sign(f(x)), Math.sign(f(x + 0.2))].join();
function probeStelle(d, frage, x) {
  const f = y => wert(dfn(d), y);
  if (frage === 'max') assert.strictEqual(vz(f, x), '1,0,-1');
  if (frage === 'min') assert.strictEqual(vz(f, x), '-1,0,1');
  if (frage === 'sattel') assert.ok(['1,0,1', '-1,0,-1'].includes(vz(f, x)), vz(f, x));
  if (frage === 'wende') assert.ok(Math.abs(abl(f)(x)) < 1e-6 && Math.sign(abl(f)(x - 0.2)) !== Math.sign(abl(f)(x + 0.2)));
}
for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S']) test(`${mode.id} Stufe ${level} ${lp}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 17 + mode.id.length), keys = new Set();
  for (let i = 0; i < 300; i++) {
    const m = M[mode.id], t = m.generate(level, lp, rng), data = t.data, d = data.d;
    keys.add(t.key);
    for (const s of [t.prompt, ...t.hints.map(x => x.text), m.label(t), m.praise(t), ...(t.choices || []).map(c => c.label)]) sauber(s);
    if (mode.id === 'ableitung' || mode.id === 'stamm') {
      const passt = data.wahl.filter(o => (mode.id === 'ableitung' ? gleich(fx(o.q), abl(fx(data.bild))) : gleich(abl(fx(o.q)), fx(data.bild))));
      assert.deepStrictEqual(passt.map(o => o.b), [t.solution], 'genau ein Graph passt: ' + t.key);
      for (const a of data.wahl) for (const b of data.wahl) if (a !== b) assert.ok(!gleich(fx(a.q), fx(b.q)), 'verschiedene Graphen ' + t.key);
    }
    if (mode.id === 'ablesen') probeStelle(d, data.frage, Number(t.solution.replace('−', '-')));
    if (mode.id === 'aussagen') {
      assert.strictEqual(t.choices.length, lp === 'F' ? 3 : 4);
      assert.strictEqual(new Set(t.choices.map(c => c.value)).size, t.choices.length);
      const v = data.v, f = y => wert(dfn(d), y), num = s => Number(String(s).replace('−', '-'));
      let wahr;
      if (data.typ === 'mono' || data.typ === 'kruemm') {
        const xs = [0.02, 0.25, 0.5, 0.75, 0.98].map(u => num(v.a) + u * (num(v.b) - num(v.a)));
        const g = data.typ === 'mono' ? f : abl(f), plus = ['steigend', 'linksgekrümmt'].includes(v.was);
        assert.strictEqual(new Set(xs.map(x => Math.sign(g(x)))).size, 1, 'eindeutig im Intervall ' + t.key);
        assert.strictEqual(new Set(xs.map(x => Math.sign(abl(f)(x)))).size, 1, 'f′ monoton im Intervall ' + t.key);
        wahr = (g(xs[2]) > 0) === plus;
      }
      if (data.typ === 'extrem') wahr = vz(f, num(v.x)) === (v.was === 'Maximum' ? '1,0,-1' : '-1,0,1');
      if (data.typ === 'wende') wahr = Math.abs(abl(f)(num(v.x))) < 1e-6;
      assert.ok(t.solution.startsWith(wahr ? 'Wahr' : 'Falsch'), t.prompt + ' → ' + t.solution);
    }
    if (mode.id === 'aufgabe') { probeStelle(d, data.t1.frage, Number(t.solution[0].replace('−', '-'))); probeStelle(d, data.t2.frage, Number(t.solution[1].replace('−', '-')));
      assert.deepStrictEqual(data.wahl.filter(o => gleich(abl(fx(o.q)), fx(data.bild))).map(o => o.b), [t.solution[2]]);
      for (const b of ['A', 'B', 'C']) if (b !== t.solution[2]) falsch('aufgabe', t, { n: 2, wert: b }); }
    if (t.choices) for (const c of t.choices) if (c.value !== t.solution) falsch(mode.id, t, c.value);
    if (mode.id === 'ablesen') for (const [w, code] of data.codes) falsch('ablesen', t, String(w), code);
    const loes = mode.id === 'aufgabe' ? t.solution.map((w, k) => ({ n: k, wert: w })) : [t.solution];
    for (const l of loes) assert.ok(m.check(t, l).ok, mode.id + ' Musterlösung ' + JSON.stringify(l) + ' ' + t.key);
  }
  assert.ok(keys.size >= 8, 'genug verschiedene Aufgaben: ' + keys.size);
});
test('jede Art hat mindestens eine eindeutige Frage', () => {
  for (const [art, liste] of Object.entries(VORRAT)) for (const ns of liste) for (const a of [1, -1]) assert.ok(fragen({ art, a, ns }).length, art + ns);
});
test('Eingabefehler', () => {
  const t = M.ablesen.bau({ art: 'parabel', a: 1, ns: [-1, 3] }, 'max');
  assert.strictEqual(t.solution, '−1'); assert.ok(M.ablesen.check(t, '-1').ok);
  falsch('ablesen', t, '', 'SYNTAX'); falsch('ablesen', t, '3', 'ART'); falsch('ablesen', t, '1', 'EXTREM_ABL'); falsch('ablesen', t, '7', 'WRONG');
});
test('pruefung: je 5 BE, gleiche Funktion, Musterlösungen stimmen', () => {
  const rng = LA.rng.mulberry32(8);
  for (const niveau of [1, 2]) for (const bau of LA.app.pruefung[niveau]) for (let i = 0; i < 100; i++) {
    const teile = bau(rng);
    assert.strictEqual(teile.reduce((s, x) => s + x.be, 0), 5);
    assert.strictEqual(new Set(teile.map(x => x.task.data.d.a + ':' + x.task.data.d.ns.join())).size, 1);
    assert.notStrictEqual(teile[0].task.prompt, teile[1].task.prompt);
    for (const x of teile) { assert.ok(M[x.modus].check(x.task, x.task.solution).ok, x.task.key); for (const s of [x.task.prompt, ...x.task.hints.map(z => z.text), M[x.modus].label(x.task)]) sauber(s); }
  }
});
test('jeder Fehlercode des Manifests wird ausgelöst', () => assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []));
console.log(n + ' Tests bestanden (S28 Graphen).');
