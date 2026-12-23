/* Regelkern-, Generator- und Prüftests für S19 Gleichungen umformen: node apps/s19_gleichungen_umformen/tasks.test.js */
'use strict';
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes, K = LA.app.kern;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const codes = Object.keys(manifest.errorCodes);
const wert = (ts, x) => ts.reduce((s, t) => s + t.k * (t.x ? x : 1), 0);
/** Genau x löst die Gleichung (linear: x passt, x + 1 nicht). */
const loest = (eq, x) => wert(eq.l, x) === wert(eq.r, x) && wert(eq.l, x + 1) !== wert(eq.r, x + 1);
const sauber = s => assert.ok(typeof s === 'string' && s && !/[{}]|undefined|NaN|null|--|\+ −|− −/.test(s), 'Text: ' + s);
const alle = fn => { for (const m of manifest.modes) for (const level of m.levels) for (const lp of ['F', 'S', 'Fuchs']) { const rng = LA.rng.mulberry32(level * 13 + lp.length); for (let i = 0; i < 1000; i++) fn(M[m.id].generate(level, lp, rng), m.id, level, lp, rng); } };
/** alle erlaubten Schritte einer Gleichung */
const schritte = eq => {
  const out = [];
  for (const s of ['l', 'r']) for (const a of eq[s]) { out.push({ art: 'wechsel', a }); for (const b of eq[s]) if (a !== b && a.x === b.x) out.push({ art: 'fassen', a, b }); }
  const d = K.teilbar(eq); if (d) out.push({ art: 'teilen', a: d.t });
  return out;
};

test('Aufgaben: Lösung stimmt, Texte vollständig, Musterweg endet bei x', () => alle((t, id, level) => {
  const { eq, x } = t.data;
  assert.ok(loest(eq, x), t.data.start);
  assert.notStrictEqual(x, 0);
  assert.ok(M[id].check(t, t.solution).ok);
  assert.strictEqual(M[id].check(t, { x: x + 1 }).ok, false);
  [t.prompt, t.data.start, t.data.probe, M[id].praise(t), M[id].brief(t.solution), ...t.hints.map(z => z.text)].forEach(sauber);
  assert.ok(t.hints[1].text.endsWith('x = ' + (x < 0 ? '−' : '') + Math.abs(x) + '.'), t.hints[1].text);
  const [pl, pr] = t.data.probe.split(' = ').map(s => { s = s.replace(/−/g, '-').replace(/·/g, '*'); assert.ok(/^[-\d+*() ]+$/.test(s), s); return Function('return ' + s)(); });
  assert.strictEqual(pl, pr, t.data.probe); assert.strictEqual(pl, wert(eq.l, x));
  const w = K.weg(eq); assert.ok(w.length >= 3 && w.length <= 8, 'Länge ' + w.length); w.forEach(z => sauber(z.text));
  const ende = w[w.length - 1].text; assert.ok(ende.startsWith('x = ') || ende.endsWith(' = x'), ende);
  assert.strictEqual(eq.l.concat(eq.r).filter(z => z.x).length, level === 3 ? 2 : 1);
}));

test('Jeder erlaubte Schritt (auch unnötige) erhält die Lösung; von überall führt der Weg zum Ziel', () => alle((t, id, level, lp, rng) => {
  let eq = t.data.eq;
  for (let i = 0; i < 12 && !K.fertig(eq); i++) {
    const vorher = JSON.stringify(eq), z = rng.pick(schritte(eq)), neu = K.anwenden(eq, z);
    assert.ok(neu, 'Schritt ' + z.art + ' in ' + K.text(eq));
    assert.strictEqual(JSON.stringify(eq), vorher, 'Schritt verändert die alte Gleichung nicht');
    assert.ok(loest(neu, t.data.x), K.text(eq) + ' → ' + K.text(neu));
    eq = neu;
    assert.strictEqual(K.weg(eq).length < 15, true);
  }
  for (let z = K.naechster(eq); z; z = K.naechster(eq)) eq = K.anwenden(eq, z);
  assert.deepStrictEqual(K.fertig(eq), { x: t.data.x });
}));

test('Entscheidungen: genau eine richtige Antwort, falsche sind wirklich falsch, Fehlercodes und Tipps vorhanden', () => {
  const gesehen = new Set();
  alle((t, id, level, lp, rng) => {
    let eq = t.data.eq;
    for (let i = 0; i < 8 && !K.fertig(eq); i++) {
      const z = i % 2 ? K.naechster(eq) : rng.pick(schritte(eq)), e = K.entscheidung(eq, z), gut = e.optionen.filter(o => !o.code);
      sauber(e.frage); assert.strictEqual(gut.length, 1); assert.ok(e.optionen.length >= 2, e.frage);
      assert.strictEqual(new Set(e.optionen.map(o => o.label)).size, e.optionen.length, 'Antworten verschieden: ' + e.frage);
      if (z.art === 'teilen') { assert.strictEqual(gut[0].wert, t.data.x); e.optionen.forEach(o => assert.ok(!o.code || o.wert !== t.data.x)); }
      if (z.art === 'fassen') assert.strictEqual(gut[0].wert, z.a.k + z.b.k);
      for (const o of e.optionen) {
        sauber(o.label);
        if (!o.code) continue;
        gesehen.add(o.code); assert.ok(codes.includes(o.code), o.code);
        const r = M.ueben.check(t, { code: o.code, v: e.v }); assert.strictEqual(r.errorCode, o.code); sauber(r.tip);
      }
      eq = K.anwenden(eq, z);
    }
  });
  assert.deepStrictEqual([...gesehen].sort(), codes.slice().sort());
});

test('Einzelfälle: Schreibweise, Aufheben, ungleichartige Terme, −x', () => {
  const Z = (id, k) => ({ id, k, x: false }), X = (id, k) => ({ id, k, x: true });
  const T = e => K.text(e).replace(/\u00a0/g, ' ');
  const eq = { l: [X(1, 3), Z(2, 5)], r: [Z(4, 14)] };
  assert.strictEqual(T(K.wechsel(eq, 2)), '3x = 14 − 5');
  assert.strictEqual(T(K.wechsel(eq, 4)), '3x + 5 − 14 = 0');
  assert.strictEqual(K.fassen(eq, 1, 2), null);
  assert.strictEqual(K.fassen(eq, 2, 4), null);
  assert.strictEqual(K.teilen(eq), null);
  assert.deepStrictEqual(K.weg(eq).map(z => z.op.replace(/\u00a0/g, ' ')), ['− 5', 'zusammenfassen', ': 3', '']);
  assert.strictEqual(K.text(K.fassen({ l: [X(1, 2), Z(2, 4), Z(3, -4)], r: [Z(4, 6)] }, 3, 2)), '2x = 6');
  assert.strictEqual(K.text(K.teilen({ l: [Z(4, 4)], r: [X(1, -1)] })), '−4 = x');
  assert.deepStrictEqual(K.fertig({ l: [X(1, 1)], r: [] }), { x: 0 });
});

test('Erklärungen: Manifest und App-Inhalt passen zusammen', () => {
  for (const e of manifest.erklaerungen) {
    const steps = LA.app.explanations[e.id].steps(), ids = steps.map(s => s.id);
    steps.forEach(s => sauber(s.text));
    for (const [c, s] of Object.entries(e.errorCodes)) { assert.ok(codes.includes(c), c); assert.ok(ids.includes(s), s); }
    steps.filter(s => s.ask).forEach(s => assert.strictEqual(s.ask.options.filter(o => o.ok).length, 1));
  }
});
console.log('  ' + n + ' Tests bestanden (S19 Gleichungen umformen).');
