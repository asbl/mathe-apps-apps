/* Generator- und Prüffunktions-Tests für S18 Potenzgleichungen: node apps/s18_potenzgleichungen/tasks.test.js */
'use strict';
const assert = require('assert');
const path = require('path');
let root = path.join(__dirname, '..', '..');
if (!require('fs').existsSync(path.join(root, 'core', 'texts.json'))) {
  root = process.env.LA_ENGINE || path.join(__dirname, '..', '..', '..', 'mathe-apps-sek-engine');
}
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require(path.join(root, 'core', 'components', 'algebra.js'));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes;
assert.ok(LA.algebra && LA.algebra.available, 'Modul algebra muss geladen sein');
assert.ok(LA.app.explanations && LA.app.explanations.potenzgleichung && LA.app.explanations.substitution, 'Erklärungen müssen registriert sein');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const codes = Object.keys(manifest.errorCodes);

for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S', 'Fuchs']) {
  test(`${mode.id} Stufe ${level} ${lp}: CE-Lösung stimmt, Texte ohne Platzhalter`, () => {
    const rng = LA.rng.mulberry32(level * 139 + lp.length + mode.id.length);
    for (let i = 0; i < 100; i++) {
      const t = M[mode.id].generate(level, lp, rng);
      assert.ok(t.prompt && !/\{[^}]*\}|undefined|NaN/.test(t.prompt), 'Prompt: ' + t.prompt);
      for (const s of [t.prompt, ...t.hints.map(x => x.text)]) assert.ok(!/\{[^}]*\}|undefined|NaN/.test(s), s);
      const sol = LA.algebra.solve(t.data.latex, 'x');
      assert.ok(sol.ok, 'CE löst: ' + t.data.latex);
      if (mode.id === 'anzahl') {
        assert.strictEqual(sol.solutions.length, t.solution, t.data.latex + ' -> ' + sol.solutions.length + ' vs ' + t.solution);
        assert.ok(M[mode.id].check(t, t.solution).ok);
        const wrong = t.choices.find(c => c.value !== t.solution);
        const bad = M[mode.id].check(t, wrong.value);
        assert.ok(!bad.ok && codes.includes(bad.errorCode), 'Fehlercode im Manifest: ' + bad.errorCode);
      } else {
        const roots = t.data.roots;
        assert.strictEqual(sol.solutions.length, roots.length, t.data.latex + ': CE ' + sol.solutions.length + ' vs App ' + roots.length);
        // Musterlösung in verschiedenen Schreibweisen akzeptiert
        const ans = roots.map(r => 'x = ' + r).join(' und ');
        assert.ok(M[mode.id].check(t, ans).ok, 'alle Lösungen: ' + ans + ' für ' + t.data.latex);
        if (roots.length === 2) {
          assert.ok(M[mode.id].check(t, '±' + Math.abs(roots[1])).ok, '±-Schreibweise: ' + t.data.latex);
          const one = M[mode.id].check(t, 'x = ' + roots[0]);
          assert.ok(!one.ok && one.errorCode === 'ONE_MISSING', 'ONE_MISSING: ' + one.errorCode);
        }
        assert.ok(!M[mode.id].check(t, 'x = 999').ok);
        assert.strictEqual(M[mode.id].check(t, 'x +').errorCode, 'SYNTAX');
      }
    }
  });
}
test('potenz_gerade: „+4“ ist nicht „±4“, „keine“ ist falsch, Tipps nennen die Lösung nicht', () => {
  let t;
  const rng = LA.rng.mulberry32(7);
  do t = M.potenz_gerade.generate(1, 'S', rng); while (!(t.data.roots.length === 2 && t.data.roots[0] === -t.data.roots[1]));
  const w = Math.abs(t.data.roots[0]), check = a => M.potenz_gerade.check(t, a);
  assert.ok(check('x = ±' + w).ok && check('x = -' + w + '; x = ' + w).ok);
  assert.strictEqual(check('x = +' + w).errorCode, 'ONE_MISSING');
  for (const a of ['keine', 'x = ' + w, 'x = ' + (w + 1) + '; x = 1']) {
    const c = check(a);
    assert.ok(!c.ok && codes.includes(c.errorCode) && c.tip && !new RegExp('\\b' + w + '\\b').test(c.tip), a + ': ' + c.tip);
  }
});
console.log(n + ' Tests bestanden');
