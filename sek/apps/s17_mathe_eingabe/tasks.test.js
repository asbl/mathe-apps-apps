/* Generator- und Prüffunktions-Tests für S17 Mathe-Eingabe: node apps/s17_mathe_eingabe/tasks.test.js
   Lädt neben dem Kern auch das Modul mathfield (unter Node ohne MathLive, nur der Formelvergleich). */
'use strict';
const assert = require('assert');
const path = require('path');
let root = path.join(__dirname, '..', '..');
if (!require('fs').existsSync(path.join(root, 'core', 'texts.json'))) {
  root = process.env.LA_ENGINE || path.join(__dirname, '..', '..', '..', 'mathe-apps-sek-engine');
}
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js', 'inputs.js'].forEach(f => require(path.join(root, 'core', f)));
for (const m of ['mathtasten', 'mathfield']) require(path.join(root, 'core', 'components', m + '.js'));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes;
assert.ok(LA.mathfield, 'Modul mathfield muss geladen sein');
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

test('abschreiben: gleiche Formel in anderer Eingabeform, andere Formel abgelehnt', () => {
  const t = latex => ({ data: { variants: [LA.mathfield.canon(latex)], display: latex } }), ok = (soll, ist) => M.abschreiben.check(t(soll), ist).ok;
  assert.ok(ok('x^2-4', 'x^{2}-4') && ok('\\frac{3}{4}x=6', '\\frac34x=6') && ok('2(x+3)', '2\\left(x+3\\right)') && ok('2x+3', '2\\cdot x+3') && ok('2\\cdot5', '2*5'));
  assert.ok(!ok('2x+3', '3+2x') && !ok('x^2-4', 'x2-4') && !ok('x^2+4', 'x^2-4') && !ok('2\\cdot5', '25'));
});

test('loesen: Tipps nennen die Lösung nicht und haben keine offenen Platzhalter', () => {
  const t = M.loesen.generate(1, 'S', LA.rng.mulberry32(5));
  for (const ans of ['x=' + (t.solution + 1), 'x=-' + t.solution]) {
    const c = M.loesen.check(t, ans);
    assert.ok(!c.ok && c.tip && !/\{/.test(c.tip) && !new RegExp('\\b' + t.solution + '\\b').test(c.tip), c.tip);
  }
  assert.ok(M.loesen.check(t, 'x=\\frac{' + 2 * t.solution + '}{2}').ok);
});
console.log(n + ' Tests bestanden');
