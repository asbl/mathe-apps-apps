/* Generator- und Prüffunktions-Tests für S17 Mathe-Eingabe: node apps/s17_mathe_eingabe/tasks.test.js
   Lädt neben dem Kern auch das Modul mathfield (MathLive, vendoriert; mit DOM-Stubs im Node). */
'use strict';
const assert = require('assert');
const path = require('path');
let root = path.join(__dirname, '..', '..');
if (!require('fs').existsSync(path.join(root, 'core', 'texts.json'))) {
  root = process.env.LA_ENGINE || path.join(__dirname, '..', '..', '..', 'mathe-apps-sek-engine');
}
// minimale DOM-Stubs, damit die vendorierte MathLive-Bibliothek unter Node lädt
globalThis.window = globalThis;
globalThis.document = {
  createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
  createElementNS: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
  head: { appendChild() {} },
  addEventListener() {}
};
try { Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'node' }, configurable: true }); } catch (e) { /* Node hat navigator schon */ }
globalThis.HTMLElement = class {};
globalThis.customElements = { define() {}, get() { return undefined; } };
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js', 'inputs.js'].forEach(f => require(path.join(root, 'core', f)));
require(path.join(root, 'core', 'components', 'mathfield.js'));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes;
assert.ok(LA.mathfield && LA.mathfield.available, 'Modul mathfield muss geladen sein');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const codes = Object.keys(manifest.errorCodes);

for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S', 'Fuchs']) {
  test(`${mode.id} Stufe ${level} ${lp}: Lösung stimmt, Texte ohne Platzhalter`, () => {
    const rng = LA.rng.mulberry32(level * 137 + lp.length + mode.id.length);
    for (let i = 0; i < 150; i++) {
      const t = M[mode.id].generate(level, lp, rng);
      assert.ok(t.prompt && !/\{[^}]*\}|undefined|NaN/.test(t.prompt), 'Prompt: ' + t.prompt);
      for (const s of [t.prompt, ...t.hints.map(x => x.text)]) assert.ok(!/\{[^}]*\}|undefined|NaN/.test(s), s);
      if (mode.id === 'abschreiben') {
        // die Musterlösung (LaTeX) muss akzeptiert werden, mit und ohne Leerzeichen
        assert.ok(M[mode.id].check(t, t.solution).ok, 'Lösung akzeptiert: ' + t.solution);
        assert.ok(M[mode.id].check(t, t.solution.replace(/([+\-=])/g, ' $1 ')).ok, 'mit Leerzeichen: ' + t.solution);
        const bad = M[mode.id].check(t, '999');
        assert.ok(!bad.ok && codes.includes(bad.errorCode), 'falsch abgelehnt mit Manifest-Code: ' + bad.errorCode);
      } else {
        assert.ok(M[mode.id].check(t, 'x = ' + t.solution).ok, 'x=… akzeptiert: ' + t.data.latex);
        assert.ok(M[mode.id].check(t, String(t.solution)).ok, 'nackte Zahl akzeptiert');
        assert.ok(!M[mode.id].check(t, 'x = ' + (t.solution + 1)).ok, 'falsch abgelehnt');
      }
    }
  });
}

test('mathfield-Modul: kanonisches LaTeX (AST-Roundtrip)', () => {
  const ML = LA.mathfield.ML;
  const canon = s => String(ML.astToLatex(ML.latexToAST(s))).replace(/\s+/g, '');
  assert.strictEqual(canon('2x + 5'), canon('2x+5'));
  assert.strictEqual(canon('x^2-4'), canon('x^2 - 4'));
  assert.notStrictEqual(canon('2x+5'), canon('2x+6'));
});
console.log(n + ' Tests bestanden');
