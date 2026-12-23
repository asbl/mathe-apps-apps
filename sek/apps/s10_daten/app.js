/* S10 Diagramme und Mittelwert – Säulendiagramme und Verläufe ablesen, Graphen zuordnen, Durchschnitt berechnen.
   Aufgabenbeschreibung nach core/components/uebung.js. Alle Werte liegen auf Gitterlinien oder genau dazwischen. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { zahl, rund, svg, strich, schrift } = U;
  const TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], TAG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

  /* ---------- 1 Säulendiagramm ---------- */
  function saeulenBild(w, von, bis, st, ty) {
    const L = 62, O = 34, H = 230, B = 54, Y = y => O + (bis - y) / (bis - von) * H; let s = '';
    for (let y = von; y <= bis; y += st) s += strich([L, Y(y)], [L + 7 * B + 6, Y(y)], y === 0 ? 'ub-a' : 'ub-g') + schrift(L - 8, Y(y), zahl(y), 'ub-k', 'end');
    w.forEach((v, i) => { const x = L + 12 + i * B; s += `<rect class="da-saeule" x="${x}" y="${Math.round(Math.min(Y(v), Y(0)) * 10) / 10}" width="34" height="${Math.round(Math.abs(Y(v) - Y(0)) * 10) / 10}"/>` + schrift(x + 17, O + H + 18, TAGE[i], 'ub-k'); });
    return svg(L + 7 * B + 16, O + H + 34, s + strich([L, O - 8], [L, O + H], 'ub-a') + schrift(L - 40, 10, ty, 'ub-k', 'start'), T('da.bild.saeulen'));
  }
  function saeulen(level, lp, rng) {
    const neg = level === 2 && rng.chance(0.6), i = rng.int(0, 2), st = neg ? 1 : rng.pick([10, 20, 50, 100]), h = neg ? 1 : 0.5; let w;
    if (neg) { do w = Array.from({ length: 7 }, () => rng.int(-5, 6)); while (new Set(w).size < 5 || !w.some(x => x < -1) || !w.some(x => x > 1) || w.includes(0)); }
    else do w = Array.from({ length: 7 }, () => rng.int(2, level === 1 ? 10 : 16) * h * st); while (new Set(w).size < 5);
    const von = neg ? -6 : 0, bis = neg ? 7 : (level === 1 ? 6 : 9) * st, bild = saeulenBild(w, von, bis, st, T(neg ? 'da.y.temp' : 'da.y', null, i)), basis = { text: neg ? T('da.s.temp') : T('da.s', null, i), bild }, ein = T(neg ? 'da.e.temp' : 'da.e', null, i);
    const [a, b] = rng.shuffle([0, 1, 2, 3, 4, 5, 6]), art = rng.pick(level === 1 ? ['wert', 'wert', 'diff', 'zahl'] : ['diff', 'diff', 'zahl', 'summe']);
    if (art === 'wert') return Object.assign(basis, { key: 'w' + a + w, frage: T('da.q.wert', { t: TAG[a], e: ein }), antwort: { typ: 'zahl', wert: w[a], vz: neg }, falsch: [[w[a] + st / 2, 'SKALA_FALSCH'], [w[a] - st / 2, 'SKALA_FALSCH'], [w[(a + 1) % 7], 'FALSCHE_SAEULE'], [w[(a + 6) % 7], 'FALSCHE_SAEULE']], h1: T('da.h1.wert'), h2: T('da.h2.wert', { t: TAG[a], v: zahl(w[a]) }), daten: { art, a, w } });
    if (art === 'diff' && w[a] !== w[b]) { const v = Math.abs(w[a] - w[b]); return Object.assign(basis, { key: 'd' + a + b + w, frage: T(neg ? 'da.q.difftemp' : 'da.q.diff', { a: TAG[a], b: TAG[b] }), antwort: { typ: 'zahl', wert: v }, falsch: [[neg && w[a] * w[b] < 0 ? Math.abs(Math.abs(w[a]) - Math.abs(w[b])) : null, 'NULL_UEBERSPRUNGEN'], [Math.abs(w[a]), 'NUR_EIN_WERT'], [Math.abs(w[b]), 'NUR_EIN_WERT'], [Math.abs(w[a]) + Math.abs(w[b]), 'ADDIERT'], [v + st / 2, 'SKALA_FALSCH']], h1: T(neg ? 'da.h1.difftemp' : 'da.h1.diff'), h2: T('da.h2.diff', { a: zahl(w[a]), b: zahl(w[b]), v: zahl(v) }), daten: { art, a, b, w } }); }
    if (art === 'summe' && !neg) { const v = w[a] + w[b]; return Object.assign(basis, { key: 's' + a + b + w, frage: T('da.q.summe', { a: TAG[a], b: TAG[b] }), antwort: { typ: 'zahl', wert: v }, falsch: [[w[a], 'NUR_EIN_WERT'], [w[b], 'NUR_EIN_WERT'], [Math.abs(w[a] - w[b]), 'ABGEZOGEN'], [v + st / 2, 'SKALA_FALSCH']], h1: T('da.h1.summe'), h2: T('da.h2.summe', { a: zahl(w[a]), b: zahl(w[b]), v: zahl(v) }), daten: { art, a, b, w } }); }
    let gr, v; do { gr = neg ? rng.int(-3, 4) : rng.int(2, level === 1 ? 4 : 6) * st; v = w.filter(x => x > gr).length; } while (v < 1 || v > 6);
    return Object.assign(basis, { key: 'z' + gr + w, frage: T('da.q.zahl', { g: zahl(gr), e: neg ? ' °C' : '' }), antwort: { typ: 'zahl', wert: v, komma: false }, falsch: [[7 - v, 'GEGENTEIL'], [w.filter(x => x >= gr).length, 'GRENZE_MITGEZAEHLT'], [v + 1, 'VERZAEHLT'], [v - 1 || null, 'VERZAEHLT']], h1: T('da.h1.zahl', { g: zahl(gr) }), h2: T('da.h2.zahl', { l: w.map((x, k) => (x > gr ? TAGE[k] : '')).filter(Boolean).join(', '), v }), daten: { art: 'zahl', gr, w } });
  }

  /* ---------- 2 Verlauf ablesen ---------- */
  function linie(S, ps) { return `<polyline class="ub-linie" points="${ps.map(p => S.X(p[0]) + ',' + Math.round(S.Y(p[1]) * 10) / 10).join(' ')}"/>`; }
  function verlauf(level, lp, rng) {
    if (level === 3) {      // gleichmäßig leeren oder füllen, über das Ende hinaus denken
      const leer = rng.chance(0.5), r = rng.pick([5, 10, 15, 20, 25]), n = rng.int(5, 9), max = leer ? r * n : 0, start = leer ? max : r * rng.int(0, 3), tE = rng.int(3, leer ? n - 2 : 5), wert = t => start + (leer ? -r : r) * t, oben = Math.max(start, wert(tE));
      const st = r % 10 ? r : r, S = U.achsen({ x: [0, 6], y: [0, Math.ceil(oben / st) * st], ux: 58, uy: 210 / (Math.ceil(oben / st) * st), schritt: [1, st], tx: T('da.x.min'), ty: T('da.y.liter') }), bild = svg(S.b, S.h, S.svg + linie(S, [[0, start], [Math.min(tE, 6), wert(Math.min(tE, 6))]]), T('da.bild.verlauf')), t = Math.min(tE, 6);
      const basis = { text: T(leer ? 'da.s.leeren' : 'da.s.fuellen'), bild, ab: 'II' };
      if (rng.chance(0.5)) return Object.assign(basis, { key: ['r', leer, r, start, t].join(), frage: T(leer ? 'da.q.rate.leer' : 'da.q.rate.voll'), antwort: { typ: 'zahl', wert: r }, falsch: [[wert(t), 'NUR_EIN_WERT'], [rund(wert(t) / t), 'ANFANG_VERGESSEN'], [r * t, 'NICHT_GETEILT'], [t, 'ACHSEN_VERTAUSCHT']], h1: T('da.h1.rate'), h2: T('da.h2.rate', { d: r * t, t, r }), weg: [r * t + ' : ' + t + ' = ' + r], daten: { art: 'rate', start, ende: wert(t), t } });
      const ziel = leer ? 0 : start + r * rng.int(t + 2, 14), v = leer ? n : (ziel - start) / r;
      return Object.assign(basis, { key: ['z', leer, r, start, t, ziel].join(), frage: leer ? T('da.q.leer') : T('da.q.voll', { z: ziel }), antwort: { typ: 'zahl', wert: v }, falsch: [[t, 'NICHT_FORTGESETZT'], [leer ? n - t : v - t, 'NUR_REST'], [leer ? null : rund(ziel / r), 'ANFANG_VERGESSEN']], h1: T('da.h1.weiter'), h2: T('da.h2.weiter', { r, v }), weg: [(leer ? start : ziel + (start ? ' − ' + start : '')) + (start && !leer ? ' = ' + (ziel - start) + ', ' + (ziel - start) : '') + ' : ' + r + ' = ' + v], daten: { art: 'weiter', start, ende: wert(t), t, ziel } });
    }
    const i = rng.int(0, 1), st = i === 0 ? 5 : 100, x0 = i === 0 ? 6 : 10, n = level === 1 ? 5 : 6; let y;      // i: Temperatur am Tag, Höhe einer Wanderung
    do { y = [rng.int(1, 5)]; for (let k = 1; k <= n; k++) y.push(Math.max(1, Math.min(7, y[k - 1] + rng.int(-3, 3)))); const p = rng.int(1, n - 1); if (i === 1) y[p + 1] = y[p]; } while (new Set(y).size < 4 || y.filter(v => v === Math.max(...y)).length > 1 || (i === 1 && flach(y).length !== 1) || (i === 0 && flach(y).length));
    const w = y.map(v => v * st), dx = i === 0 ? 2 : 1, ps = w.map((v, k) => [x0 + k * dx, v]), S = U.achsen({ x: [x0, x0 + n * dx], y: [0, 7 * st], ux: 350 / (n * dx), uy: 215 / (7 * st), schritt: [dx, st], tx: T('da.x.uhr'), ty: T('da.y.verlauf', null, i) }), basis = { text: T('da.s.verlauf', null, i), bild: svg(S.b, S.h, S.svg + linie(S, ps), T('da.bild.verlauf')) };
    const art = rng.pick(level === 1 ? ['wert', 'wert', 'zeit'] : i === 0 ? ['diff', 'zwischen', 'diff'] : ['pause', 'zwischen', 'diff']), k = rng.int(0, n), max = Math.max(...w), min = Math.min(...w), e = i === 0 ? ' °C' : ' m';
    if (art === 'zeit') { const m = w.indexOf(max); return Object.assign(basis, { key: 'z' + w, frage: T('da.q.max', null, i), antwort: { typ: 'zahl', wert: ps[m][0], komma: false }, falsch: [[max, 'ACHSEN_VERTAUSCHT'], [ps[w.indexOf(min)][0], 'MIN_STATT_MAX'], [m, null]], h1: T('da.h1.max'), h2: T('da.h2.max', { v: ps[m][0] }), daten: { art, ps } }); }
    if (art === 'wert') return Object.assign(basis, { key: 'w' + k + w, frage: T('da.q.um', { t: ps[k][0] }, i), antwort: { typ: 'zahl', wert: w[k] }, falsch: [[w[k] + st / 2, 'SKALA_FALSCH'], [k < n ? w[k + 1] : null, 'FALSCHE_STELLE'], [k ? w[k - 1] : null, 'FALSCHE_STELLE']], h1: T('da.h1.um', { t: ps[k][0] }), h2: T('da.h2.um', { t: ps[k][0], v: zahl(w[k]) + e }), daten: { art, ps, x: ps[k][0] } });
    if (art === 'zwischen') { const q = rng.pick([...Array(n).keys()].filter(z => w[z] !== w[z + 1])), x = ps[q][0] + dx / 2, v = (w[q] + w[q + 1]) / 2; return Object.assign(basis, { key: 'h' + q + w, frage: T('da.q.um', { t: dx === 2 ? x : ps[q][0] + ':30' }, i), antwort: { typ: 'zahl', wert: v }, falsch: [[w[q], 'FALSCHE_STELLE'], [w[q + 1], 'FALSCHE_STELLE']], h1: T('da.h1.zwischen'), h2: T('da.h2.zwischen', { a: zahl(w[q]), b: zahl(w[q + 1]), v: zahl(v) + e }), ab: 'II', daten: { art, ps, x } }); }
    if (art === 'pause') { const q = flach(y)[0]; return Object.assign(basis, { key: 'p' + w, frage: T('da.q.pause'), antwort: { typ: 'zahl', wert: 60, komma: false }, falsch: [[1, 'STUNDE_STATT_MINUTE'], [w[q], 'ACHSEN_VERTAUSCHT'], [ps[q][0], 'ACHSEN_VERTAUSCHT'], [100, 'STUNDE_STATT_MINUTE']], h1: T('da.h1.pause'), h2: T('da.h2.pause', { a: ps[q][0], b: ps[q + 1][0] }), daten: { art, ps } }); }
    return Object.assign(basis, { key: 'd' + w, frage: T('da.q.spanne', null, i), antwort: { typ: 'zahl', wert: max - min }, falsch: [[max, 'NUR_EIN_WERT'], [Math.abs(w[n] - w[0]), 'ANFANG_ENDE'], [max + min, 'ADDIERT'], [max - min + st / 2, 'SKALA_FALSCH']], h1: T('da.h1.spanne'), h2: T('da.h2.diff', { a: zahl(max), b: zahl(min), v: zahl(max - min) }), weg: [zahl(max) + ' − ' + zahl(min) + ' = ' + zahl(max - min)], ab: 'II', daten: { art, ps } });
  }
  const flach = y => y.slice(1).map((v, k) => (v === y[k] ? k : -1)).filter(k => k >= 0);

  /* ---------- 3 Graphen zuordnen ---------- */
  function vierGraphen(liste) {
    const B = 215, H = 158; return svg(2 * B + 10, 2 * H + 6, liste.map(([a, r], i) => { const x = 40 + (i % 2) * B, y = 16 + Math.floor(i / 2) * H, k = 26, X = t => x + t * k, Y = v => y + 104 - v * 17; let s = ''; for (let t = 0; t <= 6; t++) s += strich([X(t), Y(0)], [X(t), Y(6)], 'ub-g'); for (let v = 0; v <= 6; v += 1) s += strich([X(0), Y(v)], [X(6), Y(v)], 'ub-g') + (v % 2 === 0 ? schrift(X(0) - 6, Y(v), '' + v, 'ub-k', 'end') : ''); let t = 6; while (a + r * t < -1e-9 || a + r * t > 6 + 1e-9) t -= 0.25; return s + strich([X(0), Y(0)], [X(6), Y(0)], 'ub-a') + strich([X(0), Y(0)], [X(0), Y(6)], 'ub-a') + schrift(X(3), Y(0) + 16, '3', 'ub-k') + schrift(X(6), Y(0) + 16, '6', 'ub-k') + strich([X(0), Y(a)], [X(t), Y(a + r * t)], 'ub-linie') + schrift(x - 24, y + 4, 'ABCD'[i]); }).join(''), T('da.bild.vier'));
  }
  function zuordnen(level, lp, rng) {
    const r = level === 2 ? 1 : rng.pick([0.5, 1, 2]), art = rng.pick(['voll', 'leer', 'neu', 'gleich']), a = art === 'leer' ? rng.int(4, 6) : art === 'neu' ? 0 : rng.int(1, 3), wahr = [a, art === 'leer' ? -r : art === 'gleich' ? 0 : r], i = rng.int(0, 1);
    const kand = [[[a, -wahr[1]], 'RICHTUNG'], [[wahr[1] < 0 ? 6 : 0, wahr[1]], 'ANFANG_VERGESSEN'], [[a === 0 ? 3 : a, art === 'gleich' ? 1 : 0], 'AENDERUNG_VERGESSEN'], [[a, wahr[1] === 0 ? 1 : wahr[1] * (r === 2 ? 0.5 : 2)], 'STEIGUNG_FALSCH'], [[a === 0 ? 2 : a + 1 > 6 ? 3 : a + 1, wahr[1]], 'ANFANG_VERGESSEN'], [[a === 0 ? 5 : a, a === 0 ? -r : -wahr[1] || -1], 'RICHTUNG']];
    const da = [wahr], falsch = []; for (const [k, c] of kand) if (falsch.length < 3 && !da.some(d => d[0] === k[0] && d[1] === k[1]) && !(k[0] === 0 && k[1] <= 0)) { da.push(k); falsch.push([k, c]); }
    const misch = rng.shuffle([wahr, ...falsch.map(f => f[0])]), N = k => 'ABCD'[misch.indexOf(k)];
    return { key: [art, a, r, i, misch.map(m => m.join(':'))].join(), frage: T('da.q.graph'), text: T('da.g.' + art, { a, r: zahl(r) }, i), bild: vierGraphen(misch), antwort: { typ: 'wahl', wert: N(wahr), liste: ['A', 'B', 'C', 'D'].slice(0, misch.length) }, falsch: falsch.map(([k, c]) => [N(k), c]), h1: T('da.h1.graph'), h2: T('da.h2.graph', { a, v: N(wahr), w: T(wahr[1] < 0 ? 'da.faellt' : wahr[1] ? 'da.steigt' : 'da.bleibt') }), ab: 'II', daten: { misch, art, a, r } };
  }

  /* ---------- 4 Mittelwert ---------- */
  function mittelwert(level, lp, rng) {
    if (level === 1) {
      const n = rng.int(3, 5), i = rng.int(0, 2), m = i === 0 ? rng.int(12, 30) : i === 1 ? rng.int(140, 170) : rng.int(5, 40); let w; do { w = Array.from({ length: n - 1 }, () => m + rng.int(-9, 9)); w.push(n * m - w.reduce((a, b) => a + b, 0)); } while (w[n - 1] < 1 || Math.abs(w[n - 1] - m) > 14 || new Set(w).size < 3);
      const s = w.reduce((a, b) => a + b, 0), so = w.slice().sort((a, b) => a - b);
      return { key: w.join() + i, frage: T('da.q.mittel', null, i), text: T('da.m', { l: w.map(zahl).join(', ') }, i), antwort: { typ: 'zahl', wert: m }, falsch: [[s, 'SUMME_NICHT_GETEILT'], [rund(s / (n - 1)), 'FALSCHE_ANZAHL'], [rund((so[0] + so[n - 1]) / 2), 'NUR_RAENDER'], [w[Math.floor(n / 2)], 'MITTLERER_WERT']], h1: T('da.h1.mittel'), h2: T('da.h2.mittel', { s: zahl(s), n, v: zahl(m) }), weg: [w.join(' + ') + ' = ' + zahl(s), zahl(s) + ' : ' + n + ' = ' + zahl(m)], daten: { w } };
    }
    for (;;) {      // Notenspiegel
      const n = rng.pick([10, 20, 25]), a = [0, 0, 0, 0, 0, 0]; for (let k = 0; k < n; k++) a[rng.pick([0, 1, 1, 2, 2, 2, 3, 3, 4, 5])]++; const s = a.reduce((z, x, k) => z + x * (k + 1), 0), v = rund(s / n); if (!Number.isInteger(rund(v * 10)) || a.filter(Boolean).length < 4) continue;
      return { key: a.join(), frage: T('da.q.noten'), text: T('da.m.noten', { n }), tabelle: [[T('da.t.note'), 1, 2, 3, 4, 5, 6], [T('da.t.anzahl'), ...a]], antwort: { typ: 'zahl', wert: v }, falsch: [[3.5, 'GEWICHTE_VERGESSEN'], [rund(n / 6 * 10) / 10, 'NUR_ANZAHLEN'], [s, 'SUMME_NICHT_GETEILT'], [Math.round(s / 6 * 10) / 10, 'FALSCHE_ANZAHL']], h1: T('da.h1.noten'), h2: T('da.h2.mittel', { s, n, v: zahl(v) }), weg: [a.map((x, k) => (x ? x + ' · ' + (k + 1) : '')).filter(Boolean).join(' + ') + ' = ' + s, s + ' : ' + n + ' = ' + zahl(v)], ab: 'II', daten: { w: a.flatMap((x, k) => Array(x).fill(k + 1)) } };
    }
  }

  LA.app = { modes: { saeulen: U.modus('saeulen', saeulen, { fallen: { GRENZE_MITGEZAEHLT: 0.3, FALSCHE_SAEULE: 0.3 } }), verlauf: U.modus('verlauf', verlauf, { fallen: { ANFANG_VERGESSEN: 0.4, ANFANG_ENDE: 0.3 } }), zuordnen: U.modus('zuordnen', zuordnen), mittelwert: U.modus('mittelwert', mittelwert, { fallen: { NUR_RAENDER: 0.3, GEWICHTE_VERGESSEN: 0.3 } }) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
