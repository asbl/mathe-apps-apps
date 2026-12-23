/* S6 Terme, Gleichungen und Zahlenfolgen – einsetzen, rückwärts rechnen, Zahlenfolgen, Terme aufstellen, Terme zu Figuren.
   Aufgabenbeschreibung nach core/components/uebung.js. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { zahl, klammer, rund, svg } = U;
  /** Faktor vor einer Variablen: 1x → x, −1x → −x */
  const vor = (a, x) => (a === 1 ? x : a === -1 ? '−' + x : zahl(a) + x);
  const pm = b => (b < 0 ? ' − ' : ' + ') + zahl(Math.abs(b));

  /* ---------- Terme mit zwei Variablen (Stufe 3) ---------- */
  const ZWEI = [
    { t: 'x · y − y', f: (x, y) => x * y - y, e: (x, y) => klammer(x) + ' · ' + klammer(y) + ' − ' + klammer(y) },
    { t: '(x − y) · y', f: (x, y) => (x - y) * y, e: (x, y) => '(' + zahl(x) + ' − ' + klammer(y) + ') · ' + klammer(y) },
    { t: 'x · (x + y)', f: (x, y) => x * (x + y), e: (x, y) => klammer(x) + ' · (' + zahl(x) + ' + ' + klammer(y) + ')' },
    { t: '3x − 2y', f: (x, y) => 3 * x - 2 * y, e: (x, y) => '3 · ' + klammer(x) + ' − 2 · ' + klammer(y) },
    { t: 'x − 5y', f: (x, y) => x - 5 * y, e: (x, y) => zahl(x) + ' − 5 · ' + klammer(y) },
    { t: 'x^{2} + y', f: (x, y) => x * x + y, e: (x, y) => klammer(x) + '^{2} + ' + klammer(y) },
    { t: '−(x − 2y)', f: (x, y) => -(x - 2 * y), e: (x, y) => '−(' + zahl(x) + ' − 2 · ' + klammer(y) + ')' }
  ];

  /* ---------- 1 Einsetzen ---------- */
  function einsetzen(level, lp, rng) {
    if (level === 3) {
      const F = rng.pick(ZWEI); let x, y; do { x = rng.int(-6, 9); y = rng.int(-7, 8); } while (!x || !y || (x > 0 && y > 0) || x === y || Math.abs(x) === 1);
      const v = F.f(x, y);
      return { key: F.t + x + ',' + y, frage: T('ei.q'), term: F.t, text: T('ei.s2', { x: zahl(x), y: zahl(y) }), antwort: { typ: 'zahl', wert: v, vz: true, komma: false }, falsch: [[-v, 'VORZEICHEN'], [F.f(x, -y), 'MINUS_VERLOREN'], [F.f(-x, y), 'MINUS_VERLOREN'], [F.f(y, x), 'VARIABLEN_VERTAUSCHT']], h1: T('ei.h1.3'), h2: T('ei.h2', { v: zahl(v) }), weg: [F.e(x, y) + ' = ' + zahl(v)], ab: 'II', daten: { t: F.t, x, y } };
    }
    const kl = rng.chance(level === 1 ? 0.4 : 0.6), a = rng.int(2, 6), b = rng.int(1, 12), minus = rng.chance(0.5) ? -1 : 1; let x = rng.int(1, 15);
    if (level === 2 && rng.chance(0.6)) x = -rng.int(2, 9); else if (level === 1 && minus < 0) x = b + rng.int(1, 9);
    const v = kl ? a * (x + minus * b) : a * x + minus * b, t = kl ? a + ' · (x' + pm(minus * b) + ')' : a + ' · x' + pm(minus * b);
    return { key: t + x, frage: T('ei.q'), text: T('ei.s1', { x: zahl(x) }), term: t, antwort: { typ: 'zahl', wert: v, vz: level > 1, komma: false }, falsch: [[kl ? a * x + minus * b : a * (x + minus * b), kl ? 'KLAMMER_IGNORIERT' : 'KLAMMER_ERFUNDEN'], [-v, 'VORZEICHEN'], [level > 1 && x < 0 ? (kl ? a * (-x + minus * b) : -a * x + minus * b) : null, 'MINUS_VERLOREN'], [a + x + minus * b, 'MAL_ALS_PLUS']],
      h1: T(kl ? 'ei.h1.klammer' : 'ei.h1.punkt'), h2: T('ei.h2', { v: zahl(v) }), weg: [kl ? a + ' · (' + zahl(x) + pm(minus * b) + ')' : a + ' · ' + klammer(x) + pm(minus * b), '= ' + (kl ? a + ' · ' + klammer(x + minus * b) : zahl(a * x) + pm(minus * b)) + ' = ' + zahl(v)], daten: { t, x } };
  }

  /* ---------- 2 Rückwärts rechnen ---------- */
  function rueckwaerts(level, lp, rng) {
    if (level < 3) {
      const kl = level === 2 && rng.chance(0.6), a = rng.int(2, 6), b = rng.int(1, 12) * (rng.chance(0.5) ? -1 : 1), x = level === 1 ? rng.int(Math.max(1, 1 - b), 16) : rng.int(-8, 12), c = kl ? a * (x + b) : a * x + b, t = kl ? a + ' · (x' + pm(b) + ')' : a + ' · x' + pm(b);
      return { key: t + c, frage: T('ru.q'), term: t + ' = ' + zahl(c), antwort: { typ: 'zahl', wert: x, vz: level > 1, komma: false }, falsch: [[kl ? a * c + b : a * (c + b), 'VORWAERTS'], [rund(kl ? c / a + b : (c + b) / a), 'FALSCHE_UMKEHR'], [rund(kl ? (c - b) / a : c / a - b), 'REIHENFOLGE'], [-x, 'VORZEICHEN']],
        h1: T(kl ? 'ru.h1.klammer' : 'ru.h1.punkt'), h2: T('ru.h2', { x: zahl(x) }), weg: kl ? [zahl(c) + ' : ' + a + ' = ' + zahl(c / a), zahl(c / a) + pm(-b) + ' = ' + zahl(x)] : [zahl(c) + pm(-b) + ' = ' + zahl(c - b), zahl(c - b) + ' : ' + a + ' = ' + zahl(x)], daten: { t, c } };
    }
    const F = rng.pick([{ t: '2x − y', a: 2, b: -1 }, { t: '3x + y', a: 3, b: 1 }, { t: '7x − 4y', a: 7, b: -4 }, { t: '2x + 5y', a: 2, b: 5 }, { t: 'x − 3y', a: 1, b: -3 }, { t: '4x − 3y', a: 4, b: -3 }]), x = rng.int(-6, 9), y = rng.pick([-7, -5, -4, -3, -2, 2, 3, 4, 5]), c = F.a * x + F.b * y;
    return { key: F.t + x + ',' + y, frage: T('ru.q'), text: T('ru.s', { y: zahl(y) }), term: F.t + ' = ' + zahl(c), antwort: { typ: 'zahl', wert: x, vz: true, komma: false }, falsch: [[rund((c + F.b * y) / F.a), 'FALSCHE_UMKEHR'], [c - F.b * y, 'TEILEN_VERGESSEN'], [-x, 'VORZEICHEN']], h1: T('ru.h1.3'), h2: T('ru.h2', { x: zahl(x) }),
      weg: [vor(F.a, 'x') + pm(F.b * y) + ' = ' + zahl(c), vor(F.a, 'x') + ' = ' + zahl(c - F.b * y), 'x = ' + zahl(x)].filter((z, i) => i !== 1 || F.a !== 1), ab: 'II', daten: { a: F.a, b: F.b, y, c } };
  }

  /* ---------- 3 Zahlenfolgen ---------- */
  function folgen(level, lp, rng) {
    const n = 7, f = []; let art, regel, regel2 = '', start;
    if (level === 1) { const d = rng.pick([3, 4, 6, 7, 8, 9, 11, 12, 15]) * (rng.chance(0.3) ? -1 : 1) / (rng.chance(0.25) ? 2 : 1); start = d < 0 ? rng.int(8, 15) * Math.ceil(-d) : rng.int(1, 40); for (let i = 0; i < n; i++) f.push(rund(start + i * d)); art = 'gleich'; regel = (d < 0 ? '− ' : '+ ') + zahl(Math.abs(d)); }
    else if (level === 2) {
      art = rng.pick(['wechsel', 'wechsel', 'wachsend']);
      if (art === 'wechsel') { let a, b; do { a = rng.int(2, 9); b = -rng.int(1, 8); } while (a + b === 0); if (rng.chance(0.3)) [a, b] = [b, a]; start = rng.int(8, 25); f.push(start); for (let i = 1; i < n; i++) f.push(f[i - 1] + (i % 2 ? a : b)); regel = (a < 0 ? '− ' : '+ ') + Math.abs(a); regel2 = (b < 0 ? '− ' : '+ ') + Math.abs(b); }
      else { const d = rng.int(1, 4), s = rng.int(1, 3); f.push(rng.int(1, 12)); for (let i = 1; i < n; i++) f.push(f[i - 1] + d + s * (i - 1)); regel = '+ ' + d; regel2 = '+ ' + (d + s); }
    } else {
      art = rng.pick(['mal', 'malplus', 'malplus']);
      if (art === 'mal') { const q = rng.pick([2, 3, -2, 0.5, -3]); f.push(q === 0.5 ? 64 * rng.int(1, 5) : rng.pick([1, 2, 3, 4, 5, -2, -3])); for (let i = 1; i < n; i++) f.push(f[i - 1] * q); regel = '· ' + klammer(q); }
      else { let q, a, z; do { q = rng.pick([2, 3]); a = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5]); z = rng.int(2, 9); } while (z * q + a <= z); f.push(z); for (let i = 1; i < n; i++) f.push(i % 2 ? f[i - 1] * q : f[i - 1] + a); regel = '· ' + q; regel2 = (a < 0 ? '− ' : '+ ') + Math.abs(a); }
    }
    const i = level === 1 ? rng.int(1, n - 1) : rng.pick([0, 2, 3, 4, 5, 6].filter(x => !(art === 'wachsend' && x === 0))), v = f[i], liste = f.map((x, k) => (k === i ? '☐' : zahl(x))).join(';  '), nachbar = i ? f[i - 1] : f[1], schritt = i > 1 ? f[i - 1] - f[i - 2] : i === 0 ? f[1] - f[2] : null;
    return { key: f.join() + '#' + i, frage: T('fo.q'), term: liste, antwort: { typ: 'zahl', wert: v, vz: true }, falsch: [[level > 1 && schritt != null ? nachbar + schritt : null, 'NUR_LETZTER_SCHRITT'], [-v, 'VORZEICHEN'], [i && i < n - 1 ? rund((f[i - 1] + f[i + 1]) / 2) : null, 'MITTE_GENOMMEN'], [i === 0 ? rund(2 * f[1] - f[0]) : null, 'FALSCHE_RICHTUNG']],
      h1: T(level === 1 ? 'fo.h1.1' : 'fo.h1.2'), h2: T(regel2 ? (art === 'wachsend' ? 'fo.h2.wachsend' : 'fo.h2.wechsel') : 'fo.h2.gleich', { r: regel, s: regel2, v: zahl(v) }), weg: [f.map(zahl).join(';  ')], ab: level === 1 ? 'I' : 'II', daten: { f, i } };
  }

  /* ---------- 4 Terme aufstellen ---------- */
  // [Text, richtig, [Ablenker, Fehlercode] …]; k und b werden je Aufgabe gezogen
  const S = { 2: 'Doppelte', 3: 'Dreifache', 4: 'Vierfache', 5: 'Fünffache', 6: 'Sechsfache' };
  const SAETZE = {
    2: (k, b) => [
      ['minus', k + 'x − ' + b, [[k + ' · (x − ' + b + ')', 'KLAMMER_GESETZT'], [b + ' − ' + k + 'x', 'REIHENFOLGE_TERM'], ['x + ' + k + ' − ' + b, 'MAL_ALS_PLUS']]],
      ['plus', k + 'x + ' + b, [[k + ' · (x + ' + b + ')', 'KLAMMER_GESETZT'], ['x + ' + k + ' + ' + b, 'MAL_ALS_PLUS'], ['x^{' + k + '} + ' + b, 'MAL_ALS_POTENZ']]],
      ['summe', k + ' · (x + ' + b + ')', [[k + 'x + ' + b, 'KLAMMER_VERGESSEN'], ['x + ' + k * b, 'KLAMMER_VERGESSEN'], ['x + ' + b + ' + ' + k, 'MAL_ALS_PLUS']]],
      ['differenz', k + ' · (x − ' + b + ')', [[k + 'x − ' + b, 'KLAMMER_VERGESSEN'], [k + ' · (' + b + ' − x)', 'REIHENFOLGE_TERM'], ['x − ' + k * b, 'KLAMMER_VERGESSEN']]],
      ['von', b + ' − ' + k + 'x', [[k + 'x − ' + b, 'REIHENFOLGE_TERM'], [k + ' · (' + b + ' − x)', 'KLAMMER_GESETZT'], [b + ' − x − ' + k, 'MAL_ALS_PLUS']]]
    ],
    3: (k, b) => [
      ['quadratmal', k + 'x^{2}', [['(' + k + 'x)^{2}', 'QUADRAT_REICHWEITE'], ['2 · ' + k + 'x', 'QUADRAT_VERDOPPELT'], [k + ' + x^{2}', 'MAL_ALS_PLUS']]],
      ['malquadrat', '(' + k + 'x)^{2}', [[k + 'x^{2}', 'QUADRAT_REICHWEITE'], ['2 · ' + k + 'x', 'QUADRAT_VERDOPPELT'], [k * k + 'x', 'QUADRAT_REICHWEITE']]],
      ['malquadratdiff', k + ' · (x − ' + b + ')^{2}', [[k + 'x^{2} − ' + b, 'KLAMMER_VERGESSEN'], ['(' + k + 'x − ' + b + ')^{2}', 'QUADRAT_REICHWEITE'], [k + ' · (x^{2} − ' + b + ')', 'QUADRAT_REICHWEITE']]],
      ['quadratsumme', '(x + ' + b + ')^{2}', [['x^{2} + ' + b, 'QUADRAT_REICHWEITE'], ['2 · (x + ' + b + ')', 'QUADRAT_VERDOPPELT'], ['x^{2} + ' + b + '^{2}', 'QUADRAT_REICHWEITE']]],
      ['prozentweniger', '(x + ' + b * 10 + ') · 0,8', [['x + ' + b * 10 + ' · 0,8', 'KLAMMER_VERGESSEN'], ['(x + ' + b * 10 + ') · 0,2', 'PROZENT_FAKTOR'], ['(x + ' + b * 10 + ') · 1,2', 'PROZENT_FAKTOR']]],
      ['haelfte', 'x : 2 + ' + k + 'x', [['(x + ' + k + 'x) : 2', 'KLAMMER_GESETZT'], ['x : 2 + ' + k, 'VARIABLE_VERGESSEN'], ['2x + ' + k + 'x', 'HAELFTE_VERDOPPELT']]]
    ]
  };
  function aufstellen(level, lp, rng) {
    const k = rng.int(3, 6), b = rng.int(2, 12), [id, v, falsch] = rng.pick(SAETZE[level](k, b));
    return { key: id + k + ',' + b, frage: T('au.q'), text: T('au.s.' + id, { K: S[k], k, b, z: b * 10 }), antwort: { typ: 'wahl', wert: v }, falsch, h1: T('au.h1'), h2: T('au.h2', { v }), weg: [v], ab: 'II', daten: { id, k, b } };
  }

  /* ---------- 5 Terme zu Figuren ---------- */
  function figur(level, lp, rng) {
    const n = (a, x) => vor(a, x || 'a'); let b, ho, eck, W, H;
    do { b = rng.int(2, 5); ho = rng.int(2, 4); } while (b === ho && level === 2);
    if (level === 2) {      // Rechteck k·a mal m·a
      const flaeche = rng.chance(0.5), A = n(b * ho) + '^{2}', Ut = n(2 * (b + ho)); W = b * 62; H = ho * 50;
      const bild = svg(W + 100, H + 60, U.vieleck([[20, 20], [20 + W, 20], [20 + W, 20 + H], [20, 20 + H]]) + U.schrift(20 + W / 2, H + 42, n(b)) + U.schrift(20 + W + 26, 20 + H / 2, n(ho)), T('fi.bild'));
      return { key: ['r', b, ho, flaeche].join(), frage: T(flaeche ? 'fi.q.A' : 'fi.q.U'), bild, antwort: { typ: 'wahl', wert: flaeche ? A : Ut }, falsch: flaeche ? [[n(b * ho), 'QUADRAT_FEHLT'], [Ut, 'UMFANG_FLAECHE'], [n(b + ho) + '^{2}', 'ADDIERT_STATT_MAL']] : [[n(b + ho), 'HALBER_UMFANG'], [A, 'UMFANG_FLAECHE'], [n(2 * (b + ho)) + '^{2}', 'QUADRAT_ZU_VIEL']],
        h1: T(flaeche ? 'fi.h1.A' : 'fi.h1.U'), h2: T('fi.h2', { v: flaeche ? A : Ut }), weg: [flaeche ? n(b) + ' · ' + n(ho) + ' = ' + A : '2 · ' + n(b) + ' + 2 · ' + n(ho) + ' = ' + Ut], daten: { b, h: ho, p: 0, q: 0, flaeche } };
    }
    b = rng.int(3, 5); ho = rng.int(2, 4); const p = rng.int(1, b - 1), q = rng.int(1, ho - 1), flaeche = rng.chance(0.5), k = 58; W = b * k; H = ho * k;      // Ecke p·a mal q·a oben rechts entfernt
    eck = [[34, 20], [34 + W - p * k, 20], [34 + W - p * k, 20 + q * k], [34 + W, 20 + q * k], [34 + W, 20 + H], [34, 20 + H]];
    const A = b * ho - p * q, um = 2 * (b + ho), vA = n(A) + '^{2}', vU = n(um);
    const bild = svg(W + 110, H + 60, U.vieleck(eck) + U.schrift(34 + W / 2, H + 42, n(b)) + U.schrift(14, 20 + H / 2, n(ho)) + U.schrift(34 + W - p * k / 2, 20 + q * k - 14, n(p)) + U.schrift(34 + W - p * k + 20, 20 + q * k / 2 - (q === 1 ? 12 : 0), n(q)), T('fi.bild'));
    return { key: ['l', b, ho, p, q, flaeche].join(), frage: T(flaeche ? 'fi.q.A' : 'fi.q.U'), bild, antwort: { typ: 'wahl', wert: flaeche ? vA : vU }, falsch: flaeche ? [[n(b * ho) + '^{2}', 'ECKE_VERGESSEN'], [n(A), 'QUADRAT_FEHLT'], [vU, 'UMFANG_FLAECHE'], [n(b * ho + p * q) + '^{2}', 'ECKE_ADDIERT']] : [[n(um - p - q), 'SEITEN_FEHLEN'], [n(b + ho + p + q), 'SEITEN_FEHLEN'], [n(um) + '^{2}', 'QUADRAT_ZU_VIEL'], [vA, 'UMFANG_FLAECHE']],
      h1: T(flaeche ? 'fi.h1.Aecke' : 'fi.h1.Uecke'), h2: T('fi.h2', { v: flaeche ? vA : vU }), weg: [flaeche ? n(b) + ' · ' + n(ho) + ' − ' + n(p) + ' · ' + n(q) + ' = ' + vA : '2 · ' + n(b) + ' + 2 · ' + n(ho) + ' = ' + vU], ab: 'II', daten: { b, h: ho, p, q, flaeche } };
  }

  LA.app = { modes: { einsetzen: U.modus('einsetzen', einsetzen, { fallen: { MINUS_VERLOREN: 0.4 } }), rueckwaerts: U.modus('rueckwaerts', rueckwaerts, { fallen: { TEILEN_VERGESSEN: 0.4, VORZEICHEN: 0.3 } }), folgen: U.modus('folgen', folgen), aufstellen: U.modus('aufstellen', aufstellen), figur: U.modus('figur', figur) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
