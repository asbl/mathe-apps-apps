/* S3 Zuordnungen und Dreisatz – proportional, antiproportional, Tabellen, Verhältnisse, Geschwindigkeit.
   Aufgabenbeschreibung nach core/components/uebung.js. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { zahl, euro, bruch, rund, ggt } = U;

  /** Dreisatz-Bild: Hilfe 1 mit „?“, Hilfe 2 mit Ergebnissen. werte: { MITTE, LOES } ersetzen die Platzhalter */
  const dreisatz = (kopf, zeilen, links, rechts, mitte, loesung) => [false, true].map(voll => U.dreisatz(kopf, zeilen.map(z => z.map(x => (x === 'MITTE' ? (voll ? mitte : '?') : x === 'LOES' ? (voll ? loesung : '?') : String(x)))), links, rechts.map(x => x.replace('LOES', voll ? loesung : '?'))));
  // Preis für eins je Sachverhalt (Eis, Rasenmähen, Karten, Bus, Stoff), damit die Beträge glaubwürdig bleiben
  const EINZEL = { 1: [[1, 1.5, 2], [8, 9, 10, 12, 12.5], [0.5, 1, 1.5, 2, 3], [2, 2.5, 3, 3.5], [4, 6, 7.5, 9, 12]], 2: [[1.2, 1.4, 1.6, 1.8], [8.4, 9.6, 10.5, 11.2, 13.5], [0.4, 0.6, 0.8, 1.2, 2.4], [1.8, 2.2, 2.4, 2.8, 3.2], [4.8, 6.4, 7.2, 8.6, 12.4]] };

  /* ---------- 1 Proportional ---------- */
  function proportional(level, lp, rng) {
    if (level === 3) {
      const V = rng.pick([600, 800, 1000, 1200, 1500, 2000]), r = rng.pick([10, 15, 20, 25, 30, 40]), voll = V / r;
      if (rng.chance(0.5)) {
        const t = rng.int(3, Math.max(4, Math.floor(voll * 0.7))), v = V - r * t;
        return { key: 'r' + V + r + t, frage: T('pr.q3.rest', { t }), text: T('pr.s3', { V: zahl(V), r }), antwort: { typ: 'zahl', wert: v }, falsch: [[r * t, 'NUR_VERLADEN'], [V - r, null], [V + r * t, 'FALSCHE_RICHTUNG']], h1: T('pr.h1.3'), h2: T('pr.h2.rest', { t, a: zahl(r * t), v: zahl(v) }), weg: [r + ' · ' + t + ' = ' + zahl(r * t), zahl(V) + ' − ' + zahl(r * t) + ' = ' + zahl(v)], ab: 'II', daten: { v } };
      }
      const p = rng.pick([20, 25, 50, 60, 75, 80, 90].filter(x => V * x / 100 % r === 0)) || 50, v = V * p / 100 / r;
      return { key: 'p' + V + r + p, frage: T('pr.q3.zeit', { p }), text: T('pr.s3', { V: zahl(V), r }), antwort: { typ: 'zahl', wert: v }, falsch: [[rund(V * (100 - p) / 100 / r), 'REST'], [rund(V / r), 'GANZE_MENGE'], [rund(V * p / 100), 'NUR_VERLADEN']], h1: T('pr.h1.3'), h2: T('pr.h2.zeit', { p, a: zahl(V * p / 100), v: zahl(v) }), weg: [p + ' % von ' + zahl(V) + ' = ' + zahl(V * p / 100), zahl(V * p / 100) + ' : ' + r + ' = ' + zahl(v)], ab: 'II', daten: { v } };
    }
    const gramm = level === 2 && rng.chance(0.4);
    let a, b, e; const i = rng.int(0, gramm ? 1 : 4);
    if (gramm) { const s = rng.pick([50, 100]); a = s * rng.int(2, 8); do b = s * rng.int(1, 12); while (a === b); e = rng.int(6, 24) / 10 / s; }
    else { a = rng.int(3, 12); do b = rng.int(2, 20); while (a === b); e = rng.pick(EINZEL[level][i]); }
    const A = rund(a * e), B = rund(b * e), rueck = level === 2 && rng.chance(0.5), art = gramm ? 'g' : 's', einh = rund(e * (gramm ? 100 : 1));
    if (rueck) return { key: 'z' + a + b + A, frage: T('pr.q.' + art + '.rueck', null, i), text: T('pr.t.' + art + '.rueck', { a, A: euro(A), B: euro(B) }, i), antwort: { typ: 'zahl', wert: b }, falsch: [[B, null], [rund(b * e * e), 'MAL_STATT_DURCH'], [rund(a + B - A), 'ADDITIV']], h1: T('pr.h1.rueck'), h2: T('pr.h2.rueck.' + art, { e: euro(einh), B: euro(B), v: b }), weg: [zahl(B) + ' : ' + zahl(einh) + (gramm ? ' · 100' : '') + ' = ' + b], form: 'rueck' + art, skizze: gramm ? dreisatz([T('ds.g'), T('ds.e')], [[a, euro(A)], [100, 'MITTE'], ['LOES', euro(B)]], [': ' + zahl(a / 100), ''], [': ' + zahl(a / 100), ''], euro(einh), String(b)) : dreisatz([T('ds.n'), T('ds.e')], [[a, euro(A)], [1, 'MITTE'], ['LOES', euro(B)]], [': ' + a, ''], [': ' + a, '· LOES'], euro(einh), String(b)), daten: { v: B / (A / a) } };
    return { key: 'v' + a + b + A, frage: T('pr.q.' + art, { b }, i), text: T('pr.t.' + art, { a, b, A: euro(A) }, i), antwort: { typ: 'zahl', wert: B }, falsch: [[gramm ? null : rund(A + b - a), 'ADDITIV'], [rund(e), 'NUR_EINS'], [rund(A * a / b), 'ANTIPROPORTIONAL'], [rund(A * b), 'NICHT_GETEILT']],
      h1: T('pr.h1.' + art), h2: T('pr.h2.' + art, { a, b, A: euro(A), e: euro(einh), v: euro(B) }), weg: [zahl(A) + ' : ' + a + ' · ' + b + ' = ' + zahl(B)], form: 'vor' + art, skizze: gramm ? dreisatz([T('ds.g'), T('ds.e')], [[a, euro(A)], [100, 'MITTE'], [b, 'LOES']], [': ' + zahl(a / 100), '· ' + zahl(b / 100)], [': ' + zahl(a / 100), '· ' + zahl(b / 100)], euro(einh), euro(B)) : dreisatz([T('ds.n'), T('ds.e')], [[a, euro(A)], [1, 'MITTE'], [b, 'LOES']], [': ' + a, '· ' + b], [': ' + a, '· ' + b], euro(einh), euro(B)), daten: { v: A / a * b } };
  }

  /* ---------- 2 Antiproportional ---------- */
  function antiproportional(level, lp, rng) {
    if (level === 2) {
      const i = rng.int(0, 4), [A, D, V] = [[8, 12, 24], [12, 30, 60], [12, 24, 40], [8, 24, 48], [8, 8, 16]][i];      // je Sachverhalt: höchste Anzahl, höchster Wert vorher und nachher
      let a, b, c; do { a = rng.int(2, A); b = rng.int(3, D); c = rng.int(2, A); } while (a === c || a * b % c || a * b / c > V || a * b / c < 2 || (i === 4 && (a * b < 16 || a * b > 32)));
      const v = a * b / c;
      return { key: a + '·' + b + ':' + c, frage: T('an.q2', null, i), text: T('an.s2', { a, b, c }, i), antwort: { typ: 'zahl', wert: v }, falsch: [[rund(b * c / a), 'PROPORTIONAL'], [b + a - c, 'ADDITIV'], [a * b, 'NUR_GESAMT']], h1: T('an.h1.2'), h2: T('an.h2.2', { G: a * b, c, v }), weg: [a + ' · ' + b + ' = ' + a * b, a * b + ' : ' + c + ' = ' + v], skizze: dreisatz([T('ds.anti.x', null, i), T('ds.anti.y', null, i)], [[a, b], [1, 'MITTE'], [c, 'LOES']], [': ' + a, '· ' + c], ['· ' + a, ': ' + c], String(a * b), String(v)), daten: { v: a * b / c } };
    }
    let a, b, k, t; do { a = rng.int(2, 6); b = rng.int(4, 14); k = rng.int(2, 4); t = rng.int(2, 15); } while (k * a * b % t || k * a * b / t > 24 || k * a * b / t < 2 || t === b);
    const v = k * a * b / t, i = rng.int(0, 2);
    return { key: [a, b, k, t].join(), frage: T('an.q3', null, i), text: T('an.s3', { a, b, k, t }, i), antwort: { typ: 'zahl', wert: v }, falsch: [[rund(a * b / t), 'MENGE_VERGESSEN'], [rund(k * a * t / b), 'PROPORTIONAL'], [k * a * b, 'NUR_GESAMT'], [k * a, 'ZEIT_VERGESSEN']], h1: T('an.h1.3'), h2: T('an.h2.3', { G: a * b, k, H: k * a * b, t, v }), weg: [a + ' · ' + b + ' = ' + a * b, k + ' · ' + a * b + ' : ' + t + ' = ' + v], ab: 'II', skizze: dreisatz([T('ds.zeit', null, i), T('ds.wer', null, i)], [[k * b, a], [1, 'MITTE'], [t, 'LOES']], [': ' + k * b, '· ' + t], ['· ' + k * b, ': ' + t], String(k * a * b), String(v)), daten: { v: k * a * b / t } };
  }

  /* ---------- 3 Tabellen ergänzen ---------- */
  function tabelle(level, lp, rng) {
    const anti = level === 3 || (level === 2 && rng.chance(0.5)), i = rng.int(0, 3);
    let x1, x2, x3, y;
    if (anti) { const P = rng.pick([[60, 72, 120], [60, 72, 120, 180, 240, 300, 360], [120, 180, 240, 300, 360], [60, 72, 120, 180, 240]][i]), t = (i === 2 ? [4, 5, 6, 8, 9, 10, 12, 15, 18, 20] : [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]).filter(d => P % d === 0 || (level === 3 && i % 3 && Number.isInteger(P / d * 10))); /* Murmeln und Stühle nur ganzzahlig */ [x1, x2, x3] = rng.shuffle(t); y = x => rund(P / x); }
    else { const e = rng.pick(level === 1 ? [[0.5, 1, 1.5, 2, 2.5], [1, 1.5, 2], [2, 3, 5, 8], [4, 6, 9, 12]][i] : [[0.4, 0.8, 1.2, 1.6], [0.8, 1.2, 1.6, 1.8, 2.2], [2.5, 3.2, 4.5, 6.4], [4.5, 6.4, 8.2, 9.6]][i]); [x1, x2, x3] = rng.shuffle([2, 3, 4, 5, 6, 8, 10, 12, 15]); y = x => rund(e * x); }
    const oben = level > 1 && rng.chance(0.5), v = oben ? x3 : y(x3), z = (name, l) => [name].concat(l.map(w => (typeof w === 'number' ? zahl(w) : w)));
    const andere = oben ? (anti ? x1 * y(x3) / y(x1) : x1 * y(x1) / y(x3)) : (anti ? y(x1) * x3 / x1 : y(x1) * x1 / x3);
    const A = anti ? 'anti' : 'prop';
    return { key: [A, x1, x2, x3, y(x1), oben].join(), frage: T('ta.q'), text: T('ta.s.' + A, null, i), tabelle: [z(T('ta.x.' + A, null, i), [x1, x2, oben ? '?' : x3]), z(T('ta.y.' + A, null, i), [y(x1), y(x2), oben ? y(x3) : '?'])], antwort: { typ: 'zahl', wert: v }, falsch: [[rund(andere), 'TYP_VERWECHSELT'], [rund(oben ? x2 + y(x3) - y(x2) : y(x2) + x3 - x2), 'ADDITIV']],
      h1: T('ta.h1.' + A), h2: T('ta.h2.' + A, { P: zahl(x1 * y(x1)), e: zahl(y(1)), v: zahl(v) }), weg: anti ? [zahl(x1) + ' · ' + zahl(y(x1)) + ' = ' + zahl(x1 * y(x1)), zahl(x1 * y(x1)) + ' : ' + zahl(oben ? y(x3) : x3) + ' = ' + zahl(v)] : [zahl(y(x1)) + ' : ' + x1 + ' = ' + zahl(y(1)), oben ? zahl(y(x3)) + ' : ' + zahl(y(1)) + ' = ' + v : x3 + ' · ' + zahl(y(1)) + ' = ' + zahl(v)], ab: level === 1 ? 'I' : 'II', form: A + oben, skizze: (([kx, ky], [p, q, r]) => (anti ? dreisatz([kx, ky], [[zahl(p), zahl(q)], [1, 'MITTE'], [zahl(r), 'LOES']], [': ' + zahl(p), '· ' + zahl(r)], ['· ' + zahl(p), ': ' + zahl(r)], zahl(p * q), zahl(v)) : dreisatz([kx, ky], oben ? [[p, zahl(q)], [1, 'MITTE'], ['LOES', zahl(r)]] : [[p, zahl(q)], [1, 'MITTE'], [r, 'LOES']], [': ' + p, oben ? '' : '· ' + r], [': ' + p, oben ? '· LOES' : '· ' + r], zahl(y(1)), zahl(v))))(anti && oben ? [T('ta.y.' + A, null, i), T('ta.x.' + A, null, i)] : [T('ta.x.' + A, null, i), T('ta.y.' + A, null, i)], anti && oben ? [y(x1), x1, y(x3)] : [x1, y(x1), oben ? y(x3) : x3]), daten: { anti, x1, y1: y(x1), x3: oben ? null : x3, y3: oben ? y(x3) : null } };
  }

  /* ---------- 4 Art erkennen ---------- */
  function erkennen(level, lp, rng) {
    const art = rng.pick(['prop', 'anti', 'keine']), wahl = ['prop', 'anti', 'keine'].map(a => T('er.' + a)), v = T('er.' + art);
    const falsch = ['prop', 'anti', 'keine'].filter(a => a !== art).map(a => [T('er.' + a), art === 'keine' ? 'KEINE_ZUORDNUNGSART' : 'TYP_VERWECHSELT']);
    if (level === 1) { const i = rng.int(0, 5), s = T('er.s.' + art, null, i); return { key: art + i, frage: T('er.q'), text: s, antwort: { typ: 'wahl', wert: v, liste: wahl }, falsch, h1: T('er.h1.1'), h2: T('er.h2.' + art), form: art, daten: { art } }; }
    let xs, ys; const k = rng.int(2, 9);
    if (art === 'prop') { xs = rng.pick([[2, 4, 5], [1, 3, 6], [2, 3, 8]]); ys = xs.map(x => rund(x * k / 2)); }
    else if (art === 'anti') { xs = rng.pick([[2, 4, 8], [2, 3, 6], [3, 4, 12], [2, 5, 10]]); const P = xs.reduce((a, b) => a * b / ggt(a, b)) * k; ys = xs.map(x => P / x); }
    else { xs = rng.pick([[2, 4, 6], [1, 2, 5], [3, 6, 9]]); const c = rng.int(3, 12); ys = rng.chance(0.5) ? xs.map(x => k * x + c) : xs.map(x => 9 * k + c - x); }
    return { key: art + ys, frage: T('er.q'), tabelle: [['x', ...xs.map(zahl)], ['y', ...ys.map(zahl)]], antwort: { typ: 'wahl', wert: v, liste: wahl }, falsch, h1: T('er.h1.2'), h2: T('er.h2t.' + art), weg: [xs.map((x, i) => zahl(ys[i]) + ' : ' + x + ' = ' + (Number.isInteger(rund(ys[i] / x * 10)) ? '' : '≈ ') + zahl(Math.round(ys[i] / x * 10) / 10)).join(', '), xs.map((x, i) => x + ' · ' + zahl(ys[i]) + ' = ' + zahl(x * ys[i])).join(', ')], ab: 'II', form: art, daten: { xs, ys } };
  }

  /* ---------- 5 Verhältnisse ---------- */
  function verhaeltnis(level, lp, rng) {
    let a, b; do { a = rng.int(2, 9); b = rng.int(1, 9); } while (ggt(a, b) > 1 || a <= b);
    const k = rng.int(3, level === 2 ? 15 : 12);
    /** Streifen aus a + b gleichen Teilen; l, r: Mengen der beiden Seiten, ganz: alles zusammen */
    const teile = (l, r, ganz, ges) => ['?', String(ges)].map(t => { const w = x => (x === '?' ? t : String(x)), g = a / (a + b) * 100, st = x => (x === '?' ? 'ges' : ''); return U.streifen({ mittig: true, felder: a + b, grau: g, marken: [[g / 2, T('ve.teile', { n: a }), w(l), st(l)], [g + (100 - g) / 2, T('ve.teile', { n: b }), w(r), st(r)]].concat(ganz === '' ? [] : [[100, T('ve.alle', { n: a + b }), w(ganz), st(ganz)]]) }); });
    if (level === 2) {
      const i = rng.int(0, 2), r = rng.chance(0.5), geg = r ? a * k : b * k, v = r ? b * k : a * k;
      return { key: [a, b, k, r].join(), frage: T(r ? 've.q2.b' : 've.q2.a', null, i), text: T(r ? 've.s2.a' : 've.s2.b', { a, b, geg }, i), antwort: { typ: 'zahl', wert: v }, falsch: [[rund(geg * (r ? a / b : b / a)), 'VERHAELTNIS_UMGEKEHRT'], [r ? geg - (a - b) : geg + (a - b), 'ADDITIV'], [rund(geg * (r ? b : a) / (a + b)), 'ANTEIL_STATT_VERHAELTNIS']], h1: T('ve.h1.2', { t: r ? a : b }), h2: T('ve.h2.2', { t: r ? a : b, geg, k, u: r ? b : a, v }), weg: [geg + ' : ' + (r ? a : b) + ' = ' + k, (r ? b : a) + ' · ' + k + ' = ' + v], skizze: teile(r ? geg : '?', r ? '?' : geg, '', v), daten: { v: geg * (r ? b / a : a / b) } };
    }
    const G = (a + b) * k, i = rng.int(0, 2), r = rng.chance(0.5), v = r ? a * k : G;
    if (r) return { key: ['t', a, b, k].join(), frage: T('ve.q3.teil', null, i), text: T('ve.s3.teil', { a, b, G }, i), antwort: { typ: 'zahl', wert: v }, falsch: [[b * k, 'ANDERER_TEIL'], [rund(G / a), null], [rund(G * b / a), 'ANTEIL_STATT_VERHAELTNIS'], [G - b, 'ADDITIV']], h1: T('ve.h1.3', { s: a + b }), h2: T('ve.h2.teil', { s: a + b, k, a, v }), weg: [G + ' : ' + (a + b) + ' = ' + k, a + ' · ' + k + ' = ' + v], ab: 'II', skizze: teile('?', '', G, v), daten: { v: G * a / (a + b) } };
    return { key: ['g', a, b, k].join(), frage: T('ve.q3.ganz', null, i), text: T('ve.s3.ganz', { a, b, A: a * k }, i), antwort: { typ: 'zahl', wert: G }, falsch: [[b * k, 'ANDERER_TEIL'], [a * k + b, 'ADDITIV'], [rund(a * k * a / b), 'VERHAELTNIS_UMGEKEHRT']], h1: T('ve.h1.3', { s: a + b }), h2: T('ve.h2.ganz', { a, A: a * k, k, s: a + b, v: G }), weg: [a * k + ' : ' + a + ' = ' + k, (a + b) + ' · ' + k + ' = ' + G], ab: 'II', skizze: teile(a * k, '', '?', G), daten: { v: a * k * (a + b) / a } };
  }

  /* ---------- 6 Geschwindigkeit ---------- */
  function tempo(level, lp, rng) {
    if (level === 2) {
      const min = rng.pick([10, 12, 15, 20, 30, 40, 45]), v = rng.pick([3, 4, 5, 6, 12, 15, 18, 24, 60, 72, 90].filter(x => Number.isInteger(rund(x * min / 60 * 10)))), s = rund(v * min / 60), i = v <= 6 ? 0 : v <= 24 ? 1 : 2;
      return { key: s + '/' + min, frage: T('te.q2'), text: T('te.s2', { s: zahl(s), min }, i), antwort: { typ: 'zahl', wert: v }, falsch: [[rund(s * min), 'MAL_MINUTEN'], [rund(s / min), 'PRO_MINUTE'], [rund(min / s), 'MINUTEN_PRO_KM'], [rund(s / (min / 100)), 'MINUTEN_ALS_DEZIMAL']], h1: T('te.h1.2'), h2: T('te.h2.2', { min, s: zahl(s), v }), weg: [zahl(s) + ' : ' + min + ' · 60 = ' + v], skizze: (q => dreisatz(['min', 'km'], [[min, zahl(s)], [q, 'MITTE'], [60, 'LOES']], [': ' + min / q, '· ' + 60 / q], [': ' + min / q, '· ' + 60 / q], zahl(rund(s * q / min)), zahl(v)))(ggt(min, 60) === min ? min / (min % 2 ? 5 : 2) : ggt(min, 60)), daten: { v: s / (min / 60) } };
    }
    const [z, n] = rng.pick([[2, 3], [3, 4], [1, 2], [4, 5], [3, 5], [4, 3], [3, 2], [5, 4], [2, 1]]), k = rng.int(3, 12), t = z * k, v = n * k, i = z < n ? rng.int(0, 1) : 1;
    return { key: [z, n, k].join(), frage: T('te.q3'), text: T('te.s3', { t, b: bruch(z, n) }, i).replace('\\f{2}{1}', '2'), antwort: { typ: 'zahl', wert: v }, falsch: [[rund(t * z / n), 'PROPORTIONAL'], [t, null]], h1: T(z < n ? 'te.h1.3.lang' : 'te.h1.3.kurz'), h2: T('te.h2.3', { t, b: bruch(z, n), kb: bruch(n, z), v }).replace('2/1', '2'), weg: [t + ' · ' + bruch(n, z) + ' = ' + v], ab: 'II', daten: { v: t * n / z } };
  }

  LA.app = { modes: { proportional: U.modus('proportional', proportional, { fallen: { ADDITIV: 0.2, REST: 0.3 } }), antiproportional: U.modus('antiproportional', antiproportional, { fallen: { ADDITIV: 0.2 } }), tabelle: U.modus('tabelle', tabelle, { fallen: { ADDITIV: 0.2 } }), erkennen: U.modus('erkennen', erkennen), verhaeltnis: U.modus('verhaeltnis', verhaeltnis), tempo: U.modus('tempo', tempo) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
