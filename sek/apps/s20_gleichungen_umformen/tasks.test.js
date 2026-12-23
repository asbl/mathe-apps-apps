/* Regelkern-, Generator- und Prüftests für S20 Gleichungen umformen: node apps/s20_gleichungen_umformen/tasks.test.js */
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
const umformCodes = new Set(), codes = Object.keys(manifest.errorCodes), glatt = s => s.replace(/ /g, ' ');
/** Wert einer Seite, unabhängig vom Kern gerechnet; 720 ist durch alle Nenner der Generatoren teilbar */
const wert = (ts, x) => ts.reduce((s, t) => s + t.k * (t.in ? wert(t.in, x) : t.x ? x / (t.d || 1) : 1), 0);
const diff = (eq, x) => wert(eq.l, x) - wert(eq.r, x), nah = (a, b) => Math.abs(a - b) < 1e-6;
/** Hat eq genau die Lösungsmenge von e = { x } | { fall }? Lineare Funktion: zwei Stellen genügen. */
const passt = (eq, e) => (e.fall === 'alle' ? nah(diff(eq, 0), 0) && nah(diff(eq, 7), 0) : e.fall === 'keine' ? nah(diff(eq, 0), diff(eq, 7)) && !nah(diff(eq, 0), 0) : nah(diff(eq, e.x), 0) && !nah(diff(eq, e.x + 1), 0));
const sauber = s => assert.ok(typeof s === 'string' && s && !/[{}]|undefined|NaN|null|--|\+ −|− −|\+ −|s20\./.test(s), 'Text: ' + s);
const RUNDEN = manifest.modes.filter(m => ['entdecken', 'ueben'].includes(m.id));
const alle = (fn, je) => { for (const m of RUNDEN) for (const level of m.levels) for (const lp of ['F', 'S', 'Fuchs']) { const rng = LA.rng.mulberry32(level * 13 + lp.length); for (let i = 0; i < (je || 400); i++) fn(M[m.id].generate(level, lp, rng), m.id, level, lp, rng); } };
/** alle erlaubten Schritte einer Gleichung */
const schritte = eq => {
  const out = [];
  for (const s of ['l', 'r']) for (const a of eq[s]) { out.push({ art: 'wechsel', a }); if (a.in) out.push({ art: 'klammer', a }); for (const b of eq[s]) if (K.gleichartig(a, b)) out.push({ art: 'fassen', a, b }); }
  const q = K.skala(eq); if (q) out.push({ art: 'skala', a: q.t, op: q.op, n: q.n });
  return out;
};

test('Aufgaben: Lösung stimmt, Texte vollständig, Probe stimmt, Musterweg endet beim Ergebnis', () => alle((t, id, level) => {
  const { eq } = t.data, e = t.solution;
  assert.ok(passt(eq, e), t.data.start);
  if (level < 6) assert.ok(Number.isInteger(e.x) && e.x !== 0, t.data.start);
  assert.ok(M[id].check(t, e).ok);
  assert.strictEqual(M[id].check(t, e.fall ? { x: 0 } : { x: e.x + 1 }).ok, false);
  assert.strictEqual(M[id].check(t, { fall: e.fall === 'alle' ? 'keine' : 'alle' }).ok, false);
  [t.prompt, t.data.start, M[id].praise(t), M[id].brief(e), ...t.hints.map(z => z.text)].forEach(sauber);
  if (!e.fall) {
    const [pl, pr] = t.data.probe.split(' = ').map(s => { s = s.replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/'); assert.ok(/^[-\d+*/() ]+$/.test(s), s); return Function('return ' + s)(); });
    assert.ok(nah(pl, pr) && nah(pl, wert(eq.l, e.x)), t.data.start + ' Probe ' + t.data.probe);
  }
  const w = K.weg(eq); assert.ok(w.length >= 3 && w.length <= 10, 'Länge ' + w.length); w.forEach(z => sauber(z.text));
}));

test('Stufen: Klammern, Brüche und besondere Fälle kommen vor', () => {
  const faelle = {};
  alle((t, id, level) => {
    const ts = t.data.eq.l.concat(t.data.eq.r);
    if (level < 4) assert.ok(!ts.some(z => z.in || z.d));
    if (level === 4) assert.ok(ts.some(z => z.in));
    if (level === 5) assert.ok(ts.some(z => z.d > 1));
    if (level === 6) { const f = t.data.fall || 'x' + t.data.x; faelle[f] = (faelle[f] || 0) + 1; }
  });
  assert.deepStrictEqual(Object.keys(faelle).sort(), ['alle', 'keine', 'x0']);
  assert.ok(Object.values(faelle).every(z => z > 300), JSON.stringify(faelle));
});

test('Jeder erlaubte Schritt (auch unnötige) erhält die Lösungsmenge; von überall führt der Weg zum Ziel', () => alle((t, id, level, lp, rng) => {
  let eq = t.data.eq;
  for (let i = 0; i < 14 && !K.fertig(eq); i++) {
    const vorher = JSON.stringify(eq), z = rng.pick(schritte(eq)), neu = K.anwenden(eq, z);
    assert.ok(neu, 'Schritt ' + z.art + ' in ' + K.text(eq));
    assert.strictEqual(JSON.stringify(eq), vorher, 'Schritt verändert die alte Gleichung nicht');
    assert.ok(passt(neu, t.solution), K.text(eq) + ' → ' + K.text(neu));
    const ids = neu.l.concat(neu.r).map(u => u.id); assert.strictEqual(new Set(ids).size, ids.length, 'Kennungen eindeutig');
    eq = neu;
  }
  let i = 0;
  for (let z = K.naechster(eq); z; z = K.naechster(eq)) { eq = K.anwenden(eq, z); assert.ok(++i < 25, 'endet'); }
  assert.deepStrictEqual(K.fertig(eq), t.solution);
}));

test('Fragen: genau eine richtige Antwort, falsche Auswahl ist wirklich falsch, Fehlercodes und Tipps vorhanden', () => {
  const gesehen = new Set(), pruefeTip = (f, c, was) => { gesehen.add(c); assert.ok(codes.includes(c), c); try { sauber(f.tip(c)); } catch (e) { throw new Error(was + ' ' + c + ': ' + e.message); } };
  alle((t, id, level, lp, rng) => {
    let eq = t.data.eq;
    for (let i = 0; i < 9 && !K.fertig(eq); i++) {
      const z = i % 2 ? K.naechster(eq) : rng.pick(schritte(eq));
      for (const tippen of [false, true]) {
        const f = K.frageZu(eq, z, tippen);
        sauber(f.frage);
        if (f.optionen) {
          const gut = f.optionen.filter(o => !o.code);
          assert.strictEqual(gut.length, 1, f.frage); assert.ok(f.optionen.length >= 2, f.frage);
          assert.strictEqual(new Set(f.optionen.map(o => o.label)).size, f.optionen.length, 'verschieden: ' + f.frage);
          f.optionen.forEach(o => { sauber(o.label); if (o.code) pruefeTip(f, o.code, f.frage); });
          if (z.art === 'klammer') {                 // jede Antwort als Term nachrechnen: nur die richtige hat überall den Wert der Klammer
            for (const o of f.optionen) { const r = x => Function('return ' + glatt(o.label).replace(/−/g, '-').replace(/(\d*)x/g, (_, k) => (k || 1) + '*(' + x + ')'))(); assert.strictEqual([3, 8].every(x => nah(r(x), wert([z.a], x))), !o.code, f.frage + ' ' + o.label); }
          }
        } else if (f.rechnung) {
          assert.deepStrictEqual(f.pruefe(z.op + String(z.n).replace('-', '−')), { ok: true, op: z.op, n: z.n });
          for (const s of ['', '3', ':', '+', '·−']) assert.strictEqual(f.pruefe(s), null, s);
          for (const o of '+−·:') for (const k of [1, 2, 3, 4, 7, -1, -2, -3]) {
            const r = f.pruefe(o + String(k).replace('-', '−'));
            if (r.ok) { const e = K.anwenden(eq, { art: 'skala', a: z.a, op: r.op, n: r.n }); assert.ok(e && passt(e, t.solution), K.text(eq) + ' ' + o + k); } else pruefeTip(f, r.code, f.frage);
          }
          const w = K.frageWert(eq, z), wt = String(w.wert).replace('-', '−'); sauber(w.frage);
          assert.ok(w.pruefe(wt).ok); assert.strictEqual(w.pruefe(''), null); assert.strictEqual(w.pruefe('−'), null);
          pruefeTip(w, w.pruefe('999').code, w.frage);
          if (w.wert) pruefeTip(w, w.pruefe(String(-w.wert).replace('-', '−')).code, w.frage);
        } else {
          const p = z.a.k + z.b.k, s = String(p).replace('-', '−'), kurz = z.a.x && p === 1 ? 'x' : z.a.x && p === -1 ? '−x' : s + (z.a.x && p ? 'x' : '');
          assert.ok(f.pruefe(kurz).ok, f.frage + ' ' + kurz);
          if (z.a.x && p) { pruefeTip(f, f.pruefe(s).code, f.frage); assert.strictEqual(f.pruefe(s).code, 'VARIABLE_VERGESSEN'); }
          pruefeTip(f, f.pruefe('999').code, f.frage); assert.strictEqual(f.pruefe('−'), null); assert.strictEqual(f.pruefe(''), null);
        }
      }
      eq = K.anwenden(eq, z);
    }
    const e = K.fertig(eq);
    if (e && e.fall) { const f = K.frageFall(eq); assert.strictEqual(f.optionen.filter(o => !o.code).length, 1); pruefeTip(f, 'SONDERFALL', f.frage); }
  }, 200);
  [...gesehen].forEach(c => umformCodes.add(c));
});

test('Einzelfälle: Schreibweise, Klammern, Brüche, Aufheben', () => {
  const Q = s => { const r = K.lies(s); assert.ok(r.eq, s + ' ' + r.fehler); return r.eq; }, W = e => glatt(K.text(e));
  const eq = Q('3x+5=14');
  assert.strictEqual(W(K.wechsel(eq, 2)), '3x = 14 − 5');
  assert.strictEqual(W(K.wechsel(eq, 3)), '3x + 5 − 14 = 0');
  assert.strictEqual(K.fassen(eq, 1, 2), null);
  assert.strictEqual(K.skalieren(eq, ':', 3), null);
  assert.deepStrictEqual(K.weg(eq).map(z => glatt(z.op)), ['− 5', 'zusammenfassen', ': 3', '']);
  const kl = Q('-2(x-5)=4');
  assert.strictEqual(W(kl), '−2(x − 5) = 4');
  assert.strictEqual(W(K.aufloesen(kl, kl.l[0].id)), '−2x + 10 = 4');
  assert.strictEqual(W(K.skalieren(kl, ':', -2)), 'x − 5 = −2');
  assert.strictEqual(K.skala(Q('3(x+2)=x+10')), null);
  const br = Q('3x/4=6');
  assert.strictEqual(W(K.skalieren(br, '·', 4)), '3x = 24');
  assert.strictEqual(W(K.fassen(Q('x/2+x/3=5'), 1, 2)), '5x/6 = 5');
  assert.deepStrictEqual(K.weg(Q('3x+5=3x+8')).slice(-1).map(z => [z.text, z.op]), [['5 = 8', 'keine Lösung']]);
});

test('Eigene Gleichungen: Lesen, Ablehnen, Lösen', () => {
  for (const [s, x] of [['3x + 5 = 14', 3], ['2·(x − 3) = 10', 8], ['x/4+2=5', 12], ['-x=4', -4], ['7 = 3x - 2', 3], ['2X = 8', 4], ['x:2 = 5', 10], ['-(x+1)=3', -4], ['4x=0', 0]]) { const r = K.lies(s); assert.ok(r.eq, s + ' ' + r.fehler); assert.deepStrictEqual(K.loese(r.eq), { x }, s); assert.ok(passt(r.eq, { x })); }
  assert.deepStrictEqual(K.loese(K.lies('2(x+3)=2x+6').eq), { fall: 'alle' });
  for (const [s, f] of [['3x+5', 'gleich'], ['=3', 'gleich'], ['1=2=x', 'gleich'], ['x^2=4', 'form'], ['3y=6', 'form'], ['1,5x=3', 'form'], ['2(x+1=4', 'form'], ['3x 5=1', 'form'], ['5=5', 'ohnex'], ['x=3', 'fertig'], ['3x=10', 'bruch'], ['x/0=1', 'form'], ['0x=1', 'form'], ['(x+1)(x+2)=0', 'form'], ['3/4x=6', 'form'], ['1000x=1', 'form'], ['<b>=x', 'form']]) assert.strictEqual(K.lies(s).fehler, 's20.lies.' + f, s);
  assert.deepStrictEqual(K.liste(' 3x=6 ;\n\n2x=4;'), ['3x=6', '2x=4']);
});

/* ---------- weitere Aspekte ---------- */
const jede = (id, fn, je) => { const m = manifest.modes.find(x => x.id === id); for (const level of m.levels) for (const lp of ['F', 'S', 'Fuchs']) { const rng = LA.rng.mulberry32(level * 17 + lp.length); for (let i = 0; i < (je || 500); i++) { const t = M[id].generate(level, lp, rng); t.hints.forEach(z => sauber(z.text)); sauber(t.prompt); sauber(M[id].praise(t)); sauber(M[id].label(t)); fn(t, level, lp); } } };
const merke = c => { assert.ok(codes.includes(c), c); umformCodes.add(c); };
const minus = w => String(w).replace('-', '−');
/** Seite eines angezeigten Gleichungstextes ausrechnen, ohne den Kern */
const rechne = (s, x) => Function('return ' + glatt(s).replace(/−/g, '-').replace(/(\d*)x(?:\/(\d+))?/g, (_, k, d) => (k || 1) + '*(' + x + ')/' + (d || 1)).replace(/(\d)\(/g, '$1*(').replace(/^\(|(?<![\d*])\((?=\()/g, '('))();
const loestText = (s, x) => { const [l, r] = s.split(' = '); return nah(rechne(l, x), rechne(r, x)); };

test('Waage: Lösung stimmt, Mengen passen auf die Schalen, Fehlertypen', () => jede('waage', (t, level) => {
  const { eq, x, falsch } = t.data;
  assert.ok(passt(eq, { x }) && t.solution === x && x > 1); assert.ok(M.waage.check(t, String(x)).ok);
  for (const s of ['l', 'r']) { assert.ok(eq[s].every(z => z.k > 0)); assert.ok(eq[s].filter(z => !z.x).reduce((a, z) => a + z.k, 0) <= 18); assert.ok(eq[s].filter(z => z.x).reduce((a, z) => a + z.k, 0) <= 4); }
  assert.strictEqual(eq.l.concat(eq.r).filter(z => z.x).length, level === 3 ? 2 : 1);
  for (const [w] of falsch) { const r = M.waage.check(t, w); assert.strictEqual(r.ok, false); merke(r.errorCode); sauber(r.tip); }
  sauber(M.waage.check(t, 99).tip);
}));

test('Probe: Werte und Urteil unabhängig nachgerechnet, beide Fälle kommen vor', () => {
  const zaehl = { ja: 0, nein: 0 };
  jede('probe', t => {
    const d = t.data, [l, r] = d.start.split(' = '), fs = K.fragenProbe(d);
    assert.ok(nah(rechne(l, d.p), d.L) && nah(rechne(r, d.p), d.R), d.start + ' bei ' + d.p);
    zaehl[d.L === d.R ? 'ja' : 'nein']++;
    for (const f of fs.slice(0, -1)) {
      sauber(f.frage); sauber(f.danach); sauber(f.tip('RECHENFEHLER')); assert.strictEqual(f.pruefe(''), null);
      const w = f.danach.split(' = ').pop(); assert.ok(f.pruefe(w).ok);
      for (let v = -300; v <= 300; v++) { const e = f.pruefe(minus(v)); if (e.code) { merke(e.code); if (e.code !== 'RECHENFEHLER') sauber(f.tip(e.code)); } else assert.strictEqual(minus(v), w); }
    }
    const f = fs[fs.length - 1], gut = f.optionen.filter(o => !o.code); assert.strictEqual(gut.length, 1); assert.strictEqual(gut[0].label.includes('keine'), !loestText(d.start, d.p)); merke('PROBE_GEDEUTET'); sauber(f.tip('PROBE_GEDEUTET'));
  }, 60);
  assert.ok(zaehl.ja > 200 && zaehl.nein > 200, JSON.stringify(zaehl));
});

test('Fehler finden: genau eine falsche Zeile, alle anderen folgen richtig; Verbesserung eindeutig', () => {
  let ohne = 0; const arten = new Set();
  jede('fehler', (t, level) => {
    const d = t.data, x = K.loese(d.eq).x, z = d.zeilen, [suche, besser] = K.fragenFehler(d), ende = Number(d.ende.replace('−', '-'));
    assert.ok(z.length >= 3 && z.length <= 10); z.forEach(q => sauber(q.text));
    z.forEach((q, i) => assert.strictEqual(loestText(q.text, x), !d.falsch || i < d.falsch, d.start + ' Zeile ' + (i + 1) + ': ' + q.text));      // vor dem Fehler passt die Lösung, danach nicht mehr
    if (d.falsch) z.slice(d.falsch).forEach(q => assert.ok(loestText(q.text, ende), 'Folgezeilen passen zum falschen Ergebnis: ' + q.text));
    for (let i = 0; i < z.length; i++) { const r = suche.pruefe(i); assert.strictEqual(!!r.ok, i === d.falsch); if (r.code) { merke(r.code); sauber(suche.tip(r.code)); } }
    if (!d.falsch) { ohne++; assert.ok(level > 1); assert.strictEqual(besser, undefined); return; }
    arten.add(d.art); sauber(besser.frage);
    const gut = besser.optionen.filter(o => !o.code); assert.strictEqual(gut.length, 1); assert.strictEqual(new Set(besser.optionen.map(o => o.label)).size, besser.optionen.length); assert.ok(besser.optionen.length >= 2);
    besser.optionen.forEach(o => { assert.strictEqual(loestText(o.label, x), !o.code, d.start + ': ' + o.label); if (o.code) { merke(o.code); sauber(besser.tip(o.code)); } });
  });
  assert.ok(ohne > 300);
  assert.deepStrictEqual([...arten].sort(), ['KLAMMER_NUR_ERSTER', 'KLAMMER_VORZEICHEN', 'MAL_STATT_TEILEN', 'STRICH_STATT_PUNKT', 'TEILEN_STATT_MAL', 'VORZEICHEN_SEITENWECHSEL', 'VORZEICHEN_TEILEN', 'VORZEICHEN_ZUSAMMENFASSEN']);
});

test('Aufstellen: Zahlen des Textes nachgerechnet, genau eine passende Gleichung, alle Geschichten kommen vor', () => {
  const gesehen = new Set();
  const PRUEF = {      // [Zahlen in der Reihenfolge des Textes], x → stimmt die Geschichte?
    taxi: ([b, a, c], x) => b + a * x === c, sparen: ([b, a, c], x) => b + a * x === c, zahl: ([a, b, c], x) => x * a + b === c, hefte: ([a, b, c], x) => a * x + b === c,
    zahlminus: ([a, b, c], x) => x * a - b === c, gutschein: ([a, b, c], x) => a * x - b === c, band: ([a, b, c], x) => a * x - b === c,
    sparenbeide: ([b, a, e, m], x) => b + a * x === e + m * x, tarif: ([b, a, e, m], x) => b + a * x === e + m * x, zahlbeide: ([a, b, m, e], x) => a * x + b === m * x + e,
    zahlklammer: ([b, a, c], x) => (x + b) * a === c, kino: ([a, b, c], x) => a * (x + b) === c, rechteck: ([b, c], x) => 2 * (x + x + b) === c };
  jede('aufstellen', t => {
    const d = t.data, zahlen = d.text.match(/\d+/g).map(Number), [f1, f2] = K.fragenAufstellen(d);
    [d.text, d.gesucht, d.antwort].forEach(sauber); gesehen.add(d.schluessel);
    assert.ok(PRUEF[d.schluessel](zahlen, d.x), d.text + ' x = ' + d.x); assert.ok(loestText(d.start, d.x), d.start);
    const gut = f1.optionen.filter(o => !o.code); assert.strictEqual(gut.length, 1); assert.strictEqual(gut[0].label, d.start); assert.ok(f1.optionen.length >= 3); assert.strictEqual(new Set(f1.optionen.map(o => o.label)).size, f1.optionen.length);
    f1.optionen.filter(o => o.code).forEach(o => { merke(o.code); sauber(f1.tip(o.code)); assert.ok(!loestText(o.label, d.x), 'Ablenker ist falsch: ' + o.label); });
    assert.ok(f2.pruefe(minus(d.x)).ok); assert.strictEqual(f2.pruefe('999').code, 'RECHENFEHLER'); sauber(f2.tip('RECHENFEHLER'));
  });
  assert.deepStrictEqual([...gesehen].sort(), Object.keys(PRUEF).sort());
});

test('Jeder Fehlercode des Manifests kommt in einer Übung vor', () => assert.deepStrictEqual([...umformCodes].sort(), codes.slice().sort()));

test('Erklärungen: Manifest und App-Inhalt passen zusammen', () => {
  for (const e of manifest.erklaerungen) {
    const steps = LA.app.explanations[e.id].steps(), ids = steps.map(s => s.id);
    steps.forEach(s => sauber(s.text));
    for (const [c, s] of Object.entries(e.errorCodes)) { assert.ok(codes.includes(c), c); assert.ok(ids.includes(s), s); }
    steps.filter(s => s.ask).forEach(s => assert.strictEqual(s.ask.options.filter(o => o.ok).length, 1));
  }
});
console.log('  ' + n + ' Tests bestanden (S20 Gleichungen umformen).');
