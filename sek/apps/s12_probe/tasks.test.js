/* node apps/s12_probe/tasks.test.js – Bogen, Zuordnung zu den eingebundenen Apps, Texte je App, Wiederholung. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..'), lies = f => JSON.parse(fs.readFileSync(f, 'utf8')), manifest = lies(path.join(__dirname, 'manifest.json')), texte = lies(path.join(__dirname, 'texts.json'));
globalThis.LA_DATA = { manifest, texts: Object.assign({}, lies(path.join(root, 'core', 'texts.json')), texte), assets: { mascots: {}, icons: {} }, build: {} };
for (const f of ['base', 'rng', 'speech', 'storage', 'profiles', 'log', 'engine', 'numpad', 'inputs', 'components/uebung']) require(path.join(root, 'core', f + '.js'));
const LA = globalThis.LA; LA.teile = {};
for (const t of manifest.teile) { require(path.join(root, 'apps', t, 'app.js')); LA.teile[t] = { app: LA.app, texts: lies(path.join(root, 'apps', t, 'texts.json')) }; }      // wie build.py
require('./data.js'); require('./app.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const MO = LA.app.modes, PLAN = globalThis.PROBE_PLAN, themen = manifest.competences.map(c => c.id), leer = /[{}]|undefined|NaN|^[a-z]+\.[\w.]+$/;

test('Bauplan: acht Plätze je Gruppe, Übungen und Stufen gibt es', () => {
  assert.deepStrictEqual(Object.keys(PLAN).map(Number), manifest.levels.map(l => l.id));
  const benutzt = new Set();
  for (const p of Object.values(PLAN)) {
    assert.strictEqual(p.plaetze.length, 8);
    for (const [thema, gewicht, formen] of p.plaetze.flat()) {
      assert.ok(themen.includes(thema) && texte['pp.thema.' + thema] && gewicht > 0, thema); benutzt.add(thema);
      for (const [app, modus, g] of formen) { const mode = lies(path.join(root, 'apps', app, 'manifest.json')).modes.find(m => m.id === modus); assert.ok(mode && mode.levels.includes(p.stufe) && g > 0, `${app}.${modus}/${p.stufe}`); }
    }
  }
  assert.deepStrictEqual([...benutzt].sort(), [...themen].sort());
});

for (const level of [1, 2, 3]) test(`Bogen Gruppe ${'CBA'[level - 1]}: acht gültige, verschiedene Aufgaben`, () => {
  const formen = new Set();
  for (let i = 0; i < 1500; i++) {
    const b = LA.app.bogen(level, ['F', 'S', 'Fuchs'][i % 3], LA.rng.mulberry32(i));
    assert.strictEqual(b.length, 8); assert.strictEqual(new Set(b.map(t => t.quelle.app + t.quelle.modus)).size, 8);
    for (const t of b) {
      formen.add(t.quelle.app + '.' + t.quelle.modus); assert.strictEqual(t.meta.competence, t.quelle.thema);
      assert.ok(MO.training.check(t, t.solution).ok, t.key);
      for (const s of [t.prompt, ...t.hints.map(x => x.text), MO.training.label(t)]) assert.ok(!leer.test(s), t.key + ': ' + s);
      const f = t.data.falsch.find(x => x.c); if (f) { const r = MO.training.check(t, f.w); assert.strictEqual(r.tip, LA.teile[t.quelle.app].texts['tip.' + f.c], 'Rückmeldung aus der richtigen App'); }
    }
  }
  const soll = new Set(PLAN[level].plaetze.flat().flatMap(x => x[2].map(f => f[0] + '.' + f[1])));
  assert.deepStrictEqual([...formen].sort(), [...soll].sort(), 'jede Übungsform kommt vor');
});

test('Training: Runde stellt den ganzen Bogen, Wiederholung bleibt bei der Aufgabenform', () => {
  for (const level of [1, 2, 3]) for (let s = 0; s < 40; s++) {
    const r = new LA.engine.Round({ appId: 's12', modeId: 'training', mode: MO.training, level, lp: 'S', size: 8, rng: LA.rng.mulberry32(s) }), gestellt = [];
    for (let i = 0; i < 8; i++) { const t = r.next(); gestellt.push(t.quelle.thema); if (i === 3) { r.help(); r.help(); } else r.submit(t.solution); }
    assert.ok(new Set(gestellt).size >= 7, gestellt.join());
    const alt = r.entries[3], w = r.next(); assert.strictEqual(w.rep, 1); assert.strictEqual(w.quelle.thema, alt.c); assert.ok(alt.task.startsWith(w.quelle.app + '.' + w.quelle.modus + ':'));
    assert.ok(r.submit(w.solution).result === 'ok');
  }
  assert.strictEqual(LA.t('pp.abgeben'), 'Abgeben', 'eigene Texte sind wieder aktiv');
});

test('Texte werden benutzt', () => { const q = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'); assert.deepStrictEqual(Object.keys(texte).filter(k => !q.includes(`'${k}'`) && !/^pp\.(thema|art)\./.test(k)), []); });
console.log(`\n${n} Tests bestanden (S12 ${manifest.title}).`);
