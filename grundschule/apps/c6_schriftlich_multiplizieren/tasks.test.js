/* Generator- und Prüffunktions-Tests für C6 Schriftliche Multiplikation (T13.1, T13.2, Abnahme C6): node apps/c6_schriftlich_multiplizieren/tasks.test.js */
'use strict';
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const manifest = require('./manifest.json');
globalThis.LA_DATA = { manifest, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js', 'components/cover.js'].forEach(f => require(path.join(root, 'core', f)));
require('./app.js');
const LA = globalThis.LA, M = LA.app.modes, A = LA.app;
const N = 5000;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const int = (x, min, max) => assert.ok(Number.isInteger(x) && x >= min && x <= max, `Zahl ${x} außerhalb ${min}…${max}`);
const num = s => Number(String(s).replace(/[\s ]/g, ''));

/* unabhängig: Normalverfahren Ziffer für Ziffer (Zeilen für jede Ziffer des zweiten Faktors, eingerückt) */
function written(a, b) {
  const bs = String(b), rows = [];
  for (let j = 0; j < bs.length; j++) {
    const d = +bs[j], k = bs.length - 1 - j; let carry = 0, out = '';
    for (const x of String(a).split('').reverse()) { const p = +x * d + carry; out = (p % 10) + out; carry = Math.floor(p / 10); }
    if (carry) out = carry + out;
    rows.push(Number(out) * 10 ** k);
  }
  return { rows, sum: rows.reduce((s, x) => s + x, 0) };
}
const RANGE = { 1: [[111, 444], [2, 3]], 2: [[112, 999], [2, 9]], 3: [[1012, 4999], [2, 9]], 4: [[112, 999], [20, 90]], 5: [[112, 999], [12, 99]], 6: [[112, 999], [102, 999]], 7: [[112, 999], [2, 9]] };
function calcVerify(t, level, lp) {
  const d = t.data, [ra, rb] = RANGE[level]; int(d.a, ra[0], ra[1]); int(d.b, rb[0], rb[1]); assert.strictEqual(d.p, d.a * d.b);
  if (level === 1) assert.ok(String(d.a).split('').every(x => +x * d.b < 10), 'ohne Übertrag');
  if (level === 4) assert.strictEqual(d.b % 10, 0);
  const w = written(d.a, d.b);
  assert.strictEqual(w.sum, d.p, 'Normalverfahren ergibt das Produkt');
  const sol = t.solution, multi = String(d.b).split('').filter(x => x !== '0').length > 1;      // · 40: eine Zeile (· 4, dann 0)
  if (multi) {
    // Zeile eingerückt: endet unter ihrer Ziffer, ohne angehängte Nullen (Wert = Zeilenwert : Stellenwert); mit Nullen wird auch angenommen
    const bs = String(d.b);
    assert.deepStrictEqual(sol.slice(0, -1), w.rows.map((r, j) => r / 10 ** (bs.length - 1 - j)), 'Zeilen eingerückt (ohne Nullen)'); assert.strictEqual(sol[sol.length - 1], d.p);
    const mode = M[t.mode || 'selbst'];
    if (t.data.multi && mode && mode.check && t.answerType === 'component' && !t.key.startsWith('ue')) assert.ok(mode.check(t, w.rows.concat([d.p])).ok, 'Zeilen mit Nullen werden auch angenommen');
  }
  else assert.deepStrictEqual(sol, [d.p]);
  assert.ok(d.p <= 999999, 'bis 1 000 000');
  return 'p' + d.p % 7;
}
const VERIFY = {
  malkreuz: calcVerify, begleitet: calcVerify, selbst: calcVerify, zeilen: calcVerify,
  ueberschlag(t, level, lp) { const d = t.data, r1 = x => { const p = 10 ** (String(x).length - 1); return Math.floor((x + p / 2) / p) * p; }; assert.strictEqual(t.solution[0], r1(d.a) * r1(d.b)); calcVerify(Object.assign({}, t, { solution: t.solution.slice(1) }), level, lp); assert.strictEqual(M.ueberschlag.check(t, [t.solution[0] + 1].concat(t.solution.slice(1))).errorCode, 'UEBERSCHLAG_FALSCH'); return 'u' + d.p % 7; },
  kleckse(t) {
    const d = t.data, s = t.kind === 'faktor' ? String(d.a) : String(d.p);
    assert.strictEqual(+s[d.i], t.solution);
    let fits = 0; for (let y = 0; y <= 9; y++) { const x = Number(s.slice(0, d.i) + y + s.slice(d.i + 1)); if (t.kind === 'faktor' ? x * d.b === d.p : x === d.a * d.b) fits++; }
    assert.strictEqual(fits, 1, 'eindeutig');
    return t.kind + d.i;
  },
  detektiv(t) { const d = t.data; assert.notStrictEqual(d.shown, d.a * d.b); assert.strictEqual(A.judgeMul(d.a, d.b, null, d.shown), d.type); assert.ok(t.choices.some(c => c.value === d.type)); return d.type; },
  forscher(t) {
    if (t.kind === 'null') { assert.strictEqual(t.solution, 'a'); return 'null'; }
    const d = t.data; let best = null;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) for (let l = 0; l < 4; l++) { if (new Set([i, j, k, l]).size < 4) continue; const q = (10 * d.ds[i] + d.ds[j]) * (10 * d.ds[k] + d.ds[l]); if (best == null || (t.kind === 'gross' ? q > best : q < best)) best = q; }
    assert.strictEqual(t.solution, best, 'durch alle Anordnungen bestätigt');
    return t.kind;
  }
};
const LIMIT = { detektiv: 0.36, forscher: 0.5, kleckse: 0.25 };
const pools = {};

for (const meta of manifest.modes.filter(m => !m.free)) {
  const mode = M[meta.id];
  for (const level of meta.levels) for (const lp of meta.profiles) {
    test(`Generator ${meta.id} · Stufe ${level} · Profil ${lp}: ${N} Aufgaben`, () => {
      const rng = LA.rng.mulberry32(level * 131 + lp.length * 7 + meta.id.length);
      const classes = {}, keys = new Set();
      for (let i = 0; i < N; i++) {
        const t = mode.generate(level, lp, rng);
        const cls = VERIFY[meta.id](t, level, lp);
        classes[cls] = (classes[cls] || 0) + 1; keys.add(t.key);
        const sol = mode.solve(t), r = mode.check(t, sol);
        assert.ok(r.ok, 'check lehnt die Musterlösung ab: ' + t.key);
        const texts = [t.prompt, mode.label(t), r.praise || mode.praise(t)].concat(t.hints.map(h => h.text), (t.choices || []).map(c => c.label));
        for (const x of texts) assert.ok(typeof x === 'string' && x.length > 0 && !/[{}]|undefined|NaN|null/.test(x), `Text fehlerhaft (${t.key}): ${x}`);
        for (const x of [t.prompt].concat(t.hints.map(h => h.text))) for (const m of x.match(/\d[\d ]*/g) || []) if (num(m) >= 10000) assert.ok(/\d \d{3}/.test(m), 'Q1: ' + x);
        assert.deepStrictEqual(t.hints.map(h => h.stage), [1, 2]);
      }
      const max = Math.max(...Object.values(classes)) / N;
      assert.ok(max <= (LIMIT[meta.id] || 0.30), `Ergebnisklasse zu häufig: ${(100 * max).toFixed(1)} % (${JSON.stringify(classes).slice(0, 240)})`);
      pools[meta.id + level + lp] = keys.size;
      const a = LA.rng.mulberry32(5), c = LA.rng.mulberry32(5);
      for (let i = 0; i < 200; i++) assert.strictEqual(mode.generate(level, lp, a).key, mode.generate(level, lp, c).key, 'nicht deterministisch');
    });
  }
}

test('Abnahme C6: Prüffunktion erkennt Fehlertypen eindeutig (je 10 Fälle)', () => {
  const rng = LA.rng.mulberry32(42), table = {};
  const add = (code, a, b, rows, sum) => { (table[code] = table[code] || []).push([a, b, rows, sum]); };
  // unabhängig nachgebildete Fehler
  const noCarry = (a, d) => Number(String(a).split('').map(x => (+x * d) % 10).join(''));
  const carryFirst = (a, d) => { let c = 0, out = ''; for (const x of String(a).split('').reverse()) { const p = (+x + c) * d; out = (p % 10) + out; c = Math.floor(p / 10); } return Number((c || '') + out); };
  for (let guard = 0; guard < 20000 && Object.values(table).filter(v => v.length >= 10).length < 6; guard++) {
    const a = rng.int(112, 999), d = rng.int(3, 9), b2 = rng.int(12, 99), w = written(a, b2);
    const x1 = noCarry(a, d); if (x1 !== a * d && (table.UEBERTRAG_VERGESSEN || []).length < 10 && A.judgeMul(a, d, null, x1) === 'UEBERTRAG_VERGESSEN') add('UEBERTRAG_VERGESSEN', a, d, null, x1);
    const x2 = carryFirst(a, d); if (x2 !== a * d && x2 !== x1 && (table.UEBERTRAG_VOR_MULT || []).length < 10) add('UEBERTRAG_VOR_MULT', a, d, null, x2);
    if (b2 % 10 && (table.ZEILE_NICHT_VERSCHOBEN || []).length < 10) { const rows = [w.rows[0] / 10, w.rows[1]]; add('ZEILE_NICHT_VERSCHOBEN', a, b2, rows, rows[0] + rows[1]); }
    if (b2 % 10 && (table.ADD_ZEILEN || []).length < 10) add('ADD_ZEILEN', a, b2, w.rows.slice(), w.sum + 10);
    const b0 = rng.int(2, 9) * 100 + rng.int(1, 9); if ((table.NULL_MULT || []).length < 10) add('NULL_MULT', a, b0, null, a * b0 + a * 10);
    const k = rng.int(0, String(a).length - 1); if ((table.EINMALEINS || []).length < 10) { const x = a * d + d * 10 ** k; if (x !== x1 && x !== x2) add('EINMALEINS', a, d, null, x); }
  }
  for (const code of ['UEBERTRAG_VERGESSEN', 'UEBERTRAG_VOR_MULT', 'ZEILE_NICHT_VERSCHOBEN', 'EINMALEINS', 'NULL_MULT', 'ADD_ZEILEN']) {
    const cases = table[code] || [];
    assert.ok(cases.length >= 10, 'zu wenige Fälle für ' + code);
    for (const [a, b, rows, sum] of cases.slice(0, 10)) assert.strictEqual(A.judgeMul(a, b, rows, sum), code, `${a} · ${b} → ${sum}`);
  }
  assert.strictEqual(A.judgeMul(347, 26, [6940, 2082], 9022), null, 'richtig');
});

test('Zeilen: beide Reihenfolgen gelten, Teilfehler bleiben Fehler', () => {
  const rng = LA.rng.mulberry32(7);
  for (const id of ['zeilen', 'malkreuz', 'ueberschlag']) for (const level of id === 'zeilen' ? [5, 6] : [5]) for (let i = 0; i < 1000; i++) {
    const t = M[id].generate(level, 'S', rng), d = t.data, w = written(d.a, d.b), pre = id === 'ueberschlag' ? [d.est] : [], nr = w.rows.length;
    const plain = w.rows.map((r, j) => r / 10 ** (nr - 1 - j));
    for (const rows of [w.rows, plain]) {
      assert.ok(M[id].check(t, pre.concat(rows, d.p)).ok, 'von links: ' + t.key);
      const back = rows.slice().reverse();
      assert.ok(M[id].check(t, pre.concat(back, d.p)).ok, 'Einer zuerst: ' + t.key);
      const sum = M[id].check(t, pre.concat(back, d.p + 10));
      assert.ok(!sum.ok && sum.tip.startsWith('Deine Zeilen stimmen.'), sum.tip);
      back[0] += 1;
      const bad = M[id].check(t, pre.concat(back, d.p));
      assert.ok(!bad.ok && bad.tip.startsWith('Prüfe die Zeile '), bad.tip);
    }
  }
});

test('Rückmeldung nennt Fehlertyp oder erste falsche Stelle', () => {
  const tip = (id, a, b, ans) => M[id].check({ data: { a, b, p: a * b } }, ans).tip;
  assert.strictEqual(tip('selbst', 1347, 6, [8092]), 'Die letzte Ziffer stimmt. Prüfe jetzt die Zehner.');
  assert.strictEqual(tip('selbst', 1347, 6, [8182]), 'Die letzten 2 Ziffern stimmen. Prüfe jetzt die Hunderter.');
  assert.strictEqual(tip('selbst', 1347, 6, [8083]), 'Prüfe die Einer.');
  assert.strictEqual(tip('selbst', 1347, 6, [18082]), 'Vorne steht eine Ziffer zu viel.');
  assert.strictEqual(tip('selbst', 1347, 6, [6842]), 'Denke an den Übertrag: erst malnehmen, dann den Übertrag addieren.');
  assert.strictEqual(tip('zeilen', 347, 40, [1388]), 'Hier fehlt die 0 am Ende: 40 sind Zehner.');
  assert.strictEqual(tip('zeilen', 347, 12, [347, 704, 4164]), 'Prüfe die Zeile 347 · 2. Die letzte Ziffer stimmt. Prüfe jetzt die Zehner.');
  assert.strictEqual(tip('zeilen', 347, 12, [347, 694, 1041]), 'Deine Zeilen stimmen. Achte beim Addieren darauf, unter welcher Ziffer jede Zeile endet.');
  const rng = LA.rng.mulberry32(11);
  for (const [id, level] of [['selbst', 2], ['selbst', 3], ['zeilen', 4], ['zeilen', 5], ['zeilen', 6]]) for (let i = 0; i < 3000; i++) {
    const t = M[id].generate(level, 'S', rng), ans = t.solution.map(x => (rng.chance(0.5) ? x : rng.int(0, 999999))), r = M[id].check(t, ans);
    if (!r.ok) assert.ok(r.tip && !/[{}]|undefined|NaN|tip\./.test(r.tip), t.key + ' ' + ans + ': ' + r.tip);
  }
});

test('Sprechweise, Schema-Modell', () => {
  const r = A.row(347, 6);
  assert.deepStrictEqual(r.say.map(A.sayStep), ['6 mal 7 Einer sind 42 Einer: schreibe 2, merke 4 Zehner.', '6 mal 4 Zehner plus 4 sind 28 Zehner: schreibe 8, merke 2 Hunderter.', '6 mal 3 Hunderter plus 2 sind 20 Hunderter: schreibe 0, merke 2 Tausender.']);
  assert.deepStrictEqual(A.model(347, 26).rows.map(x => x.value), [6940, 2082]);
});


test('Erklärungen: Manifest und App-Inhalt passen zusammen', () => {
  const A = LA.app;
  const erk = manifest.erklaerungen || [];
  assert.ok(erk.length >= 1, 'mindestens eine Erklärung im Manifest');
  assert.deepStrictEqual(manifest.laufzeit, { nutzt: { erklaerung: 1 } });
  const M = LA.app.modes;
  const ctx = { t: (k, v) => LA.t(k, v) };
  for (const e of erk) {
    const spec = A.explanations[e.id];
    assert.ok(spec, 'Inhalt fehlt in app.js: ' + e.id);
    assert.ok(e.modes.every(m => M[m]), 'unbekannter Modus in ' + e.id + ': ' + e.modes.join(','));
    const steps = spec.steps(ctx);
    assert.ok(steps.length >= 4, e.id + ': zu wenige Schritte (' + steps.length + ')');
    const ids = new Set(steps.map(s => s.id));
    for (const [code, step] of Object.entries(e.errorCodes || {})) {
      assert.ok(manifest.errorCodes[code], 'unbekannter Fehlercode: ' + code);
      assert.ok(ids.has(step), e.id + ': Schritt „' + step + '“ fehlt');
    }
    for (const s of steps) {
      assert.ok(typeof s.text === 'string' && s.text && !/(?<!\^)\{[a-z_]+\}/.test(s.text), e.id + ': Platzhalter im Text: ' + s.text);
      if (s.ask) {
        assert.ok(s.ask.options.some(o => o.ok), e.id + ': Frage ohne richtige Option');
        assert.ok(s.ask.yes && s.ask.no, e.id + ': Rückmeldung zur Frage fehlt');
      }
    }
  }
});
console.log(n + ' Tests bestanden (c6_schriftlich_multiplizieren).');
