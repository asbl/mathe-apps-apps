/* S7 Wahrscheinlichkeit – einmal ziehen, Gegenwahrscheinlichkeit, zweimal mit und ohne Zurücklegen.
   Antworten sind Brüche. Jeder gleichwertige Bruch gilt, Kürzen ist nicht nötig. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { bruch, kuerze, ggt } = U;
  const antwort = (z, n) => { const [a, b] = kuerze(z, n); return { typ: 'bruch', z: a, n: b }; };
  const gleichung = (z, n) => bruch(z, n) + (ggt(z, n) > 1 ? ' = ' + bruch(...kuerze(z, n)) : '');
  const FARBEN = ['#c62828', '#1565c0', '#f9a825', '#2e7d32'];

  /** Glücksrad mit gleich großen Feldern oder Anteilen */
  function rad(felder) {
    const M = 130, R = 118; let w = -Math.PI / 2, o = '';
    for (const [text, anteil] of felder) { const e = w + 2 * Math.PI * anteil, P = a => U.rund(Math.round((M + R * Math.cos(a)) * 10) / 10) + ' ' + U.rund(Math.round((M + R * Math.sin(a)) * 10) / 10), m = (w + e) / 2; o += `<path class="ub-leer" d="M${M} ${M}L${P(w)}A${R} ${R} 0 ${anteil > 0.5 ? 1 : 0} 1 ${P(e)}Z"/>` + U.schrift(M + 0.66 * R * Math.cos(m), M + 0.66 * R * Math.sin(m), text); w = e; }
    return U.svg(260, 260, o, T('wk.bild.rad')).replace('ub-svg', 'ub-svg ub-rad');
  }
  /** Kugeln im Gefäß: Liste der Anzahlen je Farbe */
  function kugeln(anz) {
    let i = 0, o = ''; const n = anz.reduce((a, b) => a + b, 0), s = Math.min(8, n);
    anz.forEach((a, f) => { for (let k = 0; k < a; k++, i++) { const x = 24 + (i % s) * 42, y = 24 + Math.floor(i / s) * 42; o += `<circle cx="${x}" cy="${y}" r="17" fill="${FARBEN[f]}" stroke="#2f3437" stroke-width="1.5"/>` + `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="700" fill="${f === 2 ? '#2f3437' : '#fff'}">${T('wk.farbe.kurz', null, f)}</text>`; } });
    return U.svg(s * 42 + 6, Math.ceil(n / s) * 42 + 6, o, T('wk.bild.kugeln'));
  }

  const br = (z, n) => z + '/' + n;
  /** alle Zahlen 1 bis n in Zehnerreihen, passende hervorgehoben */
  const zahlenfeld = (n, passt) => U.svg(420, Math.ceil(n / 10) * 40 + 6, Array.from({ length: n }, (_, i) => { const x = 4 + (i % 10) * 41, y = 3 + Math.floor(i / 10) * 40; return `<rect class="${passt(i + 1) ? 'ub-mitte' : 'ub-leer'}" x="${x}" y="${y}" width="41" height="38"/>` + U.schrift(x + 20.5, y + 19, String(i + 1), passt(i + 1) ? 'ub-tges ub-klein' : 'ub-k'); }).join(''), T('wk.bild.zahlen'));
  /** Summentafel für zweimal Drehen: Hilfe 1 ohne, Hilfe 2 mit markierten Summen */
  const tafel = (f, s) => { const k = 34, n = f.length, z = (x, y, t, c, d) => `<rect class="${c}" x="${x * k + 2}" y="${y * k + 2}" width="${k}" height="${k}"/>` + U.schrift((x + 0.5) * k + 2, (y + 0.5) * k + 2, t, d); let o = z(0, 0, '+', 'ub-leer', ''); f.forEach((a, i) => { o += z(i + 1, 0, String(a), 'ub-streif', 'ub-klein') + z(0, i + 1, String(a), 'ub-streif', 'ub-klein'); f.forEach((b, j) => { const ja = a + b === s; o += z(j + 1, i + 1, String(a + b), ja ? 'ub-mitte' : 'ub-leer', ja ? 'ub-tges ub-klein' : 'ub-k'); }); }); return U.svg((n + 1) * k + 4, (n + 1) * k + 4, o, T('wk.bild.tafel')); };

  /* ---------- 1 Einmal ziehen ---------- */
  const ZAHLEN = [['gerade', x => x % 2 === 0], ['durch3', x => x % 3 === 0], ['durch5', x => x % 5 === 0], ['prim', x => x > 1 && ![2, 3, 5].some(t => t < x && x % t === 0)], ['ueber', (x, k) => x > k], ['quadrat', x => Number.isInteger(Math.sqrt(x))]];
  function einmal(level, lp, rng) {
    if (level === 1) {
      const a = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 5)], n = a[0] + a[1] + a[2], f = rng.int(0, 2);
      return { key: a.join() + f, frage: T('wk.q.farbe', { f: T('wk.farbe', null, f) }), text: T('wk.s.kugeln'), bild: kugeln(a), antwort: antwort(a[f], n), falsch: [[[a[f], n - a[f]], 'TEIL_ZU_REST'], [[1, 3], 'NUR_FARBEN'], [[n - a[f], n], 'GEGENEREIGNIS'], [[1, n], 'EINS_VON_ALLEN']], h1: T('wk.h1.einmal'), h2: T('wk.h2.einmal', { g: a[f], n }), weg: [gleichung(a[f], n)], daten: { z: a[f], n } };
    }
    for (;;) {
      const n = rng.pick([10, 12, 15, 20, 24, 25, 30]), [id, test] = rng.pick(ZAHLEN), k = rng.int(3, n - 3), g = Array.from({ length: n }, (_, i) => i + 1).filter(x => test(x, k)).length, nicht = rng.chance(0.3), z = nicht ? n - g : g;
      if (!g || g === n || (id === 'prim' && n > 48)) continue;
      return { key: [n, id, id === 'ueber' ? k : '', nicht].join(), frage: T('wk.q.zahl', { e: T((nicht ? 'wk.n.' : 'wk.e.') + id, { k }) }), text: T('wk.s.zahl', { n }, rng.int(0, 2)), antwort: antwort(z, n), falsch: [[[n - z, n], 'GEGENEREIGNIS'], [[z, n - z], 'TEIL_ZU_REST'], [[z + 1, n], 'VERZAEHLT'], [z > 1 ? [z - 1, n] : null, 'VERZAEHLT'], [[1, n], 'EINS_VON_ALLEN']], h1: T(nicht ? 'wk.h1.nicht' : 'wk.h1.zahl'), h2: T('wk.h2.einmal', { g: z, n }), weg: [gleichung(z, n)], skizze: [zahlenfeld(n, () => false), zahlenfeld(n, x => test(x, k) !== nicht)], form: nicht ? 'nicht' : 'zahl', daten: { n, id, k, nicht } };
    }
  }

  /* ---------- 2 Gegenwahrscheinlichkeit ---------- */
  function gegen(level, lp, rng) {
    for (;;) {
      const n = rng.pick(level === 2 ? [10, 12, 15, 20] : [12, 20, 24, 30, 40]), a = rng.int(1, n - 2), b = rng.int(1, n - a - 1), c = n - a - b; if (c < 1 || Math.min(a, b, c) / n < 0.08) continue;
      const [az, an] = level === 2 ? [a, n] : kuerze(a, n), [bz, bn] = level === 2 ? [b, n] : kuerze(b, n); if (level === 3 && an === bn) continue;
      return { key: [a, b, n].join(), frage: T('wk.q.gegen'), text: T('wk.s.rad3', { a: bruch(az, an), b: bruch(bz, bn) }), bild: rad([['1', a / n], ['2', b / n], ['3', c / n]]), antwort: antwort(c, n), falsch: [[[a + b, n], 'GEGENEREIGNIS'], [[1, 3], 'NUR_FARBEN'], [an + bn - az - bz > 0 ? [an + bn - az - bz, an + bn] : null, 'NENNER_VERRECHNET'], [[n - a, n], 'EINS_VERGESSEN'], [[n - b, n], 'EINS_VERGESSEN']],
        h1: T('wk.h1.gegen'), h2: T('wk.h2.gegen', { s: bruch(a + b, n), v: bruch(...kuerze(c, n)) }), weg: ['1 − ' + bruch(az, an) + ' − ' + bruch(bz, bn), '= ' + bruch(n, n) + ' − ' + bruch(a, n) + ' − ' + bruch(b, n) + ' = ' + gleichung(c, n)], ab: level === 3 ? 'II' : 'I', daten: { a: [az, an], b: [bz, bn] } };
    }
  }

  /* ---------- 3 Zweimal, mit Zurücklegen (Glücksrad) ---------- */
  function zweimal(level, lp, rng) {
    if (level === 2) {
      const n = rng.pick([3, 4, 5, 6, 8]), f = Array.from({ length: n }, () => rng.pick(['A', 'B', 'C'])); f[0] = 'A'; f[1] = 'B'; const felder = rng.shuffle(f), x = rng.pick(['A', 'B']), y = rng.pick(['A', 'B']), p = felder.filter(k => k === x).length, q = felder.filter(k => k === y).length;
      return { key: felder.join('') + x + y, frage: T('wk.q.folge', { x, y }), text: T('wk.s.rad2'), bild: rad(felder.map(k => [k, 1 / n])), antwort: antwort(p * q, n * n), falsch: [[[p + q, n], 'ADDIERT'], [[p + q, 2 * n], 'NENNER_VERRECHNET'], [[p, n], 'NUR_EIN_ZUG'], [n > 1 ? [p * (x === y ? Math.max(p - 1, 0) : q), n * (n - 1)] : null, 'OHNE_ZURUECKLEGEN']],
        h1: T('wk.h1.pfad'), h2: T('wk.h2.pfad', { a: bruch(p, n), b: bruch(q, n) }), weg: [bruch(p, n) + ' · ' + bruch(q, n) + ' = ' + gleichung(p * q, n * n)], ab: 'II', skizze: [false, true].map(voll => { const w = t => (voll ? t : '?'), nicht = T('wk.nicht'); return U.baum([{ name: x, p: br(p, n), weg: true, kinder: [{ name: y, p: w(br(q, n)), weg: true, ende: voll ? br(p * q, n * n) : '' }, { name: nicht + ' ' + y, p: w(br(n - q, n)) }] }, { name: nicht + ' ' + x, p: br(n - p, n) }]); }), daten: { felder, x, y } };
    }
    for (;;) {
      const n = rng.pick([3, 4, 5, 6]), max = rng.int(3, 5), felder = Array.from({ length: n }, () => rng.int(1, max)), s = rng.int(2, 2 * max); let z = 0; const paare = new Set();
      for (const a of felder) for (const b of felder) if (a + b === s) { z++; paare.add(a + ' + ' + b); }
      if (paare.size < 2 || new Set(felder).size < 2 || z === n * n) continue;
      const einPfad = [...paare][0].split(' + ').map(Number), e = felder.filter(f => f === einPfad[0]).length * felder.filter(f => f === einPfad[1]).length;
      return { key: felder.join() + '=' + s, frage: T('wk.q.summe', { s }), text: T('wk.s.rad2'), bild: rad(felder.map(k => [String(k), 1 / n])), antwort: antwort(z, n * n), falsch: [[[e, n * n], 'EIN_PFAD'], [[1, 2 * max - 1], 'NUR_FARBEN'], [[z, 2 * n], 'NENNER_VERRECHNET'], [[paare.size, n * n], 'MEHRFACH_VERGESSEN']], h1: T('wk.h1.summe', { s }), h2: T('wk.h2.summe', { l: [...paare].join(', '), z, g: n * n }), weg: [[...paare].join(', '), gleichung(z, n * n)], ab: 'II', ersatzbild: [tafel(felder, null), tafel(felder, s)], daten: { felder, s } };
    }
  }

  /* ---------- 4 Zweimal, ohne Zurücklegen ---------- */
  function ohne(level, lp, rng) {
    const i = rng.int(0, 2); let a, b, c; do { a = rng.int(2, 9); b = rng.int(2, 9); c = rng.int(0, 6); } while (a + b + c < 6 || a + b + c > 20);
    const n = a + b + c, s = T(c ? 'wk.s.ohne3' : 'wk.s.ohne2', { a, b, c }, i), A = T('wk.sorte.a', null, i), D = T('wk.sorte.b', null, i), kA = T('wk.kurz.a', null, i), kD = T('wk.kurz.b', null, i), rest = T('wk.rest');
    if (level === 2) return { key: ['g', a, b, c, i].join(), frage: T('wk.q.beide', { A }), text: s, antwort: antwort(a * (a - 1), n * (n - 1)), falsch: [[[a * a, n * n], 'MIT_ZURUECKLEGEN'], [[a + a - 1, 2 * n - 1], 'ADDIERT'], [[2 * a, n], 'ADDIERT'], [[a, n], 'NUR_EIN_ZUG'], [[a * (a - 1), n * n], 'NENNER_BLEIBT'], [[a * a, n * (n - 1)], 'ZAEHLER_BLEIBT']],
      h1: T('wk.h1.ohne', { n, m: n - 1 }), h2: T('wk.h2.pfad', { a: bruch(a, n), b: bruch(a - 1, n - 1) }), weg: [bruch(a, n) + ' · ' + bruch(a - 1, n - 1) + ' = ' + gleichung(a * (a - 1), n * (n - 1))], ab: 'II', skizze: [false, true].map(voll => { const w = t => (voll ? t : '?'); return U.baum([{ name: kA, p: br(a, n), weg: true, kinder: [{ name: kA, p: w(br(a - 1, n - 1)), weg: true, ende: voll ? br(a * (a - 1), n * (n - 1)) : '' }, { name: rest, p: w(br(n - a, n - 1)) }] }, { name: rest, p: br(n - a, n) }]); }), daten: { a, n, beide: true } };
    return { key: ['v', a, b, c, i].join(), frage: T('wk.q.je', { A: T('wk.sorte1.a', null, i), D: T('wk.sorte1.b', null, i) }), text: s, antwort: antwort(2 * a * b, n * (n - 1)), falsch: [[[a * b, n * (n - 1)], 'EIN_PFAD'], [[2 * a * b, n * n], 'MIT_ZURUECKLEGEN'], [[a * b, n * n], 'EIN_PFAD'], [[a + b, n], 'ADDIERT']],
      h1: T('wk.h1.je', { A, D }), h2: T('wk.h2.je', { p: bruch(a, n) + ' · ' + bruch(b, n - 1), q: bruch(b, n) + ' · ' + bruch(a, n - 1) }), weg: [bruch(a, n) + ' · ' + bruch(b, n - 1) + ' + ' + bruch(b, n) + ' · ' + bruch(a, n - 1), '= ' + gleichung(2 * a * b, n * (n - 1))], ab: 'II', form: 'je', skizze: [false, true].map(voll => { const w = t => (voll ? t : '?'), e = voll ? br(a * b, n * (n - 1)) : ''; return U.baum([{ name: kA, p: br(a, n), weg: true, kinder: [{ name: kD, p: w(br(b, n - 1)), weg: true, ende: e }, { name: rest, p: w(br(n - 1 - b, n - 1)) }] }, { name: kD, p: br(b, n), weg: true, kinder: [{ name: kA, p: w(br(a, n - 1)), weg: true, ende: e }, { name: rest, p: w(br(n - 1 - a, n - 1)) }] }].concat(c ? [{ name: rest, p: br(c, n) }] : [])); }), daten: { a, b, n } };
  }

  LA.app = { modes: { einmal: U.modus('einmal', einmal, { fallen: { GEGENEREIGNIS: 0.3, EINS_VON_ALLEN: 0.4 } }), gegen: U.modus('gegen', gegen, { fallen: { GEGENEREIGNIS: 0.3, NUR_FARBEN: 0.3 } }), zweimal: U.modus('zweimal', zweimal, { fallen: { MEHRFACH_VERGESSEN: 0.4 } }), ohne: U.modus('ohne', ohne) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
