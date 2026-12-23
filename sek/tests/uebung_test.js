/* Gemeinsamer Aufgabentest für Apps mit dem Baustein uebung (s1–s11): Aufruf in <app>/tasks.test.js
     require('../../tests/uebung_test.js')(__dirname, { <modus>: (task, d) => … })
   Je Modus, Stufe und Lernweg werden viele Aufgaben erzeugt. Allgemein geprüft: Musterlösung wird angenommen, Ablenker sind falsch und
   haben einen Text, Platzhalter sind ersetzt, genug verschiedene Aufgaben. Die Prüffunktion je Modus rechnet die Lösung unabhängig nach. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

module.exports = function (ordner, pruefer, extra) {
  const quelle = fs.readFileSync(path.join(ordner, 'app.js'), 'utf8'), root = path.join(ordner, '..', '..'), lies = f => JSON.parse(fs.readFileSync(f, 'utf8'));
  const manifest = lies(path.join(ordner, 'manifest.json')), appTexte = lies(path.join(ordner, 'texts.json'));
  globalThis.LA_DATA = { manifest, texts: Object.assign({}, lies(path.join(root, 'core', 'texts.json')), appTexte), assets: { mascots: {}, icons: {} }, build: {} };
  for (const f of ['base', 'rng', 'speech', 'storage', 'profiles', 'log', 'engine', 'numpad', 'inputs', 'components/uebung']) require(path.join(root, 'core', f + '.js'));
  const LA = globalThis.LA, benutzt = new Set(), t0 = LA.t;
  LA.t = (k, v, i) => { benutzt.add(k); return t0(k, v, i); };
  require(path.join(ordner, 'app.js'));
  let n = 0;
  const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
  const MO = LA.app.modes, codes = Object.keys(manifest.errorCodes), gesehen = new Set();
  const leer = /[{}]|undefined|NaN|Infinity|\[object|^[a-z]+\.[\w.]+$/;

  test('Manifest: Modi, Kompetenzen und Prüfer passen zusammen', () => {
    const ids = manifest.modes.map(m => m.id);
    assert.deepStrictEqual(Object.keys(MO).sort(), [...ids].sort());
    assert.deepStrictEqual(Object.keys(pruefer).sort(), [...ids].sort(), 'jeder Modus braucht eine unabhängige Prüfung');
    assert.deepStrictEqual([...new Set(manifest.competences.flatMap(c => c.modes))].sort(), [...ids].sort());
    for (const m of manifest.modes) for (const l of m.levels) {
      const s = manifest.levels.find(x => x.id === l);
      assert.ok((s.klassen || manifest.klassen).some(k => (m.klassen || manifest.klassen).includes(k)), `${m.id}: Stufe ${l} ohne Klasse`);
    }
  });

  for (const m of manifest.modes) for (const level of m.levels) test(`${m.id} Stufe ${level}`, () => {
    const keys = new Set();
    for (const lp of ['F', 'S', 'Fuchs']) {
      const rng = LA.rng.mulberry32(level * 31 + lp.length * 7 + m.id.length);
      for (let i = 0; i < 700; i++) {
        const t = MO[m.id].generate(level, lp, rng), d = t.data, wo = `${m.id}/${level} ${t.key}: `;
        keys.add(t.key);
        assert.strictEqual(MO[m.id].check(t, t.solution).ok, true, wo + 'Musterlösung');
        const texte = [t.prompt, ...t.hints.map(x => x.text), MO[m.id].label(t), d.ok].concat([...(t.liste || []), d.text, d.term, ...d.weg, ...(d.tabelle || []).flat()].map(LA.Uebung.klartext));
        for (const s of texte) assert.ok(!leer.test(s), wo + s);
        assert.ok(!/NaN|undefined|Infinity/.test(d.bild), wo + 'Zeichnung');
        for (const b of [...(d.skizze || []), ...(d.ersatzbild || [])]) for (const z of [].concat(b)) assert.ok(!/NaN|undefined|Infinity|MITTE|LOES|\[object/.test(z), wo + 'Hilfebild: ' + z.slice(0, 300));
        // Hilfe 1 darf das Ergebnis nicht verraten (Achsenbeschriftungen ausgenommen, gegebene Zahlen dürfen vorkommen)
        if (t.typ === 'zahl' && d.skizze && typeof d.skizze[0] === 'string') {
          const zahl = LA.Uebung.zahl(t.solution), formen = [zahl, LA.Uebung.euro(t.solution)].concat(/Prozent/.test(t.prompt) ? zahl + ' %' : []).filter(f => f !== '0' && !MO[m.id].label(t).includes(f)), wieOft = b => [...b.replace(/<text class="ub-t ub-k"[^>]*>[^<]*/g, '').matchAll(/>([^<>]+)</g)].filter(m => formen.includes(m[1])).length;
          assert.ok(!wieOft(d.skizze[1] || '') || wieOft(d.skizze[0]) < wieOft(d.skizze[1]) || !wieOft(d.skizze[0]), wo + 'Hilfe 1 verrät das Ergebnis');
        }
        assert.ok(t.prompt && t.hints[0].text && t.hints[1].text, wo + 'Frage oder Hilfe fehlt');
        assert.ok(t.prompt.length <= 110, wo + 'Frage zu lang: ' + t.prompt);
        for (const f of d.falsch) {
          const r = MO[m.id].check(t, f.w);
          assert.strictEqual(r.ok, false, wo + 'Ablenker ist richtig: ' + JSON.stringify(f.w));
          if (f.c) { assert.ok(codes.includes(f.c), 'Fehlercode fehlt im Manifest: ' + f.c); assert.ok(appTexte['tip.' + f.c], 'Text fehlt: tip.' + f.c); gesehen.add(f.c); benutzt.add('tip.' + f.c); }
        }
        if (t.typ === 'zahl') {
          assert.ok(Number.isFinite(t.solution), wo + 'Zahl');
          assert.ok(String(Math.abs(t.solution)).length <= 9, wo + 'zu lange Zahl ' + t.solution);
          if (t.solution < 0) assert.strictEqual(t.answerType, 'vz', wo + 'negative Lösung ohne ±');
          if (!Number.isInteger(t.solution)) assert.ok(t.comma, wo + 'Lösung mit Komma ohne Kommataste');
        }
        if (t.typ === 'wahl') {
          assert.ok(t.liste.includes(t.solution) && t.liste.length >= 2, wo + 'Auswahl ' + t.liste);
          assert.strictEqual(new Set(t.liste).size, t.liste.length, wo + 'doppelte Auswahl ' + t.liste);
        }
        const erwartet = pruefer[m.id](t, d.d, level);
        if (erwartet !== undefined && erwartet !== true) assert.ok(typeof erwartet === 'number' ? typeof t.solution === 'number' && Math.abs(erwartet - t.solution) < 1e-6 : JSON.stringify(erwartet) === JSON.stringify(t.solution), wo + `erwartet ${JSON.stringify(erwartet)}, Lösung ${JSON.stringify(t.solution)}`);
      }
    }
    assert.ok(keys.size >= Math.min(12, m.vorrat || 12), `${m.id}/${level}: nur ${keys.size} verschiedene Aufgaben`);
  });

  test('Wiederholung: gleiche Aufgabenform, der gemachte Fehler kann wieder auffallen', () => {
    for (const m of manifest.modes) for (const level of m.levels) {
      const rng = LA.rng.mulberry32(level + 77); let n = 0, form = 0, fehler = 0;
      for (let i = 0; i < 60; i++) {
        const t = MO[m.id].generate(level, 'S', rng), f = t.data.falsch.find(x => x.c); t.level = level;
        if (f) MO[m.id].check(t, f.w);
        const v = MO[m.id].variant(t, rng, 'S'); n++; form += v.form === t.form; fehler += !f || v.data.falsch.some(x => x.c === f.c);
      }
      assert.ok(form / n >= 0.95 && fehler / n >= 0.95, `${m.id}/${level}: gleiche Form ${form}/${n}, gleicher Fehler ${fehler}/${n}`);
    }
  });

  test('Fehlercodes und Texte: alles wird benutzt', () => {
    const basis = ['NENNER_NULL', 'NICHT_GEKUERZT'];
    assert.deepStrictEqual(codes.filter(c => !gesehen.has(c) && !basis.includes(c)), [], 'Fehlercodes ohne Aufgabe');
    assert.deepStrictEqual(Object.keys(appTexte).filter(k => !benutzt.has(k) && !quelle.includes(`T('${k}'`)), [], 'unbenutzte Texte');
  });
  if (extra) extra(LA, test);
  console.log(`\n${n} Tests bestanden (${manifest.id.toUpperCase()} ${manifest.title}).`);
};
/** Rechenausdruck der App ausrechnen („−3 · (4 − 7,5)“, \f{3}{4}, a^{2}) */
module.exports.rechne = s => {
  const js = s.replace(/[\u202F\u00A0]/g, '').replace(/\\f\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/(\d+)\^\{2\}/g, '($1*$1)').replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/').replace(/(\d),(\d)/g, '$1.$2');
  if (!/^[-+*/().\d\s]+$/.test(js)) throw new Error('kein Rechenausdruck: ' + js);
  return Function('"use strict"; return (' + js + ')')();
};
