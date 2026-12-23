/* S2 Prozent und Anteile – Anteile in Figuren, Prozentwert, Prozentsatz, Grundwert, auch mit veränderten Preisen.
   Aufgabenbeschreibung nach core/components/uebung.js. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { zahl, euro, bruch, kuerze, rund, svg } = U;
  const waehle = (l, pruefe) => l.filter(pruefe);
  /** Streifen zur Prozentrechnung: marken wie U.streifen, einmal mit „?“ und einmal mit Ergebnis */
  const streifen = (o, ges) => ['?', ges].map(t => U.streifen(Object.assign({}, o, { marken: o.marken.map(m => m.map(x => (x === '?' ? t : x))) })));
  const PREISE = [40, 50, 60, 80, 120, 150, 200, 240, 250, 300, 400, 450, 600, 800];

  /* ---------- 1 Anteile in Figuren ---------- */
  /** Rechteck aus z × s Kästchen, die ersten grau; das Muster ist gemischt, damit nicht nur Reihen gezählt werden */
  function gitter(z, s, grau) {
    const k = Math.min(46, 330 / s, 230 / z); let o = '';
    for (let i = 0; i < z * s; i++) o += `<rect class="${grau.includes(i) ? 'ub-v' : 'ub-leer'}" x="${U.rund(2 + (i % s) * k)}" y="${U.rund(2 + Math.floor(i / s) * k)}" width="${U.rund(k)}" height="${U.rund(k)}"/>`;
    return svg(s * k + 4, z * k + 4, o, 'Rechteck aus ' + z * s + ' gleich großen Kästchen');
  }
  function anteil(level, lp, rng) {
    const [z, s] = rng.pick(level === 1 ? [[2, 4], [2, 5], [3, 4], [2, 3], [3, 5], [3, 3], [4, 4]] : level === 2 ? [[2, 5], [4, 5], [5, 5], [2, 10], [5, 10], [1, 5], [2, 4]] : [[2, 5], [4, 5], [5, 5], [3, 5], [5, 8], [5, 6]]);
    const n = z * s; let k;
    if (level === 3) {
      const ps = [5, 10, 15, 20, 30, 35, 40, 45, 60, 70, 80].filter(p => n * p % 100 === 0), p = rng.pick(ps); k = n * p / 100;
      return { key: n + 'p' + p, frage: T('ant.q3', { p }), bild: gitter(z, s, []), antwort: { typ: 'zahl', wert: k, komma: false }, falsch: [[p, 'PROZENT_STATT_ANZAHL'], [n - k, 'REST'], [Math.floor(n / p), null]],
        h1: T('ant.h1.3', { n }), h2: T('ant.h2.3', { n, p, k }), weg: [bruch(p, 100) + ' · ' + n + ' = ' + k], skizze: streifen({ grau: p, marken: [[p, p + ' %', '?', 'ges'], [100, '100 %', String(n)]] }, String(k)), daten: { n, p } };
    }
    k = rng.int(1, n - 1);
    const grau = rng.chance(0.5) ? Array.from({ length: k }, (_, i) => i) : rng.shuffle(Array.from({ length: n }, (_, i) => i)).slice(0, k), bild = gitter(z, s, grau);
    if (level === 1) return { key: n + 'b' + k, frage: T('ant.q1'), bild, antwort: { typ: 'bruch', z: k, n }, falsch: [[[k, n - k], 'TEIL_ZU_REST'], [[n - k, n], 'REST'], [[n, k], 'BRUCH_VERTAUSCHT']], h1: T('ant.h1.1'), h2: T('ant.h2.1', { n, k, b: bruch(k, n) }), weg: [bruch(k, n) + (U.ggt(k, n) > 1 ? ' = ' + bruch(...kuerze(k, n)) : '')], daten: { n, k } };
    const p = rund(k * 100 / n);
    return { key: n + '%' + k, frage: T('ant.q2'), bild, antwort: { typ: 'zahl', wert: p }, falsch: [[k, 'ANZAHL_STATT_PROZENT'], [100 - p, 'REST'], [Math.round(k / (n - k) * 100), 'TEIL_ZU_REST']], h1: T('ant.h1.2', { n }), h2: T('ant.h2.2', { n, k, p: zahl(p) }), weg: [bruch(k, n) + ' = ' + bruch(zahl(p), 100) + ' = ' + zahl(p) + ' %'], daten: { n, k } };
  }

  /* ---------- 2 Prozentwert ---------- */
  function prozentwert(level, lp, rng) {
    if (level === 1) {
      const i = rng.int(0, 5), G = rng.pick(waehle([80, 120, 150, 200, 240, 300, 400, 500, 640, 800, 1200], x => (i === 4 ? x >= 200 && x <= 800 : i < 3 || x <= 800))), p = rng.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 65, 70, 75].filter(x => G * x % 100 === 0 && (i !== 4 || x <= 35))), W = G * p / 100;
      return { key: G + 'v' + p, frage: T('pw.q1', { p }), text: T('pw.s1', { G: zahl(G), p }, i), antwort: { typ: 'zahl', wert: W }, falsch: [[rund(G / p), 'DURCH_PROZENT'], [G - W, 'REST'], [G - p, 'PROZENT_ABGEZOGEN'], [rund(W / 10), 'KOMMA']],
        h1: T('pw.h1.1', { e: zahl(G / 100) }), h2: T('pw.h2.1', { p, W: zahl(W) }), weg: [zahl(G) + ' : 100 · ' + p + ' = ' + zahl(W)], skizze: streifen({ grau: p, marken: [[p, p + ' %', '?', 'ges'], [100, '100 %', zahl(G)]] }, zahl(W)), daten: { G, p } };
    }
    if (level === 2) {
      const auf = rng.chance(0.4), i = rng.int(0, 3), [von, bis] = (auf ? [[60, 450], [40, 200], [60, 450], [40, 300]] : [[60, 450], [40, 250], [80, 600], [120, 800]])[i], G = rng.pick(waehle(PREISE, x => x >= von && x <= bis)), p = rng.pick([5, 10, 15, 20, 25, 30, 35, 40]), W = G * p / 100, v = auf ? G + W : G - W;
      return { key: G + (auf ? '+' : '-') + p, frage: T('pw.q2'), text: T(auf ? 'pw.s2.auf' : 'pw.s2.ab', { G: euro(G), p }, i), antwort: { typ: 'zahl', wert: v }, falsch: [[W, 'NUR_PROZENTWERT'], [auf ? G - W : G + W, 'FALSCHE_RICHTUNG'], [auf ? G + p : G - p, 'PROZENT_ABGEZOGEN']],
        h1: T('pw.h1.2', { p: auf ? 100 + p : 100 - p }), h2: T('pw.h2.2', { W: euro(W), v: euro(v) }), weg: [p + ' % von ' + euro(G) + ' = ' + euro(W), zahl(G) + (auf ? ' + ' : ' − ') + zahl(W) + ' = ' + zahl(v)], skizze: streifen({ max: Math.max(100, 100 + (auf ? p : 0)), grau: auf ? 100 + p : 100 - p, marken: [[100, '100 %', euro(G)], [auf ? 100 + p : 100 - p, (auf ? 100 + p : 100 - p) + ' %', '?', 'ges']] }, euro(v)), daten: { G, p: auf ? p : -p } };
    }
    for (;;) {
      const auf = rng.chance(0.4), i = rng.int(0, 1), [von, bis] = (auf ? [[120, 600], [60, 450]] : [[120, 800], [40, 400]])[i], G = rng.pick(waehle(PREISE, x => x >= von && x <= bis)), a = rng.pick([10, 20, 25, 30, 40]), b = rng.pick(auf ? [10, 20, 30] : [10, 20, 30, 50]), v1 = G * (1 - a / 100), v = rund(v1 * (auf ? 1 + b / 100 : 1 - b / 100));
      if (!Number.isInteger(rund(v * 10)) || !Number.isInteger(rund(v1 * 2))) continue;
      return { key: [G, a, b, auf].join(), frage: T('pw.q3'), text: T(auf ? 'pw.s3.auf' : 'pw.s3.ab', { G: euro(G), a, b }, i), antwort: { typ: 'zahl', wert: v }, falsch: [[rund(G * (1 - a / 100 + (auf ? b : -b) / 100)), 'PROZENTE_ADDIERT'], [rund(v1), 'NUR_ERSTER_SCHRITT']],
        h1: T('pw.h1.3'), h2: T('pw.h2.3', { v1: euro(v1), v: euro(v) }), weg: [zahl(G) + ' · ' + zahl(1 - a / 100) + ' = ' + zahl(v1), zahl(v1) + ' · ' + zahl(auf ? 1 + b / 100 : 1 - b / 100) + ' = ' + zahl(v)], ab: 'II', skizze: [U.streifen({ grau: 100 - a, marken: [[100 - a, 100 - a + ' %', '?', 'ges'], [100, '100 %', euro(G)]] }), U.streifen({ max: auf ? 100 + b : 100, grau: auf ? 100 + b : 100 - b, marken: [[100, '100 %', euro(v1)], [auf ? 100 + b : 100 - b, (auf ? 100 + b : 100 - b) + ' %', euro(v), 'ges']] })], daten: { G, a, b, auf } };
    }
  }

  /* ---------- 3 Prozentsatz ---------- */
  const PAARE = [[40, 50], [80, 100], [60, 75], [20, 25], [100, 125], [160, 200], [20, 50], [40, 100], [25, 40], [120, 150], [8, 10], [16, 20], [32, 40], [50, 80], [10, 16], [12, 15], [64, 80], [200, 250]];
  function prozentsatz(level, lp, rng) {
    if (level === 1) {
      const G = rng.pick([20, 25, 40, 50, 80, 120, 150, 200, 250, 400, 500]), p = rng.pick([4, 5, 8, 10, 12, 15, 16, 20, 24, 25, 30, 36, 40, 45, 60, 64, 75, 80, 85].filter(x => G * x % 100 === 0)), W = G * p / 100, i = rng.int(0, 4);
      return { key: W + '/' + G, frage: T('ps.q1', null, i), text: T('ps.s1', { W, G }, i), antwort: { typ: 'zahl', wert: p }, falsch: [[W, 'ANZAHL_STATT_PROZENT'], [100 - p, 'REST'], [rund(G / W), 'BRUCH_VERTAUSCHT']], h1: T('ps.h1.1'), h2: T('ps.h2.1', { W, G, p }), weg: [bruch(W, G) + ' = ' + bruch(p, 100) + ' = ' + p + ' %'], skizze: streifen({ grau: p, marken: [[p, '?', String(W), 'ges'], [100, '100 %', String(G)]] }, p + ' %'), daten: { W, G } };
    }
    if (level === 2) {
      const i = rng.int(0, 2), G = rng.pick(waehle([40, 50, 60, 80, 110, 120, 150, 200, 250, 300], x => i !== 1 || x <= 150)), p = rng.pick([5, 10, 15, 20, 25, 30, 40, 50].filter(x => G * x % 100 === 0)), auf = rng.chance(0.5), d = G * p / 100, N = auf ? G + d : G - d;
      return { key: G + '>' + N, frage: T(auf ? 'ps.q2.auf' : 'ps.q2.ab'), text: T(auf ? 'ps.s2.auf' : 'ps.s2.ab', { G: euro(G), N: euro(N) }, i), antwort: { typ: 'zahl', wert: p }, falsch: [[d, 'EURO_STATT_PROZENT'], [Math.round(N / G * 100), 'NEUER_ANTEIL'], [Math.round(d / N * 100), 'FALSCHER_GRUNDWERT']],
        h1: T('ps.h1.2'), h2: T('ps.h2.2', { d: euro(d), G: euro(G), p }), weg: [bruch(d, G) + ' = ' + p + ' %'], skizze: ['?', auf ? 100 + p + ' %' : 100 - p + ' %'].map(t => U.streifen({ max: auf ? 100 + p : 100, grau: auf ? 100 + p : 100 - p, marken: [[100, '100 %', euro(G)], [auf ? 100 + p : 100 - p, t, euro(N), 'ges']] })), daten: { d, G } };
    }
    const i = rng.int(0, 2), [a, b] = rng.pick(waehle(PAARE, x => i === 2 || x[0] >= 25)), teurer = rng.chance(0.5), d = b - a, G = teurer ? a : b, p = rund(d / G * 100);
    return { key: a + '|' + b + teurer, frage: T(teurer ? 'ps.q3.mehr' : 'ps.q3.weniger', null, i), text: T('ps.s3', { a: euro(a), b: euro(b) }, i), antwort: { typ: 'zahl', wert: p }, falsch: [[rund(d / (teurer ? b : a) * 100), 'FALSCHER_GRUNDWERT'], [d, 'EURO_STATT_PROZENT'], [rund((teurer ? b / a : a / b) * 100), 'NEUER_ANTEIL']],
      h1: T('ps.h1.3'), h2: T('ps.h2.3', { G: euro(G), d: euro(d), p: zahl(p) }), weg: [bruch(d, G) + ' = ' + zahl(p) + ' %'], ab: 'II', skizze: ['?', zahl(teurer ? 100 + p : 100 - p) + ' %'].map(t => U.streifen({ max: teurer ? 100 + p : 100, grau: teurer ? 100 + p : 100 - p, marken: [[100, '100 %', euro(G)], [teurer ? 100 + p : 100 - p, t, euro(teurer ? b : a), 'ges']] })), daten: { d, G } };
  }

  /* ---------- 4 Grundwert ---------- */
  function grundwert(level, lp, rng) {
    if (level < 3) {
      const i = rng.int(0, 4), [von, bis] = [[80, 600], [100, 3000], [150, 1500], [60, 2000], [40, 600]][i]; let p, G;
      do { p = rng.pick(level === 1 ? [10, 20, 25, 50] : [3, 4, 5, 6, 8, 12, 15, 30, 40, 60, 75]); G = level === 1 ? rng.int(3, 40) * 20 : rng.int(1, 30) * 100 / (p % 5 ? 1 : 2); } while (G < von || G > bis);
      const W = rund(G * p / 100);
      return { key: p + 'g' + W, frage: T('gw.q1', null, i), text: T('gw.s1', { W: zahl(W), p }, i), antwort: { typ: 'zahl', wert: G }, falsch: [[rund(W * p / 100), 'PROZENTWERT_BERECHNET'], [rund(W * p), 'MAL_STATT_DURCH'], [rund(G / 10), 'KOMMA'], [G - W, 'REST']],
        h1: T('gw.h1.1', { p }), h2: T('gw.h2.1', { p, e: zahl(W / p), W: zahl(W), G: zahl(G) }), weg: [zahl(W) + ' : ' + p + ' · 100 = ' + zahl(G)], skizze: streifen({ grau: p, marken: [[p, p + ' %', zahl(W)], [100, '100 %', '?', 'ges']] }, zahl(G)), daten: { W, p } };
    }
    for (;;) {
      const auf = rng.chance(0.5), i = rng.int(0, 2), [von, bis] = (auf ? [[80, 800], [120, 800], [40, 450]] : [[40, 300], [150, 800], [80, 800]])[i], G = rng.pick(waehle(PREISE.concat([90, 160, 180, 500]), x => x >= von && x <= bis)), p = rng.pick([5, 10, 15, 20, 25, 30, 40]), N = rund(G * (auf ? 1 + p / 100 : 1 - p / 100));
      if (!Number.isInteger(rund(N * 2))) continue;
      const f = auf ? 100 + p : 100 - p;
      return { key: G + (auf ? '+' : '-') + p, frage: T('gw.q3'), text: T(auf ? 'gw.s3.auf' : 'gw.s3.ab', { N: euro(N), p }, i), antwort: { typ: 'zahl', wert: G }, falsch: [[rund(N * (auf ? 1 - p / 100 : 1 + p / 100)), 'VOM_NEUEN_WERT'], [rund(N * (auf ? 1 + p / 100 : 1 - p / 100)), 'FALSCHE_RICHTUNG'], [auf ? N - p : N + p, 'PROZENT_ABGEZOGEN']],
        h1: T('gw.h1.3', { f }), h2: T('gw.h2.3', { N: euro(N), f, G: euro(G) }), weg: [zahl(N) + ' : ' + f + ' · 100 = ' + zahl(G)], ab: 'II', skizze: streifen({ max: Math.max(100, f), grau: f, marken: [[f, f + ' %', euro(N)], [100, '100 %', '?', 'ges']] }, euro(G)), daten: { N, f } };
    }
  }

  /* ---------- 5 Bruchteile von Größen ---------- */
  function bruchteil(level, lp, rng) {
    let z, n; do { n = rng.pick([3, 4, 5, 6, 7, 8, 9, 10, 12]); z = rng.int(level === 1 ? 1 : 2, n - 1); } while (U.ggt(z, n) > 1);
    const i = rng.int(0, 2), hoch = [[500, 120, 400], [500, 60, 600], [200, 400, 120]][level - 1][i]; let e; do e = rng.int(3, 25) * (rng.chance(0.3) ? 5 : 1); while (e * n > hoch);
    const G = e * n, W = e * z, b = bruch(z, n), d = { z, n }, st = (l, r, ges) => streifen({ felder: n, grau: z / n * 100, marken: [[z / n * 100, T('bt.teile', { z }), l, l === '?' ? 'ges' : ''], [100, T('bt.teile', { z: n }), r, r === '?' ? 'ges' : '']] }, ges);
    if (level === 1) return { key: b + G, frage: T('bt.q1', null, i), text: T('bt.s1', { b, G }, i), antwort: { typ: 'zahl', wert: W }, falsch: [[e, 'NUR_EIN_TEIL'], [G - W, 'REST'], [rund(G * n / z), 'BRUCH_VERTAUSCHT'], [rund(G / z), 'DURCH_ZAEHLER']], h1: T('bt.h1.1', { n, z }), h2: T('bt.h2.1', { n, e, z, W }), weg: [G + ' : ' + n + ' · ' + z + ' = ' + W], skizze: st('?', String(G), String(W)), daten: { ...d, v: z / n * G } };
    if (level === 2) return { key: b + G, frage: T('bt.q2', null, i), text: T('bt.s2', { b, G }, i), antwort: { typ: 'zahl', wert: G - W }, falsch: [[W, 'REST'], [e, 'NUR_EIN_TEIL'], [rund(G / z), 'DURCH_ZAEHLER']], h1: T('bt.h1.2'), h2: T('bt.h2.2', { b, W, G, v: G - W }), weg: [G + ' : ' + n + ' · ' + z + ' = ' + W, G + ' − ' + W + ' = ' + (G - W)], skizze: st('?', String(G), String(W)), daten: { ...d, v: (1 - z / n) * G } };
    return { key: b + W, frage: T('bt.q3', null, i), text: T('bt.s3', { b, W }, i), antwort: { typ: 'zahl', wert: G }, falsch: [[rund(W * z / n), 'PROZENTWERT_BERECHNET'], [W * n, 'NICHT_GETEILT'], [e, 'NUR_EIN_TEIL'], [G - W, 'REST']], h1: T('bt.h1.3', { z }), h2: T('bt.h2.3', { z, W, e, n, G }), weg: [W + ' : ' + z + ' · ' + n + ' = ' + G], ab: 'II', skizze: st(String(W), '?', String(G)), daten: { ...d, v: W / (z / n) } };
  }

  LA.app = { modes: { anteil: U.modus('anteil', anteil), prozentwert: U.modus('prozentwert', prozentwert, { fallen: { DURCH_PROZENT: 0.3, PROZENT_ABGEZOGEN: 0.3 } }), prozentsatz: U.modus('prozentsatz', prozentsatz), grundwert: U.modus('grundwert', grundwert, { fallen: { MAL_STATT_DURCH: 0.4 } }), bruchteil: U.modus('bruchteil', bruchteil, { fallen: { NUR_EIN_TEIL: 0.3 } }) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
