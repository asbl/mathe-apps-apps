/* S8 Flächen und Körper – Rechteck, Dreieck/Parallelogramm/Trapez, zusammengesetzte Figuren, Koordinatensystem, Würfel und Quader.
   Aufgabenbeschreibung nach core/components/uebung.js. Zeichnungen sind bis auf Rundung maßstäblich. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { zahl, rund, svg, strich, vieleck, schrift, dazu } = U;
  const cm = x => zahl(x) + ' cm';

  const hilf = (p, q) => strich(p, q, 'ub-hilf'), zug = l => l.slice(1).map((p, i) => hilf(l[i], p)).join('');
  /** Aufgabe mit Hilfslinien im Bild; f liefert je Hilfestufe die Zeichnung */
  const mitLinien = (a, f) => Object.assign(a, { ersatzbild: dazu(a.bild, ...f()) });

  /* ---------- 1 Rechteck ---------- */
  function rechteckBild(a, b, ta, tb) { const s = Math.min(300 / a, 190 / b), W = a * s, H = b * s; return svg(W + 130, H + 60, vieleck([[20, 16], [20 + W, 16], [20 + W, 16 + H], [20, 16 + H]]) + schrift(20 + W / 2, H + 38, ta) + schrift(28 + W, 16 + H / 2, tb, '', 'start'), T('fl.bild.rechteck')); }
  function rechteck(level, lp, rng) {
    let a, b; do { a = level === 2 && rng.chance(0.3) ? rng.int(25, 90) / 10 : rng.int(3, 15); b = rng.int(2, 12); } while (a === b || a < b);
    if (level === 1) {
      const quadrat = rng.chance(0.25), fl = rng.chance(0.5); if (quadrat) { a = rng.int(3, 12); b = a; } const A = a * b, u = 2 * (a + b);
      return { key: [a, b, fl].join(), frage: T(fl ? 'fl.q.A' : 'fl.q.U'), text: T(quadrat ? 'fl.t.quadrat' : 'fl.t.rechteck'), bild: rechteckBild(a, b, cm(a), cm(b)), antwort: { typ: 'zahl', wert: fl ? A : u }, falsch: [[fl ? u : A, 'UMFANG_FLAECHE'], [a + b, fl ? 'ADDIERT' : 'HALBER_UMFANG'], [fl ? 2 * A : 2 * a + b, null]],
        h1: T(fl ? 'fl.h1.A' : 'fl.h1.U'), h2: T(fl ? 'fl.h2.A' : 'fl.h2.U', { v: zahl(fl ? A : u) }), weg: [fl ? zahl(a) + ' · ' + zahl(b) + ' = ' + zahl(A) : '2 · ' + zahl(a) + ' + 2 · ' + zahl(b) + ' = ' + zahl(u)], daten: { v: fl ? A : u } };
    }
    if (level === 2) {
      const A = rund(a * b), u = rund(2 * (a + b)), ausA = rng.chance(0.5);
      if (ausA) return { key: ['A', a, b].join(), frage: T('fl.q.U'), text: T('fl.t.ausA', { A: zahl(A), b }), bild: rechteckBild(a, b, '?', cm(b)), antwort: { typ: 'zahl', wert: u }, falsch: [[a, 'NUR_SEITE'], [rund(a + b), 'HALBER_UMFANG'], [rund(A + 2 * b), null], [rund(2 * (A - b)), 'MINUS_STATT_DURCH']], h1: T('fl.h1.ausA'), h2: T('fl.h2.ausA', { a: zahl(a), v: zahl(u) }), weg: [zahl(A) + ' : ' + b + ' = ' + zahl(a), '2 · ' + zahl(a) + ' + 2 · ' + b + ' = ' + zahl(u)], ab: 'II', daten: { v: 2 * (A / b + b) } };
      return { key: ['U', a, b].join(), frage: T('fl.q.A'), text: T('fl.t.ausU', { u: zahl(u), b }), bild: rechteckBild(a, b, '?', cm(b)), antwort: { typ: 'zahl', wert: A }, falsch: [[a, 'NUR_SEITE'], [rund((u - b) * b), 'SEITE_FALSCH'], [rund((u - 2 * b) * b), 'NICHT_HALBIERT'], [rund(u * b), null]], h1: T('fl.h1.ausU'), h2: T('fl.h2.ausU', { a: zahl(a), v: zahl(A) }), weg: ['(' + zahl(u) + ' − 2 · ' + b + ') : 2 = ' + zahl(a), zahl(a) + ' · ' + b + ' = ' + zahl(A)], ab: 'II', daten: { v: (u / 2 - b) * b } };
    }
    const q = rng.int(3, 12); do { b = rng.int(1, q - 1); a = 2 * q - b; } while (a > 5 * b);
    return { key: ['Q', a, b].join(), frage: T('fl.q.quadrat'), text: T('fl.t.umfanggleich'), bild: rechteckBild(a, b, cm(a), cm(b)), antwort: { typ: 'zahl', wert: q * q }, falsch: [[a * b, 'FLAECHE_NICHT_GLEICH'], [q, 'NUR_SEITE'], [(a + b) ** 2, 'NICHT_HALBIERT'], [4 * q, 'UMFANG_FLAECHE']], h1: T('fl.h1.quadrat'), h2: T('fl.h2.quadrat', { u: 4 * q, s: q, v: q * q }), weg: ['2 · ' + a + ' + 2 · ' + b + ' = ' + 4 * q, 4 * q + ' : 4 = ' + q, q + ' · ' + q + ' = ' + q * q], ab: 'II', daten: { v: ((a + b) / 2) ** 2 } };
  }

  /* ---------- 2 Dreieck, Parallelogramm, Trapez ---------- */
  let ort = null;      // Bildpunkte der zuletzt gezeichneten Figur, für die Hilfslinien
  function vieleckBild(ps, extra) { const k = Math.min(330 / Math.max(...ps.map(p => p[0])), 200 / Math.max(...ps.map(p => p[1]))), H = Math.max(...ps.map(p => p[1])) * k, X = p => [44 + p[0] * k, 18 + H - p[1] * k]; ort = X; return svg(Math.max(...ps.map(p => p[0])) * k + 110, H + 62, vieleck(ps.map(X)) + extra(X, H), T('fl.bild.figur')); }
  const rechterWinkel = p => strich([p[0], p[1] - 13], [p[0] + 13, p[1] - 13], 'ub-l') + strich([p[0] + 13, p[1] - 13], [p[0] + 13, p[1]], 'ub-l');
  function dreieck(level, lp, rng) {
    let c = rng.int(4, 14), ho = rng.int(3, 10);
    if (level === 1) {
      if (c * ho % 2) c++; const recht = rng.chance(0.4), fuss = recht ? 0 : rng.int(1, c - 1), A = c * ho / 2;
      return mitLinien({ key: [c, ho, fuss].join(), frage: T('fl.q.A'), text: T('fl.t.dreieck'), bild: vieleckBild([[0, 0], [c, 0], [fuss, ho]], X => (recht ? '' : strich(X([fuss, 0]), X([fuss, ho]), 'ub-h')) + rechterWinkel(X([fuss, 0])) + schrift(X([c / 2, 0])[0], X([0, 0])[1] + 22, cm(c)) + (recht ? schrift(X([0, 0])[0] - 5, X([0, ho / 2])[1], zahl(ho), '', 'end') : schrift(X([fuss, 0])[0] + (fuss > c / 2 ? -8 : 8), X([0, ho * 0.42])[1], cm(ho), '', fuss > c / 2 ? 'end' : 'start'))), antwort: { typ: 'zahl', wert: A },
        falsch: [[c * ho, 'HALBE_VERGESSEN'], [c + ho, 'ADDIERT'], [rund((c + ho) / 2), 'ADDIERT']], h1: T('fl.h1.dreieck'), h2: T('fl.h2.dreieck', { v: zahl(A) }), weg: [c + ' · ' + ho + ' : 2 = ' + zahl(A)], daten: { v: c * ho / 2 } }, () => [zug([[0, 0], [0, ho], [c, ho], [c, 0]].map(ort))]);
    }
    if (level === 2) {
      const [x, h0, b] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [4, 3, 5], [8, 6, 10], [1.5, 2, 2.5], [2, 4.8, 5.2]]); c = rng.int(Math.ceil(x) + 2, 15); const fl = rng.chance(0.65), A = rund(c * h0), u = rund(2 * (c + b));
      return mitLinien({ key: ['p', c, x, h0, fl].join(), frage: T(fl ? 'fl.q.A' : 'fl.q.U'), text: T('fl.t.parallelogramm'), bild: vieleckBild([[0, 0], [c, 0], [c + x, h0], [x, h0]], X => strich(X([x, 0]), X([x, h0]), 'ub-h') + rechterWinkel(X([x, 0])) + schrift(X([c / 2, 0])[0], X([0, 0])[1] + 22, cm(c)) + schrift(X([x, 0])[0] + 8, X([0, h0 * 0.5])[1], cm(h0), '', 'start') + schrift(X([x / 2, 0])[0] - 8, X([0, h0 / 2])[1] - 4, zahl(b), '', 'end')), antwort: { typ: 'zahl', wert: fl ? A : u },
        falsch: fl ? [[rund(c * b), 'SEITE_STATT_HOEHE'], [rund(A / 2), 'HALBIERT'], [u, 'UMFANG_FLAECHE']] : [[rund(2 * (c + h0)), 'HOEHE_STATT_SEITE'], [rund(c + b), 'HALBER_UMFANG'], [A, 'UMFANG_FLAECHE']], h1: T(fl ? 'fl.h1.parallelogramm' : 'fl.h1.parallelogrammU'), h2: T(fl ? 'fl.h2.A' : 'fl.h2.U', { v: zahl(fl ? A : u) }), weg: [fl ? c + ' · ' + zahl(h0) + ' = ' + zahl(A) : '2 · ' + c + ' + 2 · ' + zahl(b) + ' = ' + zahl(u)], daten: { v: fl ? A : u } }, () => [fl ? zug([[x, 0], [x, h0], [c + x, h0], [c + x, 0], [c, 0]].map(ort)) : '']);
    }
    if (rng.chance(0.5)) {
      if (c * ho % 2) c++; const A = c * ho / 2, fuss = rng.int(1, c - 1);
      return mitLinien({ key: ['h', c, ho].join(), frage: T('fl.q.hoehe'), text: T('fl.t.hoehe', { A: zahl(A) }), bild: vieleckBild([[0, 0], [c, 0], [fuss, ho]], X => strich(X([fuss, 0]), X([fuss, ho]), 'ub-h') + rechterWinkel(X([fuss, 0])) + schrift(X([c / 2, 0])[0], X([0, 0])[1] + 22, cm(c)) + schrift(X([fuss, 0])[0] + (fuss > c / 2 ? -9 : 9), X([0, ho * 0.42])[1], 'h', '', fuss > c / 2 ? 'end' : 'start')), antwort: { typ: 'zahl', wert: ho }, falsch: [[rund(A / c), 'HALBE_VERGESSEN'], [rund(A * c / 2), 'VORWAERTS'], [A - c, 'MINUS_STATT_DURCH']], h1: T('fl.h1.hoehe'), h2: T('fl.h2.hoehe', { v: ho }), weg: ['2 · ' + zahl(A) + ' : ' + c + ' = ' + ho], ab: 'II', daten: { v: 2 * A / c } }, () => [zug([[0, 0], [0, ho], [c, ho], [c, 0]].map(ort))]);
    }
    let k; do { k = rng.int(2, c - 1); } while (k >= c); if ((c + k) * ho % 2) ho++; const A = (c + k) * ho / 2, l = rng.int(0, c - k);
    return mitLinien({ key: ['t', c, k, ho, l].join(), frage: T('fl.q.A'), text: T('fl.t.trapez'), bild: vieleckBild([[0, 0], [c, 0], [l + k, ho], [l, ho]], X => strich(X([l, 0]), X([l, ho]), 'ub-h') + rechterWinkel(X([l, 0])) + schrift(X([c / 2, 0])[0], X([0, 0])[1] + 22, cm(c)) + schrift(X([l + k / 2, ho])[0], X([0, ho])[1] + (k * Math.min(330 / c, 200 / ho) < 70 ? -9 : 18), k * Math.min(330 / c, 200 / ho) < 70 ? '' + k : cm(k)) + schrift(X([l, 0])[0] + (l ? -8 : -6), X([0, ho * 0.4])[1], '' + ho, '', 'end')), antwort: { typ: 'zahl', wert: A },
      falsch: [[(c + k) * ho, 'HALBE_VERGESSEN'], [c * ho, 'NUR_RECHTECK'], [k * ho, 'NUR_RECHTECK'], [c + k + ho, 'ADDIERT']], h1: T('fl.h1.trapez'), h2: T('fl.h2.trapez', { v: zahl(A) }), weg: ['(' + c + ' + ' + k + ') : 2 · ' + ho + ' = ' + zahl(A)], ab: 'II', daten: { v: k * ho + (c - k) * ho / 2 } }, () => [hilf(ort([l, 0]), ort([l, ho])) + hilf(ort([l + k, 0]), ort([l + k, ho]))]);
  }

  /* ---------- 3 Zusammengesetzte Figuren ---------- */
  function zusammen(level, lp, rng) {
    if (level === 1) {      // Kästchenfigur: zufällig zusammenhängend gewachsen, ohne Löcher
      for (;;) {
        const n = rng.int(5, 9), z = new Set(['2,2']); let i = 0; while (z.size < n && i++ < 200) { const [x, y] = rng.pick([...z]).split(',').map(Number), [dx, dy] = rng.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), p = [x + dx, y + dy]; if (p[0] >= 0 && p[0] < 6 && p[1] >= 0 && p[1] < 4) z.add(p.join()); }
        const hat = (x, y) => z.has(x + ',' + y), zellen = [...z].map(k => k.split(',').map(Number)); let u = 0, loch = false;
        for (const [x, y] of zellen) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!hat(x + dx, y + dy)) u++;
        for (let x = 0; x < 6; x++) for (let y = 0; y < 4; y++) { if (!hat(x, y) && hat(x + 1, y) && hat(x - 1, y) && hat(x, y + 1) && hat(x, y - 1)) loch = true; if ((hat(x, y) && hat(x + 1, y + 1) && !hat(x + 1, y) && !hat(x, y + 1)) || (hat(x + 1, y) && hat(x, y + 1) && !hat(x, y) && !hat(x + 1, y + 1))) loch = true; }
        if (loch || u === n) continue;
        const k = 46; let o = ''; for (let x = 0; x <= 7; x++) o += strich([10 + x * k, 10], [10 + x * k, 10 + 5 * k], 'ub-g'); for (let y = 0; y <= 5; y++) o += strich([10, 10 + y * k], [10 + 7 * k, 10 + y * k], 'ub-g');
        for (const [x, y] of zellen) o += `<rect class="fl-zelle" x="${10 + (x + 0.5) * k - k / 2}" y="${10 + (y + 0.5) * k - k / 2}" width="${k}" height="${k}"/>`;
        for (const [x, y] of zellen) { const l = 10 + x * k, t = 10 + y * k; if (!hat(x - 1, y)) o += strich([l, t], [l, t + k]); if (!hat(x + 1, y)) o += strich([l + k, t], [l + k, t + k]); if (!hat(x, y - 1)) o += strich([l, t], [l + k, t]); if (!hat(x, y + 1)) o += strich([l, t + k], [l + k, t + k]); }
        const fl = rng.chance(0.5);
        return { key: zellen.sort().join(';') + fl, frage: T(fl ? 'fl.q.A' : 'fl.q.U'), text: T('fl.t.kaestchen'), bild: svg(7 * k + 20, 5 * k + 20, o, T('fl.bild.figur')), antwort: { typ: 'zahl', wert: fl ? n : u, komma: false }, falsch: [[fl ? u : n, 'UMFANG_FLAECHE'], [fl ? 4 * n : 4 * n, 'INNEN_MITGEZAEHLT'], [(fl ? n : u) + 1, 'VERZAEHLT'], [(fl ? n : u) - 1, 'VERZAEHLT']], h1: T(fl ? 'fl.h1.kaestchenA' : 'fl.h1.kaestchenU'), h2: T(fl ? 'fl.h2.A' : 'fl.h2.U', { v: fl ? n : u }), daten: { zellen, fl } };
      }
    }
    const a = rng.int(6, 14), b = rng.int(5, 10), p = rng.int(2, a - 3), q = rng.int(2, b - 2), k = Math.min(290 / a, 190 / b), W = a * k, H = b * k, G = a * b, w = p * q, X = 46, Y = 24;
    if (level === 2) {      // Rechteck mit ausgeschnittenem Rechteck in der Ecke
      const A = G - w, bild = svg(W + 130, H + 72, vieleck([[X, Y], [X + W - p * k, Y], [X + W - p * k, Y + q * k], [X + W, Y + q * k], [X + W, Y + H], [X, Y + H]]) + strich([X + W - p * k, Y], [X + W, Y], 'ub-h') + strich([X + W, Y], [X + W, Y + q * k], 'ub-h') + schrift(X + W / 2, Y + H + 22, cm(a)) + schrift(X - 8, Y + H / 2, '' + b, '', 'end') + schrift(X + W - p * k / 2, Y - 13, '' + p) + schrift(X + W + 8, Y + q * k / 2, '' + q, '', 'start'), T('fl.bild.figur'));
      return { key: [a, b, p, q].join(), frage: T('fl.q.A'), text: T('fl.t.cm'), bild, antwort: { typ: 'zahl', wert: A }, falsch: [[G, 'ECKE_VERGESSEN'], [G + w, 'ECKE_ADDIERT'], [w, 'NUR_ECKE'], [2 * (a + b), 'UMFANG_FLAECHE']], h1: T('fl.h1.ecke'), h2: T('fl.h2.ecke', { G, w, v: A }), weg: [a + ' · ' + b + ' − ' + p + ' · ' + q + ' = ' + A], daten: { v: (a - p) * b + p * (b - q) } };
    }
    if (rng.chance(0.5)) {      // Umfang mit fehlenden Längen
      const u = 2 * (a + b), bild = svg(W + 130, H + 72, vieleck([[X, Y], [X + W - p * k, Y], [X + W - p * k, Y + q * k], [X + W, Y + q * k], [X + W, Y + H], [X, Y + H]]) + schrift(X + W / 2, Y + H + 22, cm(a)) + schrift(X - 8, Y + H / 2, '' + b, '', 'end') + schrift(X + (W - p * k) / 2, Y - 13, '' + (a - p)) + schrift(X + W + 8, Y + q * k + (H - q * k) / 2, '' + (b - q), '', 'start'), T('fl.bild.figur'));
      return mitLinien({ key: ['u', a, b, p, q].join(), frage: T('fl.q.U'), text: T('fl.t.cm'), bild, antwort: { typ: 'zahl', wert: u }, falsch: [[a + b + a - p + b - q, 'SEITEN_FEHLEN'], [G - w, 'UMFANG_FLAECHE'], [u - 2 * p, null]], h1: T('fl.h1.umfang'), h2: T('fl.h2.umfang', { p, q, v: u }), weg: [[a, b, a - p, q, p, b - q].join(' + ') + ' = ' + u], ab: 'II', daten: { v: a + b + (a - p) + q + p + (b - q) } }, () => ['?', 1].map(t => schrift(X + W - p * k / 2, Y + q * k - 13, t === 1 ? '' + p : '?', 'ub-tges') + schrift(X + W - p * k + 10, Y + q * k / 2, t === 1 ? '' + q : '?', 'ub-tges', 'start')));
    }
    const hd = rng.int(2, 6), c2 = a * hd % 2 ? a + 1 : a, D = c2 * hd / 2, kk = Math.min(290 / c2, 210 / (b + hd)), W2 = c2 * kk, sp = rng.int(2, c2 - 2), Ym = 14 + hd * kk, Yu = Ym + b * kk, S = [X + sp * kk, 14];      // Rechteck mit aufgesetztem Dreieck
    const bild = svg(W2 + 130, Yu + 40, vieleck([[X, Yu], [X, Ym], S, [X + W2, Ym], [X + W2, Yu]]) + strich([X, Ym], [X + W2, Ym], 'ub-h') + strich(S, [S[0], Ym], 'ub-h') + schrift(X + W2 / 2, Yu + 22, cm(c2)) + schrift(X - 8, (Ym + Yu) / 2, '' + b, '', 'end') + schrift(S[0] + 7, Ym - Math.max(13, hd * kk * 0.35), '' + hd, '', 'start'), T('fl.bild.figur'));
    return { key: ['h', c2, b, hd].join(), frage: T('fl.q.A'), text: T('fl.t.cm'), bild, antwort: { typ: 'zahl', wert: c2 * b + D }, falsch: [[c2 * (b + hd), 'HALBE_VERGESSEN'], [c2 * b, 'NUR_RECHTECK'], [D, 'NUR_DREIECK'], [c2 * b - D, 'ECKE_ABGEZOGEN']], h1: T('fl.h1.haus'), h2: T('fl.h2.haus', { r: c2 * b, d: zahl(D), v: zahl(c2 * b + D) }), weg: [c2 + ' · ' + b + ' = ' + c2 * b, c2 + ' · ' + hd + ' : 2 = ' + zahl(D), c2 * b + ' + ' + zahl(D) + ' = ' + zahl(c2 * b + D)], ab: 'II', daten: { v: c2 * (b + hd / 2) } };
  }

  /* ---------- 4 Koordinatensystem ---------- */
  function koordinaten(level, lp, rng) {
    let ps, f; const flaeche = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    if (level === 2) { const y = rng.int(0, 2), x = rng.int(0, 2), c = rng.int(3, 6), ho = rng.int(2, 4 - Math.min(y, 1)); ps = [[x, y], [x + c, y], [rng.int(0, 8), y + ho]]; f = { c, ho }; }
    else do { ps = rng.chance(0.5) ? [[0, 0], [rng.int(3, 8), 0], [rng.int(3, 7), rng.int(2, 5)], [0, rng.int(2, 5)]] : [[rng.int(0, 3), 0], [rng.int(4, 8), rng.int(0, 2)], [rng.int(1, 7), rng.int(3, 5)]]; } while (flaeche(ps) < 4 || !konvex(ps));
    const A = flaeche(ps), S = U.achsen({ x: [0, 8], y: [0, 5], ux: 42, uy: 42, schritt: [1, 1], tx: 'x', ty: 'y' }), N = 'ABCD', m = [0, 1].map(i => ps.reduce((s, p) => s + p[i], 0) / ps.length);
    const bild = svg(S.b, S.h, S.svg + `<polygon class="fl-poly" points="${ps.map(p => S.X(p[0]) + ',' + S.Y(p[1])).join(' ')}"/>` + ps.map((p, i) => { const d = Math.hypot(p[0] - m[0], p[1] - m[1]); return schrift(S.X(p[0]) + (p[0] - m[0]) / d * 15 + (p[0] === 0 ? 28 : 0), S.Y(p[1]) - (p[1] - m[1]) / d * 15 - (p[1] === 0 ? 28 : 0), N[i]); }).join(''), T('fl.bild.koord'));
    const xs = ps.map(p => p[0]), ys = ps.map(p => p[1]), R = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
    return mitLinien({ key: ps.join(';'), frage: T('fl.q.koord'), text: T('fl.t.koord'), bild, antwort: { typ: 'zahl', wert: A }, falsch: [[2 * A, 'HALBE_VERGESSEN'], [R, 'NUR_RECHTECK'], [A / 2, 'HALBIERT'], [R - A, 'NUR_ECKE']], h1: T(level === 2 ? 'fl.h1.koord2' : 'fl.h1.koord3'), h2: level === 2 ? T('fl.h2.koord2', { c: f.c, h: f.ho, v: zahl(A) }) : T('fl.h2.koord3', { R, d: zahl(R - A), v: zahl(A) }), weg: [level === 2 ? f.c + ' · ' + f.ho + ' : 2 = ' + zahl(A) : R + ' − ' + zahl(R - A) + ' = ' + zahl(A)], ab: 'II', daten: { ps } }, () => { const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), P = (x, y) => [S.X(x), S.Y(y)]; return [level === 2 ? hilf(P(ps[2][0], y1), P(ps[2][0], y0)) + (ps[2][0] < x0 + 1e-9 || ps[2][0] > ps[1][0] || ps[2][0] < ps[0][0] ? hilf(P(x0, y0), P(x1, y0)) : '') : zug([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1), P(x0, y0)])]; });
  }
  function konvex(P) { const s = P.map((p, i) => { const q = P[(i + 1) % P.length], r = P[(i + 2) % P.length]; return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]); }); return s.every(x => x > 0) || s.every(x => x < 0); }

  /* ---------- 5 Würfel und Quader ---------- */
  function quaderBild(a, b, c, ta, tb, tc) { const k = Math.min(200 / (a + b * 0.4), 150 / (c + b * 0.4)), W = a * k, H = c * k, d = b * k * 0.4, x = 30, y = 14 + d; return svg(W + d + 130, H + d + 56, vieleck([[x, y], [x + W, y], [x + W, y + H], [x, y + H]]) + vieleck([[x, y], [x + d, y - d], [x + W + d, y - d], [x + W, y]]) + vieleck([[x + W, y], [x + W + d, y - d], [x + W + d, y + H - d], [x + W, y + H]]) + schrift(x + W / 2, y + H + 22, ta) + schrift(x + W + d / 2 + 8, y + H - d / 2 + 14, tb, '', 'start') + schrift(x + W + d + 8, y + H / 2 - d, tc, '', 'start'), T('fl.bild.quader')); }
  function koerper(level, lp, rng) {
    const a = rng.int(2, 12), b = rng.int(2, 8), c = rng.int(2, 10), w = rng.chance(0.4), s = rng.int(2, level === 1 ? 6 : 10);
    if (level === 1) { const [x, y, z] = w ? [s, s, s] : [a, b, c], V = x * y * z; return { key: ['v', x, y, z].join(), frage: T('fl.q.V'), text: T(w ? 'fl.t.wuerfel' : 'fl.t.quader'), bild: w ? quaderBild(s, s, s, cm(s), '', '') : quaderBild(x, y, z, cm(x), cm(y), cm(z)), antwort: { typ: 'zahl', wert: V, komma: false }, falsch: [[w ? 6 * s * s : 2 * (x * y + y * z + x * z), 'OBERFLAECHE_VOLUMEN'], [w ? 3 * s : x + y + z, 'ADDIERT'], [x * y, 'NUR_GRUNDFLAECHE']], h1: T('fl.h1.V'), h2: T('fl.h2.V', { v: zahl(V) }), weg: [x + ' · ' + y + ' · ' + z + ' = ' + zahl(V)], daten: { v: V } }; }
    if (level === 2) {
      if (rng.chance(0.35)) { const n = rng.int(2, 5), g2 = n * s, z = n ** 3; return { key: ['n', s, n].join(), frage: T('fl.q.viele'), text: T('fl.t.viele', { s, g: g2 }), bild: quaderBild(3, 3, 3, cm(g2), '', ''), antwort: { typ: 'zahl', wert: z, komma: false }, falsch: [[n, 'NUR_KANTE'], [n * n, 'NUR_GRUNDFLAECHE'], [3 * n, 'ADDIERT']], h1: T('fl.h1.viele'), h2: T('fl.h2.viele', { n, v: z }), weg: [g2 + ' : ' + s + ' = ' + n, n + ' · ' + n + ' · ' + n + ' = ' + z], ab: 'II', daten: { v: g2 ** 3 / s ** 3 } }; }
      const [x, y, z] = w ? [s, s, s] : [a, b, c], O = 2 * (x * y + y * z + x * z);
      return { key: ['o', x, y, z].join(), frage: T('fl.q.O'), text: T(w ? 'fl.t.wuerfel' : 'fl.t.quader'), bild: w ? quaderBild(s, s, s, cm(s), '', '') : quaderBild(x, y, z, cm(x), cm(y), cm(z)), antwort: { typ: 'zahl', wert: O, komma: false }, falsch: [[x * y * z, 'OBERFLAECHE_VOLUMEN'], [O / 2, 'NUR_DREI_FLAECHEN'], [w ? s * s : x * y, 'NUR_GRUNDFLAECHE'], [w ? 4 * s * s : null, 'NUR_VIER_FLAECHEN']], h1: T('fl.h1.O'), h2: T('fl.h2.O', { v: zahl(O) }), weg: [w ? '6 · ' + s + ' · ' + s + ' = ' + zahl(O) : '2 · (' + x * y + ' + ' + y * z + ' + ' + x * z + ') = ' + zahl(O)], daten: { v: O } };
    }
    if (rng.chance(0.5)) { const ganz = rng.chance(0.5), F = s * s, V = s ** 3; return { key: ['f', s, ganz].join(), frage: T('fl.q.V'), text: T(ganz ? 'fl.t.ausO' : 'fl.t.ausF', { F: zahl(ganz ? 6 * F : F) }), bild: quaderBild(3, 3, 3, '', '', ''), antwort: { typ: 'zahl', wert: V, komma: false }, falsch: [[s, 'NUR_KANTE'], [ganz ? 6 * F * 6 : 6 * F, 'OBERFLAECHE_VOLUMEN'], [3 * F, 'ADDIERT'], [F * F, null]], h1: T(ganz ? 'fl.h1.ausO' : 'fl.h1.ausF'), h2: T('fl.h2.ausF', { F, s, v: zahl(V) }), weg: (ganz ? [zahl(6 * F) + ' : 6 = ' + F] : []).concat([s + ' · ' + s + ' = ' + F, s + ' · ' + s + ' · ' + s + ' = ' + zahl(V)]), ab: 'II', daten: { v: Math.sqrt(F) ** 3 } }; }
    const V = a * b * c;
    return { key: ['h', a, b, c].join(), frage: T('fl.q.hoeheQ'), text: T('fl.t.ausV', { V: zahl(V) }), bild: quaderBild(a, b, c, cm(a), cm(b), '?'), antwort: { typ: 'zahl', wert: c }, falsch: [[rund(V / a), 'EINMAL_GETEILT'], [rund(V / b), 'EINMAL_GETEILT'], [rund(V / (a + b)), 'ADDIERT'], [V - a * b, 'MINUS_STATT_DURCH']], h1: T('fl.h1.ausV'), h2: T('fl.h2.ausV', { G: a * b, v: c }), weg: [a + ' · ' + b + ' = ' + a * b, zahl(V) + ' : ' + a * b + ' = ' + c], ab: 'II', daten: { v: V / a / b } };
  }

  LA.app = { modes: { rechteck: U.modus('rechteck', rechteck, { fallen: { UMFANG_FLAECHE: 0 } }), dreieck: U.modus('dreieck', dreieck, { fallen: { UMFANG_FLAECHE: 0, ADDIERT: 0 } }), zusammen: U.modus('zusammen', zusammen), koordinaten: U.modus('koordinaten', koordinaten), koerper: U.modus('koerper', koerper, { fallen: { OBERFLAECHE_VOLUMEN: 0.2 } }) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
