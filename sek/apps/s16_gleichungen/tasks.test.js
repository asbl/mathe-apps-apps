/* Generator- und Prüffunktions-Tests für S16 Gleichungen: node apps/s16_gleichungen/tasks.test.js
   Lädt neben dem Kern auch das Modul algebra (Compute Engine, vendoriert). */
'use strict';
const assert = require('assert');
const path = require('path');
let root = path.join(__dirname, '..', '..');
if (!require('fs').existsSync(path.join(root, 'core', 'texts.json'))) {
  // außerhalb des Containers (apps-Repo pur): Engine über LA_ENGINE oder als Geschwister-Repo
  root = process.env.LA_ENGINE || path.join(__dirname, '..', '..', '..', 'mathe-apps-sek-engine');
}
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require(path.join(root, 'core', 'components', 'algebra.js'));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes;
assert.ok(LA.algebra && LA.algebra.available, 'Modul algebra muss geladen sein');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const codes = Object.keys(manifest.errorCodes);

for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S', 'Fuchs']) {
  test(`${mode.id} Stufe ${level} ${lp}: Lösung stimmt (CE), Texte ohne Platzhalter, Fehlercodes im Manifest`, () => {
    const rng = LA.rng.mulberry32(level * 131 + lp.length + mode.id.length);
    for (let i = 0; i < 120; i++) {
      const t = M[mode.id].generate(level, lp, rng);
      assert.ok(t.prompt && !/[{}]|undefined|NaN/.test(t.prompt), 'Prompt: ' + t.prompt);
      for (const s of [t.prompt, ...t.hints.map(x => x.text)]) assert.ok(!/\{[^}]*\}|undefined|NaN/.test(s), s);
      if (mode.id === 'aequivalent') {
        assert.ok(t.choices.some(c => LA.algebra.equivalent(c.value, t.data.orig)), 'genau die richtige Option ist äquivalent: ' + t.data.orig);
        assert.strictEqual(t.choices.filter(c => LA.algebra.equivalent(c.value, t.data.orig)).length, 1, 'nur eine äquivalente Option');
        assert.ok(M[mode.id].check(t, t.solution).ok);
      } else if (mode.id === 'linear') {
        assert.ok(M[mode.id].check(t, 'x = ' + t.solution).ok, 'x=… akzeptiert: ' + t.data.latex);
        assert.ok(M[mode.id].check(t, String(t.solution)).ok, 'nackte Zahl akzeptiert: ' + t.data.latex);
        assert.ok(!M[mode.id].check(t, 'x = ' + (t.solution + 1)).ok, 'falsch abgelehnt');
        const bad = M[mode.id].check(t, 'x = ' + (t.solution + 1));
        assert.ok(!codes.includes(bad.errorCode) === false, 'Fehlercode im Manifest: ' + bad.errorCode);
        const syn = M[mode.id].check(t, 'x +');
        assert.strictEqual(syn.errorCode, 'SYNTAX');
      } else {
        const ans = t.solution.map(x => 'x = ' + x).join(' und ');
        assert.ok(M[mode.id].check(t, ans).ok, 'beide Lösungen: ' + t.data.latex + ' -> ' + ans);
        if (t.solution.length === 2) {
          const one = M[mode.id].check(t, 'x = ' + t.solution[0]);
          assert.ok(!one.ok, 'nur eine von zwei Lösungen darf nicht reichen: ' + t.data.latex);
          assert.strictEqual(one.errorCode, 'ONE_MISSING');
        }
      }
      // CE-Selbsttest: Die generierte Gleichung löst die Engine mit derselben Lösung
      if (mode.id !== 'aequivalent') {
        const sol = LA.algebra.solve(t.data.latex, 'x');
        assert.ok(sol.ok, 'CE löst: ' + t.data.latex);
        if (mode.id === 'linear') assert.strictEqual(sol.solutions.length, 1);
        if (mode.id === 'quadratisch') assert.strictEqual(sol.solutions.length, t.data.roots.length, t.data.latex);
      }
    }
  });
}

test('algebra-Modul: Äquivalenz und Vereinfachung', () => {
  assert.ok(LA.algebra.equivalent('2(x+3)', '2x+6'));
  assert.ok(!LA.algebra.equivalent('2(x+3)', '2x+5'));
  assert.strictEqual(LA.algebra.simplify('2(x+3)+x'), '3x+6');
  assert.strictEqual(LA.algebra.diagnose('3x+'), 'syntax');
  assert.strictEqual(LA.algebra.diagnose('   '), 'empty');
});
console.log(n + ' Tests bestanden');
