/* Generator- und Prüffunktions-Tests für S15 Trigonometrie: node apps/s15_trigonometrie/tasks.test.js */
'use strict';
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const codes = Object.keys(manifest.errorCodes);
const solve = (mode, t) => (M[mode].solve ? M[mode].solve(t) : t.solution);
const r1 = x => Math.round(x * 10) / 10;

for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S', 'Fuchs']) {
  test(`${mode.id} Stufe ${level} ${lp}: Musterlösung stimmt, Texte ohne Platzhalter`, () => {
    const rng = LA.rng.mulberry32(level * 31 + lp.length + mode.id.length);
    for (let i = 0; i < 2000; i++) {
      const t = M[mode.id].generate(level, lp, rng);
      assert.ok(M[mode.id].check(t, solve(mode.id, t)).ok, 'Musterlösung: ' + t.prompt);
      for (const s of [t.prompt, ...t.hints.map(x => x.text)]) assert.ok(!/[{}]|undefined|NaN/.test(s), s);
      if (mode.id === 'seite') {
        const d = t.data, s = LA.app.seiten(d.winkel, d.gegeben, d.wertG);
        assert.ok(Math.abs(s[d.ziel] - d.exakt) < 1e-9, 'Seite konsistent');
        assert.strictEqual(d.ergebnis, r1(d.exakt));
      }
      if (mode.id === 'winkel') {
        assert.ok(Math.abs(t.data.degs - Math.atan2(t.data.a, t.data.b) * 180 / Math.PI) < 1e-9);
        assert.strictEqual(t.solution, Math.round(t.data.degs));
      }
      if (mode.id === 'wert') assert.ok(Object.values(LA.app.WERTE).includes(t.solution));
      if (mode.id === 'verhaeltnis') {
        const p = t.data.paar;
        const erwartet = p[0] === 'a' && p[1] === 'c' ? 'sin' : p[0] === 'b' && p[1] === 'c' ? 'cos' : 'tan';
        assert.strictEqual(t.solution, erwartet);
      }
    }
  });
}

test('Fehlertypen: typische Fehler werden erkannt', () => {
  const rng = LA.rng.mulberry32(7);
  // seite: falsche Winkelfunktion, tan umgekehrt, Hypotenuse statt Kathete, falsch gerundet
  const B = Math.PI / 180, codesSeite = new Set();
  let t, d;
  for (let i = 0; i < 3000; i++) {
    t = M.seite.generate(2, 'S', rng); d = t.data;
    assert.strictEqual(t.comma, true, 'Komma-Taste nötig');
    const mal = d.ziel === { sin: 'a', cos: 'b', tan: 'a' }[d.braucht], w = d.winkel * B, mit = f => r1(mal ? d.wertG * Math[f](w) : d.wertG / Math[f](w));
    const pruefe = (x, code) => { if (Math.abs(x - d.ergebnis) > 0.11) { assert.strictEqual(M.seite.check(t, x).errorCode, code, t.prompt + ' ' + x); codesSeite.add(code); } };
    if (d.braucht === 'sin') pruefe(mit('cos'), 'SIN_COS_VERWECHSELT');
    else if (d.braucht === 'cos') pruefe(mit('sin'), 'SIN_COS_VERWECHSELT');
    else { const um = r1(d.wertG * d.wertG / d.exakt); pruefe(um, 'GK_AK_VERWECHSELT'); if (Math.abs(um - mit('sin')) > 0.2) pruefe(mit('sin'), 'HYP_VERGESSEN'); }
  }
  assert.strictEqual(codesSeite.size, 3);
  // Bogenmaß
  t = M.winkel.generate(2, 'S', LA.rng.mulberry32(3));
  assert.strictEqual(M.winkel.check(t, Math.round(t.data.degs * B)).errorCode, 'GRAD_VERGESSEN');
  // winkel: Gegenwinkel statt α
  t = M.winkel.generate(2, 'S', LA.rng.mulberry32(3)); d = t.data;
  const gegen = Math.round(90 - d.degs);
  if (gegen !== d.ergebnis) assert.strictEqual(M.winkel.check(t, String(gegen)).errorCode, 'WINKEL_VERWECHSELT');
  // wert: anderer Funktionswert
  t = M.wert.generate(1, 'S', LA.rng.mulberry32(4));
  const falsch = t.choices.map(c => c.value).find(v => v !== t.solution);
  assert.strictEqual(M.wert.check(t, falsch).errorCode, 'WERT_VERWECHSELT');
});

test('alle verwendeten Fehlercodes stehen im Manifest', () => {
  const rng = LA.rng.mulberry32(11), used = new Set();
  for (let i = 0; i < 3000; i++) {
    for (const m of ['seite', 'winkel', 'wert', 'verhaeltnis']) {
      const t = M[m].generate(2, 'S', rng);
      const wrong = m === 'verhaeltnis' || m === 'wert' ? t.choices.map(c => c.value).find(v => v !== t.solution) : t.solution + 3;
      const r = M[m].check(t, wrong);
      if (r.errorCode) used.add(r.errorCode);
    }
  }
  for (const c of used) assert.ok(codes.includes(c), c);
});

test('Texte: Winkelfunktion ohne α vor der Gradzahl, richtige Antwort nicht immer am Rand', () => {
  const rng = LA.rng.mulberry32(5), stellen = new Set();
  for (let i = 0; i < 500; i++) {
    for (const m of ['wert', 'seite']) { const t = M[m].generate(1, 'S', rng); for (const s of [t.prompt, M[m].praise(t), ...t.hints.map(x => x.text)]) assert.ok(!/α \d/.test(s), s); }
    const t = M.wert.generate(1, 'S', rng); stellen.add(t.choices.findIndex(c => c.value === t.solution));
  }
  assert.strictEqual(stellen.size, 4);
});

test('seiten(): alle drei Seiten konsistent', () => {
  const s = LA.app.seiten(30, 'c', 10);
  assert.ok(Math.abs(s.a - 5) < 1e-9 && Math.abs(s.b - 5 * Math.sqrt(3)) < 1e-9 && s.c === 10);
  const s2 = LA.app.seiten(45, 'a', 4);
  assert.ok(Math.abs(s2.c - 4 * Math.SQRT2) < 1e-9 && Math.abs(s2.b - 4) < 1e-9);
});
console.log(`\n${n} Tests bestanden (S15 Trigonometrie).`);
