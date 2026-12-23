/* node apps/s23_pruefung_teil_a/tasks.test.js – Aufbau des Bogens, Bewertung, Texte je App, Wiederherstellung aus der Startzahl.
   Die Aufgaben selbst prüfen die Tests von S19, S21, S22, S24, S25, S26, S27, S28 und S29. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
let root = path.join(__dirname, '..', '..');
if (!fs.existsSync(path.join(root, 'core', 'texts.json'))) root = process.env.LA_ENGINE || path.join(__dirname, '..', '..', '..', '..', 'engines', 'sek');
const lies = f => JSON.parse(fs.readFileSync(f, 'utf8')), manifest = require('./manifest.json'), apps = path.join(__dirname, '..');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, lies(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
for (const f of ['base', 'rng', 'speech', 'storage', 'profiles', 'log', 'engine', 'inputs']) require(path.join(root, 'core', f + '.js'));
for (const c of manifest.components) require(path.join(root, 'core', 'components', c + '.js'));
const LA = globalThis.LA; LA.teile = {};
for (const t of manifest.teile) {      // wie build.py
  if (fs.existsSync(path.join(apps, t, 'data.js'))) require(path.join(apps, t, 'data.js'));
  require(path.join(apps, t, 'app.js')); LA.teile[t] = { app: LA.app, texts: lies(path.join(apps, t, 'texts.json')) };
}
require('./app.js');
const { bogen, KURSE } = LA.app, { modusVon, mitTexten, anzeige, kennung } = LA.app._test;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const leer = /[{}]|undefined|NaN|^[a-z]+\.[\w.]+$/;

const SOLL = {      // Aufbau laut „Beschreibung der Struktur“ der Abituraufgabenpools, Prüfungsteil A
  1: { aufgaben: 9, pflicht: { analysis: 1, geometrie: 1, stochastik: 1 }, be: 25, minuten: 100 },
  2: { aufgaben: 10, pflicht: { analysis: 2, geometrie: 1, stochastik: 1 }, be: 30, minuten: 110 }
};
for (const kurs of [1, 2]) test(`Kurs ${kurs}: Aufbau, je 5 BE, Musterlösungen, Texte`, () => {
  const soll = SOLL[kurs], K = KURSE[kurs], kennungen = new Set();
  assert.strictEqual(K.minuten, soll.minuten);
  assert.strictEqual((Object.values(soll.pflicht).reduce((a, b) => a + b) + K.bloecke.reduce((z, b) => z + b.wahl, 0)) * 5, soll.be);
  for (let seed = 0; seed < 150; seed++) {
    const b = bogen(kurs, seed); kennungen.add(kennung(b));
    assert.deepStrictEqual(b.map(a => a.nr), Array.from({ length: soll.aufgaben }, (_, i) => i + 1));
    const pflicht = {}; for (const a of b) if (!a.block) pflicht[a.gebiet] = (pflicht[a.gebiet] || 0) + 1;
    assert.deepStrictEqual(pflicht, soll.pflicht);
    const arten = b.map(a => a.gebiet + K.bloecke[a.block].niveau + a.teile[0].app + a.teile.map(t => t.modus + (a.gebiet === 'analysis' && t.stufe === 4 ? 'e' : '')).join('+'));
    assert.strictEqual(new Set(arten).size, arten.length, 'keine Aufgabenart doppelt: ' + arten);
    for (const a of b) {
      assert.strictEqual(a.teile.length, 2); assert.strictEqual(a.teile[0].be + a.teile[1].be, 5);
      for (const t of a.teile) mitTexten(t.app, () => {
        const m = modusVon(t);
        assert.ok(m.check(t.task, t.task.solution).ok, t.task.key);
        for (const x of [t.task.prompt, ...t.task.hints.map(h => h.text), m.label(t.task)]) assert.ok(!leer.test(x), t.task.key + ': ' + x);
        const w = anzeige(t, t.task.solution); assert.ok(w.formel ? /=|Q\(|\^/.test(w.formel) : !/undefined|NaN|object/.test(w), JSON.stringify(w));
      });
    }
  }
  assert.ok(kennungen.size > 145, 'verschiedene Bögen');
  for (const g of ['analysis', 'geometrie', 'stochastik']) for (let s = 0; s < 40; s++) {
    const apps = bogen(kurs, s).filter(a => a.gebiet === g).map(a => a.teile[0].app);
    for (let i = 1; i < apps.length; i++) assert.notStrictEqual(apps[i], apps[i - 1], g + ': Themen wechseln sich ab');
  }
});
test('gleiche Startzahl, gleicher Bogen (Fortsetzen nach dem Neuladen)', () => {
  for (const kurs of [1, 2]) { assert.strictEqual(JSON.stringify(bogen(kurs, 77)), JSON.stringify(bogen(kurs, 77))); assert.notStrictEqual(kennung(bogen(kurs, 77)), kennung(bogen(kurs, 78))); }
});
test('Rückmeldungen kommen aus der richtigen App, danach gelten wieder die eigenen Texte', () => {
  const t = Array.from({ length: 20 }, (_, s) => bogen(1, s)).flat().flatMap(a => a.teile).find(x => x.modus === 'ausfuellen' || x.modus === 'rechnen');
  const c = mitTexten(t.app, () => modusVon(t).check(t.task, t.modus === 'ausfuellen' ? ['9', '9', '9', '9', '9', '9'] : '9'));
  assert.strictEqual(c.tip, LA.teile[t.app].texts['tip.PROZENT']);
  assert.strictEqual(LA.t('pa.abgeben'), 'Abgeben');
});
test('Antworten lesbar', () => {
  const z = (modus, a) => anzeige({ modus }, a);
  assert.strictEqual(z('tangente', { m: '9', b: '-52' }).formel, 'y=9\\cdot x-52'); assert.strictEqual(z('steigung', 'm = -9'), 'm = −9'); assert.strictEqual(z('steigung', -9), 'm = −9'); assert.strictEqual(z('flaeche', 12.5), 'A = 12,5');
  const s24 = (modus, art, a) => anzeige({ app: 's24_binomialverteilung', modus, task: { data: { art } } }, a);
  assert.strictEqual(s24('kterm', 'genau', ['10', '3', '0,4', '3', '0,6', '7']).formel, '\\binom{10}{3}\\cdot 0{,}4^{3}\\cdot 0{,}6^{7}'); assert.strictEqual(s24('kenn', 'pn', ['0,2', '25']), 'p = 0,2 und n = 25'); assert.strictEqual(s24('ablesen', 'intervall', ['0,34']), 'P ≈ 0,34');
  assert.strictEqual(anzeige({ app: 's25_integrale', modus: 'stamm' }, 'F(x)=x^2+c').formel, 'F(x)=x^2+c'); assert.strictEqual(anzeige({ app: 's25_integrale', modus: 'deuten' }, '-5/2'), '-5/2');
  const s26 = (art, a, modus) => anzeige({ app: 's26_ebenen', modus, task: { data: { art } } }, a);
  assert.strictEqual(s26('drei', ['−1', '0', '3/2', '4']), '−x + (3/2)z = 4'); assert.strictEqual(s26('normal', ['0', '1', '−2', '0']), 'y − 2z = 0'); assert.strictEqual(s26('koord', ['5']), 'a = 5'); assert.strictEqual(s26('spiegel', ['1', '2', '3']), 'P′(1 | 2 | 3)');
  const s29 = (art, a) => anzeige({ app: 's29_lage', modus: 'x', task: { data: { art } } }, a);
  assert.strictEqual(s29('koord', ['5']), 'a = 5'); assert.strictEqual(s29('spunkt', ['1', '2', '3']), 'S(1 | 2 | 3)'); assert.strictEqual(s29('sgerade', ['1', '2', '3', '0', '1', '−1']), 'x = (1; 2; 3) + t · (0; 1; −1)'); assert.strictEqual(s29('eg', ['1', '0', '−2', '4']), 'x − 2z = 4');
  assert.strictEqual(z('punkt', ['1', '−2', '0']), 'Q(1 | −2 | 0)'); assert.strictEqual(z('rechnen', undefined), 'keine Antwort');
});
console.log(n + ' Tests bestanden (S23 Probeprüfung Teil A).');
