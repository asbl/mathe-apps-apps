/* Generator- und Prüffunktions-Tests für C14 Teiler und Teilbarkeit: node apps/c14_teilbarkeit/tasks.test.js */
'use strict';
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes, A = LA.app;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const codes = Object.keys(manifest.errorCodes);
const zahl = s => Number(String(s).replace(/\s/g, ''));

for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S', 'Fuchs']) {
  test(`${mode.id} Stufe ${level} ${lp}: Lösung stimmt, Texte ohne Platzhalter, Fehlercodes im Manifest`, () => {
    const rng = LA.rng.mulberry32(level * 13 + lp.length);
    for (let i = 0; i < 2000; i++) {
      const t = M[mode.id].generate(level, lp, rng), d = t.data;
      assert.ok(M[mode.id].check(t, t.solution).ok, 'Musterlösung: ' + t.prompt);
      assert.ok(!/\?\.|\?$/.test(d.step), 'Rechenweg ohne offene Frage: ' + d.step);
      for (const s of [t.prompt, d.term, d.step, ...t.hints.map(x => x.text), M[mode.id].praise(t)]) assert.ok(!/[{}]|undefined|NaN/.test(s), s);
      if (t.answerType === 'choice') {
        assert.strictEqual(typeof t.solution, 'boolean');
        const r = M[mode.id].check(t, !t.solution);
        assert.strictEqual(r.ok, false); assert.ok(codes.includes(r.errorCode), String(r.errorCode)); assert.ok(r.tip && !/[{}]|undefined/.test(r.tip), r.tip);
      } else {
        for (const w of d.wrong) { assert.ok(codes.includes(w.c), w.c); assert.notStrictEqual(w.v, t.solution); const r = M[mode.id].check(t, w.v); assert.strictEqual(r.errorCode, w.c); }
        assert.strictEqual(M[mode.id].check(t, t.solution + 999).ok, false);
      }
    }
  });
}
test('Teiler und Hilfe stimmen mit der Zahlentheorie überein', () => {
  const rng = LA.rng.mulberry32(2);
  for (let i = 0; i < 2000; i++) {
    const t = M.teilerzahl.generate(2, 'S', rng), nn = zahl(t.data.n);
    assert.strictEqual(t.solution, A.teiler(nn).length);
    assert.strictEqual(M.teilerzahl.check(t, A.paare(nn).length).errorCode, A.paare(nn).length === t.solution ? undefined : 'NUR_PAARE_GEZAEHLT');
    const u = M.teilt.generate(2, 'S', rng); assert.strictEqual(u.solution, zahl(u.data.b) % zahl(u.data.a) === 0);
  }
});
test('Vielfache: Lösung ist das kleinste Vielfache über der Grenze', () => {
  const rng = LA.rng.mulberry32(4);
  for (let i = 0; i < 2000; i++) { const t = M.vielfache.generate(2, 'S', rng), a = t.data.a, g = zahl(t.data.grenze); assert.strictEqual(t.solution % a, 0); assert.ok(t.solution > g && t.solution - a <= g); }
});
test('Teilbarkeitsregeln: Antwort entspricht der Division; Quersumme und Typen', () => {
  const rng = LA.rng.mulberry32(6); const seen = new Set();
  for (let i = 0; i < 4000; i++) {
    const t = M.regeln.generate(i % 2 + 1, 'S', rng), nn = zahl(t.data.n); seen.add(t.data.d);
    assert.strictEqual(t.solution, nn % t.data.d === 0);
  }
  assert.deepStrictEqual([...seen].sort((a, b) => a - b), [2, 3, 4, 5, 6, 9, 10]);
  assert.strictEqual(A.quersumme(4836), 21);
});
test('Primzahlen: Aufgaben enthalten Fallen (1, ungerade zusammengesetzte), Typen stimmen', () => {
  const rng = LA.rng.mulberry32(8); let eins = 0, ungerade = 0;
  for (let i = 0; i < 4000; i++) {
    const t = M.prim.generate(i % 2 + 1, 'S', rng), nn = zahl(t.data.n);
    assert.strictEqual(t.solution, A.isPrime(nn));
    if (nn === 1) { eins++; assert.strictEqual(M.prim.check(t, true).errorCode, 'EINS_IST_PRIM'); }
    if (!t.solution && nn % 2 === 1 && nn > 1) { ungerade++; assert.strictEqual(M.prim.check(t, true).errorCode, 'UNGERADE_FUER_PRIM'); }
    if (t.solution) assert.strictEqual(M.prim.check(t, false).errorCode, 'PRIM_VERKANNT');
  }
  assert.ok(eins > 20 && ungerade > 200);
  assert.deepStrictEqual([1, 2, 9, 11, 91, 97].map(A.isPrime), [false, true, false, true, false, true]);
});

test('Erklärungen: Manifest und App-Inhalt passen zusammen', () => {
  const erk = manifest.erklaerungen || [];
  assert.ok(erk.length >= 4, 'mindestens vier Erklärungen im Manifest');
  assert.deepStrictEqual(manifest.laufzeit, { nutzt: { erklaerung: 1 } });
  const ctx = { t: (k, v) => LA.t(k, v) };
  for (const e of erk) {
    const spec = A.explanations[e.id];
    assert.ok(spec, 'Inhalt fehlt in app.js: ' + e.id);
    assert.ok(e.modes.every(m => M[m]), 'unbekannter Modus in ' + e.id + ': ' + e.modes.join(','));
    const steps = spec.steps(ctx);
    assert.ok(steps.length >= 4, e.id + ': zu wenige Schritte (' + steps.length + ')');
    const ids = new Set(steps.map(s => s.id));
    for (const [code, step] of Object.entries(e.errorCodes || {})) {
      assert.ok(manifest.errorCodes[code], 'unbekannter Fehlercode: ' + code);
      assert.ok(ids.has(step), e.id + ': Schritt „' + step + '“ fehlt');
    }
    for (const s of steps) {
      assert.ok(typeof s.text === 'string' && s.text && !/\{[a-z_]+\}/.test(s.text), e.id + ': Platzhalter im Text: ' + s.text);
      if (s.ask) {
        assert.ok(s.ask.options.some(o => o.ok), e.id + ': Frage ohne richtige Option');
        assert.ok(s.ask.yes && s.ask.no, e.id + ': Rückmeldung zur Frage fehlt');
      }
    }
  }
});
console.log(`\n${n} Tests bestanden (C14 Teilbarkeit).`);
