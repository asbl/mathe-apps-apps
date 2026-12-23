/* Aufgaben- und Prüftests für S21 Baumdiagramm: node apps/s21_baumdiagramm/tasks.test.js
   Unabhängige Referenz: Stufe 3 wird durch Abzählen aller Ziehungen nachgerechnet, Stufe 1/2 durch Anteile an 10 000 Fällen
   aus den Zahlen des Aufgabentexts. */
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
const LA = globalThis.LA, M = LA.app.modes, { lies, bruch, text } = LA.app._test;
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
/** Häufigkeiten [A∩C, A∩C̄, Ā∩C, Ā∩C̄] nur aus dem Aufgabentext */
function zaehle(d) {
  const z = text(d).match(/\d+(,\d+)?/g).map(s => Number(s.replace(',', '.')));
  if (d.urne) {
    const kugeln = [...Array(z[0]).fill('r'), ...Array(z[1]).fill('b')], out = [0, 0, 0, 0];
    kugeln.forEach((x, i) => kugeln.forEach((y, k) => { if (i !== k) out[(x === 'r' ? 0 : 2) + (y === 'r' ? 0 : 1)]++; }));
    return out;
  }
  const a = z[0] * 100, ac = d.schnitt ? z[1] * 100 : a * z[1] / 100, nc = (10000 - a) * z[2] / 100;
  return [ac, a - ac, nc, 10000 - a - nc];
}
for (const mode of manifest.modes) for (const level of mode.levels) for (const lp of ['F', 'S']) test(`${mode.id} Stufe ${level} ${lp}: Lösungen, Texte`, () => {
  const rng = LA.rng.mulberry32(level * 17 + mode.id.length), keys = new Set();
  for (let i = 0; i < 150; i++) {
    const t = M[mode.id].generate(level, lp, rng), d = t.data, H = zaehle(d), alle = H.reduce((a, b) => a + b);
    keys.add(t.key);
    for (const s of [t.prompt, ...t.hints.map(x => x.text), M[mode.id].label(t), M[mode.id].praise(t), text(d)]) assert.ok(s && !/[{}]|undefined|NaN|^(sach|frage|\w+\.h[12])/.test(s), s);
    const a = H[0] + H[1], soll = [a / alle, 1 - a / alle, H[0] / a, H[1] / a, H[2] / (alle - a), H[3] / (alle - a)];
    soll.forEach((w, k) => { nah(d.w[k], w, 'Zweig ' + k); nah(lies(d.s[k]), w, 'Zweig als Text ' + d.s[k]); });
    if (mode.id === 'bedingt') nah(lies(t.solution), H[0] / (H[0] + H[2]), 'Rückschluss');
    if (mode.id === 'aufgabe') { nah(lies(t.solution[1]), (H[0] + H[2]) / alle, 'gesamt'); nah(lies(t.solution[2]), H[0] / (H[0] + H[2]), 'Rückschluss'); }
    if (mode.id === 'rechnen') nah(lies(t.solution), d.z.pfade.reduce((s, k) => s + H[k], 0) / alle, t.prompt);
    if (mode.id === 'term') {
      assert.strictEqual(new Set(t.choices.map(c => c.value)).size, lp === 'F' ? 3 : 4, 'verschiedene Antworten');
      // Term ausrechnen und mit der Summe der markierten Pfade vergleichen
      nah(Function('return ' + d.v.term.replace(/−/g, '-').replace(/·/g, '*').replace(/(\d),(\d)/g, '$1.$2').replace(/(\d+)\/(\d+)/g, '($1/$2)'))(), d.pfade.reduce((s, k) => s + H[k], 0) / alle, d.v.term);
      for (const c of t.choices) if (c.value !== t.solution) falsch('term', t, c.value);
    }
    const loes = mode.id === 'aufgabe' ? t.solution.map((wert, k) => ({ n: k, wert })) : [t.solution];
    for (const l of loes) assert.ok(M[mode.id].check(t, l).ok, mode.id + ' Musterlösung ' + JSON.stringify(l));
  }
  assert.ok(keys.size >= 12, 'genug verschiedene Aufgaben: ' + keys.size);
});
test('Zahlen lesen', () => {
  assert.deepStrictEqual(['0,4', '2/5', '0,32/0,5', '−0,2'].map(lies), [0.4, 0.4, 0.64, -0.2]);
  assert.ok(['', '0,', '1/', '/2', '1/0', '1/2/3'].every(s => isNaN(lies(s))));
  assert.strictEqual(bruch(6, 20), '3/10');
});
const w = (a, c, d) => [a, 1 - a, c, 1 - c, d, 1 - d], dez = x => String(Math.round(x * 1e6) / 1e6).replace('.', ',');
test('typische Fehler im Baum', () => {
  const t = { key: 'cafe', data: { sach: 'cafe', w: w(0.4, 0.7, 0.2), s: w(0.4, 0.7, 0.2).map(dez) } }, f = (a, code) => falsch('ausfuellen', t, a.map(dez), code);
  assert.ok(M.ausfuellen.check(t, ['2/5', '0,6', '0,7', '3/10', '0,2', '0,8']).ok);
  f([40, 60, 70, 30, 20, 80], 'PROZENT'); f([0.4, 0.6, 0.28, 0.72, 0.2, 0.8], 'SCHNITT_ALS_ZWEIG'); f([0.4, 0.6, 0.2, 0.8, 0.7, 0.3], 'VERTAUSCHT'); f([0.4, 0.5, 0.7, 0.3, 0.2, 0.8], 'SUMME'); f([0.3, 0.7, 0.7, 0.3, 0.2, 0.8], 'WRONG');
  falsch('ausfuellen', t, ['', '1', '1', '1', '1', '1'], 'SYNTAX'); falsch('ausfuellen', t, ['−0,4', '0,6', '0,7', '0,3', '0,2', '0,8'], 'NEGATIV');
  const u = { key: 'urne', data: { sach: 'urne', urne: { r: 3, b: 2 }, w: w(3 / 5, 2 / 4, 3 / 4), s: ['3/5', '2/5', '1/2', '1/2', '3/4', '1/4'] } };
  assert.ok(M.ausfuellen.check(u, ['0,6', '0,4', '2/4', '2/4', '3/4', '1/4']).ok);
  falsch('ausfuellen', u, ['3/5', '2/5', '3/5', '2/5', '3/5', '2/5'], 'ZURUECKLEGEN');
});
test('typische Fehler beim Rechnen und beim Rückschluss', () => {
  const finde = (modus, pred, level) => { const rng = LA.rng.mulberry32(3); for (;;) { const t = M[modus].generate(level || 1, 'S', rng); if (pred(t.data)) return t; } };
  const p = finde('rechnen', d => d.z.pfade.length === 1 && d.z.pfade[0] === 0), W = p.data.w;
  falsch('rechnen', p, dez(W[0] + W[2]), 'ADDIERT'); falsch('rechnen', p, dez(W[2]), 'NUR_ZWEIG'); falsch('rechnen', p, dez(W[0] * W[2] + W[1] * W[4]), 'SUMMENREGEL_ZUVIEL'); falsch('rechnen', p, dez(1 - W[0] * W[2]), 'GEGENEREIGNIS');
  const s = finde('rechnen', d => d.z.pfade.length === 2 && d.z.pfade[0] === 0), V = s.data.w;
  falsch('rechnen', s, dez(V[0] * V[2]), 'EIN_PFAD'); falsch('rechnen', s, dez((V[2] + V[4]) / 2), 'ZWEIGE_ADDIERT');
  const b = finde('bedingt', d => d.w[0] === 0.4 && d.w[2] === 0.8 && d.w[4] === 0.3), B = b.data.w, g = B[0] * B[2] + B[1] * B[4];      // 0,32 : 0,5 = 16/25
  assert.ok(M.bedingt.check(b, '16/25').ok && M.bedingt.check(b, '0,32/0,5').ok && M.bedingt.check(b, '32/50').ok);
  falsch('bedingt', b, '0,8', 'UMGEKEHRT'); falsch('bedingt', b, '0,32', 'NUR_SCHNITT'); falsch('bedingt', b, dez(g), 'NUR_GESAMT'); falsch('bedingt', b, '9/25', 'ANDERER_PFAD'); falsch('bedingt', b, '0,4', 'VORHER');
  falsch('bedingt', b, '0,645', 'GERUNDET'); falsch('bedingt', b, '0,9', 'WRONG');
});
test('pruefung: je 5 BE, gleicher Sachverhalt, Musterlösungen stimmen', () => {
  const rng = LA.rng.mulberry32(8);
  for (const niveau of [1, 2]) for (const bau of LA.app.pruefung[niveau]) for (let i = 0; i < 80; i++) {
    const teile = bau(rng);
    assert.strictEqual(teile.reduce((s, x) => s + x.be, 0), 5);
    assert.strictEqual(new Set(teile.map(x => text(x.task.data))).size, 1);
    for (const x of teile) { assert.ok(M[x.modus].check(x.task, x.task.solution).ok, x.task.key); for (const s of [x.task.prompt, ...x.task.hints.map(z => z.text)]) assert.ok(!/[{}]|undefined|NaN/.test(s), s); }
  }
});
test('jeder Fehlercode des Manifests wird ausgelöst', () => assert.deepStrictEqual(Object.keys(manifest.errorCodes).filter(c => !gesehen.has(c)), []));
console.log(n + ' Tests bestanden (S21 Baumdiagramm).');
