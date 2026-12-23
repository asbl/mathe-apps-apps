/* Generator- und Prüffunktions-Tests für S16 Gleichungen: node apps/s16_gleichungen/tasks.test.js
   Lädt neben dem Kern auch das Modul algebra (Compute Engine, vendoriert). */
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
assert.ok(LA.app.explanations && LA.app.explanations.umformen, 'Erklärung umformen muss registriert sein');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const codes = Object.keys(manifest.errorCodes);

for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S', 'Fuchs']) {
  test(`${mode.id} Stufe ${level} ${lp}: Lösung stimmt (CE), Texte ohne Platzhalter, Fehlercodes im Manifest`, () => {
    const rng = LA.rng.mulberry32(level * 131 + lp.length + mode.id.length);
    for (let i = 0; i < 120; i++) {
      const t = M[mode.id].generate(level, lp, rng);
      assert.ok(t.prompt && !/\{[^}]*\}|undefined|NaN/.test(t.prompt), 'Prompt: ' + t.prompt);
      for (const s of [t.prompt, ...t.hints.map(x => x.text)]) assert.ok(!/\{[^}]*\}|undefined|NaN/.test(s), s);
      if (mode.id === 'umformen' || mode.id === 'aequivalent') {
        const eq = mode.id === 'umformen' ? t.data.orig : t.data.orig;
        const equiv = t.choices.filter(c => LA.algebra.equivalent(c.value, eq));
        assert.strictEqual(equiv.length, 1, 'genau eine äquivalente Option: ' + eq + ' -> ' + t.choices.map(c => c.value).join(' | '));
        assert.strictEqual(equiv[0].value, t.solution);
        assert.ok(M[mode.id].check(t, t.solution).ok);
        assert.ok(!M[mode.id].check(t, t.choices.find(c => c.value !== t.solution).value).ok);
      } else if (mode.id === 'schrittfolge') {
        const chain = t.data.chain;
        for (let s = 0; s < chain.length - 1; s++) {
          assert.ok(LA.algebra.equivalent(chain[s], chain[s + 1]), `Kette äquivalent: ${chain[s]} -> ${chain[s + 1]}`);
        }
        const sol = LA.algebra.solve(chain[0], 'x');
        assert.ok(sol.ok && sol.solutions.length === 1 && Math.abs(sol.solutions[0].num - t.data.x) < 1e-9,
          'Kette löst auf x=' + t.data.x + ': ' + chain[0] + ' -> ' + JSON.stringify(sol));
        assert.ok(M[mode.id].check(t, 'x = ' + t.data.x).ok);
        assert.ok(!M[mode.id].check(t, 'x = ' + (t.data.x + 1)).ok);
      } else if (mode.id === 'linear') {
        assert.ok(M[mode.id].check(t, 'x = ' + t.solution).ok, 'x=… akzeptiert: ' + t.data.latex);
        assert.ok(M[mode.id].check(t, String(t.solution)).ok, 'nackte Zahl akzeptiert: ' + t.data.latex);
        const bad = M[mode.id].check(t, 'x = ' + (t.solution + 1));
        assert.ok(!bad.ok && codes.includes(bad.errorCode), 'Fehlercode im Manifest: ' + bad.errorCode);
        assert.strictEqual(M[mode.id].check(t, 'x +').errorCode, 'SYNTAX');
        const sol = LA.algebra.solve(t.data.latex, 'x');
        assert.ok(sol.ok && sol.solutions.length === 1 && Math.abs(sol.solutions[0].num - t.solution) < 1e-9, 'CE löst: ' + t.data.latex);
      } else {
        const ans = t.solution.map(x => 'x = ' + x).join(' und ');
        assert.ok(M[mode.id].check(t, ans).ok, 'beide Lösungen: ' + t.data.latex + ' -> ' + ans);
        if (t.solution.length === 2) {
          const one = M[mode.id].check(t, 'x = ' + t.solution[0]);
          assert.ok(!one.ok && one.errorCode === 'ONE_MISSING');
        }
        const sol = LA.algebra.solve(t.data.latex, 'x');
        assert.strictEqual(sol.solutions.length, t.data.roots.length, t.data.latex);
      }
    }
  });
}

test('algebra-Modul: Äquivalenz, Vereinfachung, Potenzgleichungen', () => {
  assert.ok(LA.algebra.equivalent('2(x+3)', '2x+6'));
  assert.ok(!LA.algebra.equivalent('2(x+3)', '2x+5'));
  assert.ok(LA.algebra.equivalent('3x=9', '3x+5=14'));
  assert.strictEqual(LA.algebra.simplify('2(x+3)+x'), '3x+6');
  assert.strictEqual(LA.algebra.diagnose('3x+'), 'syntax');
  assert.strictEqual(LA.algebra.diagnose('   '), 'empty');
  assert.deepStrictEqual(LA.algebra.solve('x^3=-27', 'x').solutions.map(s => s.num), [-3]);
  assert.deepStrictEqual(LA.algebra.solve('x^2=16', 'x').solutions.map(s => s.num), [-4, 4]);
  assert.deepStrictEqual(LA.algebra.solve('x^2=-4', 'x').solutions, []);
  assert.deepStrictEqual(LA.algebra.solve('x^4-5x^2+4=0', 'x').solutions.map(s => s.num), [-2, -1, 1, 2]);
});
test('quadratisch: „+4“ ist nicht „±4“, „keine“ ist falsch, Tipps nennen die Lösung nicht', () => {
  let t;
  const rng = LA.rng.mulberry32(7);
  do t = M.quadratisch.generate(1, 'S', rng); while (!(t.data.roots.length === 2 && t.data.roots[0] === -t.data.roots[1]));
  const w = Math.abs(t.data.roots[0]), check = a => M.quadratisch.check(t, a);
  assert.ok(check('x = ±' + w).ok && check('x = -' + w + '; x = ' + w).ok);
  assert.strictEqual(check('x = +' + w).errorCode, 'ONE_MISSING');
  for (const a of ['keine', 'x = ' + w, 'x = ' + (w + 1) + '; x = 1']) {
    const c = check(a);
    assert.ok(!c.ok && codes.includes(c.errorCode) && c.tip && !new RegExp('\\b' + w + '\\b').test(c.tip), a + ': ' + c.tip);
  }
});
console.log(n + ' Tests bestanden');
