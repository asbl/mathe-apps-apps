/* S4 Winkel in Figuren – Geradenkreuzungen, Parallelen, Dreiecke, Vierecke, zusammengesetzte Figuren.
   Jede Zeichnung wird aus den echten Winkelgrößen berechnet. Gegebene Winkel sind blau, der gesuchte Winkel α ist orange. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { svg, strich, vieleck, schrift, winkel, dazu } = U;
  const B = Math.PI / 180, B0 = 460, H0 = 330;
  const an = (p, w, l) => [p[0] + l * Math.cos(w * B), p[1] - l * Math.sin(w * B)];               // Winkel mathematisch positiv, y nach oben
  const grad = w => w + '°';

  /** Punkte { name: [x, y] } (y nach oben) auf die Zeichenfläche einpassen */
  function passe(ps, rand) {
    const xs = Object.values(ps).map(p => p[0]), ys = Object.values(ps).map(p => p[1]), r = rand || 42, x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((B0 - 2 * r) / (x1 - x0), (H0 - 2 * r) / (y1 - y0)), dx = (B0 - s * (x1 - x0)) / 2, dy = (H0 - s * (y1 - y0)) / 2, o = {};
    for (const k in ps) o[k] = [dx + (ps[k][0] - x0) * s, H0 - dy - (ps[k][1] - y0) * s];
    return o;
  }
  /** Dreieck mit A = (0|0), B = (1|0) aus den Winkeln bei A und B */
  const dreieckAus = (a, b) => { const l = Math.sin(b * B) / Math.sin((180 - a - b) * B); return { A: [0, 0], B: [1, 0], C: [l * Math.cos(a * B), l * Math.sin(a * B)] }; };
  const mitte = l => [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length];
  /** Eckpunkt-Buchstaben nach außen schreiben */
  const namen = (p, ks, m) => ks.map(k => { const d = Math.hypot(p[k][0] - m[0], p[k][1] - m[1]) || 1; return schrift(p[k][0] + (p[k][0] - m[0]) / d * 20, p[k][1] + (p[k][1] - m[1]) / d * 20, k); }).join('');
  /** kleiner Querstrich: gleich lange Strecken */
  const gleichlang = (p, q) => { const m = mitte([p, q]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l * 9, (q[0] - p[0]) / l * 9]; return strich([m[0] - n[0], m[1] - n[1]], [m[0] + n[0], m[1] + n[1]]); };
  // hilf: Zeichnung der Hilfslinien je Hilfestufe, wird in das Aufgabenbild gelegt
  const aufgabe = (o) => Object.assign({ ersatzbild: o.hilf ? dazu(o.bild, ...o.hilf) : null, frage: T('wi.q'), antwort: { typ: 'zahl', wert: o.v, komma: false } }, o);
  const text = (k, v) => ({ h1: T(k + '.1', v), h2: T(k + '.2', v) });

  /* ---------- 1 Geraden ---------- */
  function geraden(level, lp, rng) {
    if (level < 3) {
      const w = rng.chance(0.5) ? rng.int(35, 78) : rng.int(102, 145), dreh = rng.int(-12, 12);
      const strahl = P => [an(P, dreh, 74), an(P, dreh + w, 74), an(P, dreh + 180, 74), an(P, dreh + 180 + w, 74)];
      const sektor = i => (i % 2 ? 180 - w : w), lin = (P, a, l) => strich(an(P, a, l), an(P, a + 180, l));
      if (level === 1) {
        const P = [B0 / 2, H0 / 2], s = strahl(P), i = rng.int(0, 3), k = rng.int(1, 3), j = (i + k) % 4, geg = sektor(i), v = sektor(j);
        return aufgabe({ key: [w, i, j].join(), v, bild: svg(B0, H0, winkel(P, s[i], s[(i + 1) % 4], grad(geg), 'geg') + winkel(P, s[j], s[(j + 1) % 4], 'α', 'ges') + lin(P, dreh, 200) + lin(P, dreh + w, 150), 'Zwei Geraden schneiden sich'),
          falsch: [[180 - v, 'NEBEN_SCHEITEL'], [90 - geg, 'ZU_90'], [360 - geg, 'ZU_360']], ...text(k === 2 ? 'wi.scheitel' : 'wi.neben', { geg, v }), daten: { art: 'kreuz', geg, k } });
      }
      const p = [[B0 / 2 - 75 / Math.tan(w * B), 245], [B0 / 2 + 75 / Math.tan(w * B), 95]];
      const st = X => [an(X, 0, 74), an(X, w, 74), an(X, 180, 74), an(X, 180 + w, 74)], i = rng.int(0, 3), j = rng.int(0, 3), geg = sektor(i), v = sektor(j), s = st(p[0]), q = st(p[1]), q0 = p[1];
      return aufgabe({ key: ['p', w, i, j].join(), v, text: T('wi.t.parallel'), bild: svg(B0, H0, winkel(p[0], s[i], s[(i + 1) % 4], grad(geg), 'geg') + winkel(p[1], q[j], q[(j + 1) % 4], 'α', 'ges') + strich([20, 245], [440, 245]) + strich([20, 95], [440, 95]) + strich(an(p[0], w, -85 / Math.sin(w * B)), an(p[1], w, 80 / Math.sin(w * B))) + schrift(448, 80, 'h') + schrift(448, 230, 'g'), 'Zwei parallele Geraden und eine Querlinie'),
        falsch: [[180 - v, 'STUFEN_NEBEN'], [90 - geg, 'ZU_90']], ...text(v === geg ? 'wi.stufe' : 'wi.stufeneben', { geg, v }), hilf: i === j ? null : ['', grad(geg)].map(t => winkel(q0, q[i], q[(i + 1) % 4], t, 'zwi')), daten: { art: 'parallel', geg, gleich: (i + j) % 2 === 0 } });
    }
    if (rng.chance(0.5)) {
      const a = rng.int(35, 62), b = rng.int(35, 62), c = [345, rng.int(140, 190)], A = [c[0] - (c[1] - 50) / Math.tan(a * B), 50], D = [c[0] - (280 - c[1]) / Math.tan(b * B), 280], v = a + b;
      return aufgabe({ key: ['z', a, b].join(), v, text: T('wi.t.parallel'), bild: svg(B0, H0, winkel(A, [A[0] + 99, 50], c, grad(a), 'geg') + winkel(D, [D[0] + 99, 280], c, grad(b), 'geg') + winkel(c, A, D, 'α', 'ges') + strich([20, 50], [440, 50]) + strich([20, 280], [440, 280]) + strich(A, c) + strich(D, c) + schrift(448, 34, 'h') + schrift(448, 264, 'g'), 'Knick zwischen zwei parallelen Geraden'),
        falsch: [[180 - a - b, 'WINKELSUMME_UNPASSEND'], [360 - v, 'ZU_360'], [Math.abs(a - b), 'DIFFERENZ']], ...text('wi.knick', { a, b, v }), weg: [grad(a) + ' + ' + grad(b) + ' = ' + grad(v)], ab: 'II', hilf: ['', 1].map(t => strich([20, c[1]], [440, c[1]], 'ub-hilf') + (t ? winkel(c, [c[0] - 90, c[1]], A, grad(a), 'zwi', 62) + winkel(c, [c[0] - 90, c[1]], D, grad(b), 'zwi', 62) : '')), daten: { art: 'knick', a, b } });
    }
    const a = rng.int(38, 72), b = rng.int(38, 72), c = 180 - a - b, obenGes = rng.chance(0.5), v = obenGes ? c : b, h = 210, K = [B0 / 2, 60], P = [K[0] - h / Math.tan(a * B), 60 + h], Q = [K[0] + h / Math.tan(b * B), 60 + h];
    const links = winkel(K, [K[0] - 90, 60], P, grad(a), 'geg', 40);
    return aufgabe({ key: ['d', a, b, obenGes].join(), v, text: T('wi.t.parallel'), bild: svg(B0, H0, (obenGes ? winkel(P, Q, K, grad(a), 'geg') + winkel(K, [K[0] + 90, 60], Q, grad(b), 'geg', 40) + winkel(K, P, Q, 'α', 'ges', 58) : links + winkel(K, P, Q, grad(c), 'geg', 58) + winkel(Q, P, K, 'α', 'ges')) + strich([20, 60], [440, 60]) + strich([20, 270], [440, 270]) + strich(P, K) + strich(Q, K) + schrift(448, 44, 'h') + schrift(448, 254, 'g'), 'Dreieck zwischen zwei parallelen Geraden'),
      falsch: [[obenGes ? 180 - a : a, 'FALSCHER_WECHSELWINKEL'], [obenGes ? a + b : a + c, 'NICHT_VON_180'], [90 - b, 'ZU_90']], ...text(obenGes ? 'wi.wechseloben' : 'wi.wechselunten', { a, b, c, v }), weg: [grad(180) + ' − ' + grad(a) + ' − ' + grad(obenGes ? b : c) + ' = ' + grad(v)], ab: 'II', hilf: ['', 1].map(t => (obenGes ? winkel(K, [K[0] - 90, 60], P, t ? grad(a) : '', 'zwi', 40) : winkel(K, [K[0] + 90, 60], Q, t ? grad(b) : '', 'zwi', 40))), daten: { art: 'summe', a, b: obenGes ? b : c } });
  }

  /* ---------- 2 Dreiecke ---------- */
  function dreiecke(level, lp, rng) {
    const zeig = (P, w, ges, extra, nm) => { const m = mitte([P.A, P.B, P.C]), E = { A: [P.B, P.C], B: [P.C, P.A], C: [P.A, P.B] }; return svg(B0, H0, vieleck([P.A, P.B, P.C]) + ['A', 'B', 'C'].map(k => (k === ges ? winkel(P[k], ...E[k], 'α', 'ges') : w[k] ? winkel(P[k], ...E[k], grad(w[k]), 'geg') : '')).join('') + (extra || '') + (nm === false ? '' : namen(P, ['A', 'B', 'C'], m)), 'Dreieck'); };
    if (level === 1) {
      const recht = rng.chance(0.35); let a, b; do { a = recht ? 90 : rng.int(30, 100); b = rng.int(30, 100); } while (180 - a - b < 28 || (!recht && 180 - a - b > 110));
      const W = { A: a, B: b, C: 180 - a - b }, ges = recht ? rng.pick(['B', 'C']) : rng.pick(['A', 'B', 'C']), [x, y] = ['A', 'B', 'C'].filter(k => k !== ges).map(k => W[k]), v = W[ges], P = passe(dreieckAus(a, b));
      return aufgabe({ key: [a, b, ges].join(), v, bild: zeig(P, W, ges), falsch: [[x + y, 'NICHT_VON_180'], [360 - x - y, 'ZU_360'], [180 - x, 'NUR_EINER'], [180 - y, 'NUR_EINER']], ...text('wi.summe', { x, y, v }), weg: ['180° − ' + grad(x) + ' − ' + grad(y) + ' = ' + grad(v)], daten: { art: 'summe', a: x, b: y } });
    }
    if (level === 2) {
      const basis = rng.int(28, 76), spitze = 180 - 2 * basis, P = passe(dreieckAus(basis, basis)), ges = rng.pick(['A', 'B', 'C']), geg = ges === 'C' ? rng.pick(['A', 'B']) : rng.chance(0.75) ? 'C' : (ges === 'A' ? 'B' : 'A'), w = { A: basis, B: basis, C: spitze }, v = w[ges];
      const art = ges === 'C' ? 'spitze' : geg === 'C' ? 'basis' : 'gleich';
      return aufgabe({ key: [basis, ges, geg].join(), v, text: T('wi.t.gleich'), bild: zeig(P, { [geg]: w[geg] }, ges, gleichlang(P.A, P.C) + gleichlang(P.B, P.C)), falsch: art === 'basis' ? [[180 - spitze, 'NICHT_HALBIERT'], [180 - 2 * spitze, 'BASISWINKEL_VERWECHSELT'], [spitze, 'BASISWINKEL_VERWECHSELT'], [spitze / 2, 'NICHT_VON_180']] : art === 'spitze' ? [[basis, 'BASISWINKEL_VERWECHSELT'], [180 - basis, 'NUR_EINER'], [(180 - basis) / 2, 'BASISWINKEL_VERWECHSELT']] : [[180 - 2 * basis, 'BASISWINKEL_VERWECHSELT'], [(180 - basis) / 2, 'BASISWINKEL_VERWECHSELT'], [180 - basis, 'NUR_EINER']],
        ...text('wi.gs.' + art, { geg: w[geg], v }), weg: art === 'basis' ? ['(180° − ' + grad(spitze) + ') : 2 = ' + grad(v)] : art === 'spitze' ? ['180° − 2 · ' + grad(basis) + ' = ' + grad(v)] : [], hilf: art === 'gleich' ? null : [art === 'basis' ? 'α' : grad(basis), grad(basis)].map(t => { const e = ['A', 'B'].find(k => k !== ges && k !== geg); return winkel(P[e], ...{ A: [P.B, P.C], B: [P.C, P.A] }[e], t, 'zwi'); }), daten: { art: 'gs', welche: art, geg: w[geg] } });
    }
    const gs = rng.chance(0.5); let a, b; do { a = rng.int(30, 75); b = gs ? a : rng.int(35, 85); } while (180 - a - b < 28);
    const D = dreieckAus(a, b); D.E = [1.45, 0]; const P = passe(D), aussen = 180 - b, v = 180 - a - b;
    const m = mitte([P.A, P.B, P.C]), bild = svg(B0, H0, vieleck([P.A, P.B, P.C]) + strich(P.B, P.E) + (gs ? '' : winkel(P.A, P.B, P.C, grad(a), 'geg')) + winkel(P.B, P.E, P.C, grad(aussen), 'geg') + winkel(P.C, P.A, P.B, 'α', 'ges') + (gs ? gleichlang(P.A, P.C) + gleichlang(P.B, P.C) : '') + namen(P, ['A', 'C'], m) + schrift(P.B[0], P.B[1] + 20, 'B'), 'Dreieck mit Außenwinkel');
    return aufgabe({ key: ['a', a, b, gs].join(), v, text: gs ? T('wi.t.gleich') : '', bild, falsch: gs ? [[180 - 2 * aussen, 'AUSSENWINKEL'], [b, 'BASISWINKEL_VERWECHSELT'], [aussen / 2, null], [180 - aussen, 'BASISWINKEL_VERWECHSELT']] : [[180 - a - aussen, 'AUSSENWINKEL'], [b, 'NEBENWINKEL_NUR'], [360 - a - aussen, 'ZU_360']], ...text(gs ? 'wi.aussen.gs' : 'wi.aussen', { aussen, b, a, v }),
      weg: ['180° − ' + grad(aussen) + ' = ' + grad(b), gs ? '180° − 2 · ' + grad(b) + ' = ' + grad(v) : '180° − ' + grad(a) + ' − ' + grad(b) + ' = ' + grad(v)], ab: 'II', hilf: ['?', grad(b)].map(t => winkel(P.B, P.C, P.A, t, 'zwi')), daten: { art: 'aussen', gs, a, aussen } });
  }

  /* ---------- 3 Vierecke ---------- */
  function vierecke(level, lp, rng) {
    if (level === 1) {
      for (;;) {
        const a = rng.int(62, 118), b = rng.int(62, 118), d = rng.int(62, 118), c = 360 - a - b - d; if (c < 60 || c > 125) continue;
        const D = [0.62 * Math.cos(a * B), 0.62 * Math.sin(a * B)], r = a + 180 + d, dir = [Math.cos(r * B), Math.sin(r * B)], e = [-Math.cos(b * B), Math.sin(b * B)];        // Strahl D→C trifft Strahl B→C
        const det = dir[0] * -e[1] + dir[1] * e[0], s = ((1 - D[0]) * -e[1] + (0 - D[1]) * -e[0] * -1) / det, t = (dir[0] * (0 - D[1]) - dir[1] * (1 - D[0])) / det;
        if (!(s > 0.35 && t > 0.3 && s < 1.6 && t < 1.4)) continue;
        const C = [1 + t * e[0], t * e[1]], P = passe({ A: [0, 0], B: [1, 0], C, D }), W = { A: a, B: b, C: c, D: d }, E = { A: ['B', 'D'], B: ['C', 'A'], C: ['D', 'B'], D: ['A', 'C'] }, ges = rng.pick(['A', 'B', 'C', 'D']), g3 = ['A', 'B', 'C', 'D'].filter(k => k !== ges).map(k => W[k]), v = W[ges];
        return aufgabe({ key: [a, b, d, ges].join(), v, bild: svg(B0, H0, vieleck([P.A, P.B, P.C, P.D]) + ['A', 'B', 'C', 'D'].map(k => winkel(P[k], P[E[k][0]], P[E[k][1]], k === ges ? 'α' : grad(W[k]), k === ges ? 'ges' : 'geg')).join('') + namen(P, ['A', 'B', 'C', 'D'], mitte([P.A, P.B, P.C, P.D])), 'Viereck'), falsch: [[g3[0] + g3[1] + g3[2], 'NICHT_VON_360'], [Math.abs(g3[0] + g3[1] + g3[2] - 180), 'SUMME_180']], ...text('wi.viereck', { x: g3[0], y: g3[1], z: g3[2], v }), weg: ['360° − ' + g3.map(grad).join(' − ') + ' = ' + grad(v)], daten: { art: 'viereck', g3 } });
      }
    }
    if (level === 2) {
      if (rng.chance(0.5)) {
        const w = rng.int(24, 62), P = passe({ A: [0, 0], B: [Math.cos(w * B), 0], C: [Math.cos(w * B), Math.sin(w * B)], D: [0, Math.sin(w * B)] }), v0 = 90 - w, oben = rng.chance(0.5), v = v0;        // Diagonale AC
        return aufgabe({ key: ['r', w, oben].join(), v, text: T('wi.t.rechteck'), bild: svg(B0, H0, vieleck([P.A, P.B, P.C, P.D]) + strich(P.A, P.C) + winkel(P.A, P.B, P.C, grad(w), 'geg') + (oben ? winkel(P.C, P.A, P.B, 'α', 'ges') : winkel(P.A, P.C, P.D, 'α', 'ges')) + namen(P, ['A', 'B', 'C', 'D'], mitte([P.A, P.C])), 'Rechteck mit Diagonale'), falsch: [[180 - w, 'ZU_180'], [w, 'GLEICH_GESETZT']], ...text('wi.rechteck', { w, v }), weg: ['90° − ' + grad(w) + ' = ' + grad(v)], daten: { art: 'rest90', w } });
      }
      const w = rng.int(48, 78), P = passe({ A: [0, 0], B: [1, 0], C: [1 + 0.62 * Math.cos(w * B), 0.62 * Math.sin(w * B)], D: [0.62 * Math.cos(w * B), 0.62 * Math.sin(w * B)] }), W = { A: w, B: 180 - w, C: w, D: 180 - w }, E = { A: ['B', 'D'], B: ['C', 'A'], C: ['D', 'B'], D: ['A', 'C'] }, [x, y] = rng.shuffle(['A', 'B', 'C', 'D']), v = W[y];
      return aufgabe({ key: ['pg', w, x, y].join(), v, text: T('wi.t.parallelogramm'), bild: svg(B0, H0, vieleck([P.A, P.B, P.C, P.D]) + winkel(P[x], P[E[x][0]], P[E[x][1]], grad(W[x]), 'geg') + winkel(P[y], P[E[y][0]], P[E[y][1]], 'α', 'ges') + namen(P, ['A', 'B', 'C', 'D'], mitte([P.A, P.C])), 'Parallelogramm'), falsch: [[180 - v, 'NACHBAR_GEGENUEBER'], [360 - W[x], 'ZU_360']], ...text(v === W[x] ? 'wi.gegenueber' : 'wi.nachbar', { geg: W[x], v }), daten: { art: 'parallelogramm', geg: W[x], gleich: v === W[x] } });
    }
    const w = rng.int(20, 40), P = passe({ A: [0, 0], B: [Math.cos(w * B), 0], C: [Math.cos(w * B), Math.sin(w * B)], D: [0, Math.sin(w * B)] }), M = mitte([P.A, P.C]), seite = rng.chance(0.5), v = seite ? 2 * w : 180 - 2 * w;
    return aufgabe({ key: ['dd', w, seite].join(), v, text: T('wi.t.rechteck'), bild: svg(B0, H0, vieleck([P.A, P.B, P.C, P.D]) + strich(P.A, P.C) + strich(P.B, P.D) + winkel(P.A, P.B, P.C, grad(w), 'geg', 70) + (seite ? winkel(M, P.B, P.C, 'α', 'ges', 40) : winkel(M, P.A, P.B, 'α', 'ges', 30)) + namen(P, ['A', 'B', 'C', 'D'], M), 'Rechteck mit beiden Diagonalen'), falsch: [[180 - v, 'NEBEN_SCHEITEL'], [90 - w, 'ZU_90'], [180 - w, 'NUR_EINER'], [90, null]], ...text(seite ? 'wi.diag.seite' : 'wi.diag.unten', { w, d: 180 - 2 * w, v }), weg: ['180° − 2 · ' + grad(w) + ' = ' + grad(180 - 2 * w)].concat(seite ? '180° − ' + grad(180 - 2 * w) + ' = ' + grad(v) : []), ab: 'II', hilf: ['', 1].map(t => winkel(P.B, P.A, P.D, t ? grad(w) : '', 'zwi', 70) + (seite ? winkel(M, P.A, P.B, t ? grad(180 - 2 * w) : '', 'zwi', 26) : '')), daten: { art: 'diagonalen', w, seite } });
  }

  /* ---------- 4 Zusammengesetzte Figuren ---------- */
  function kombi(level, lp, rng) {
    const m = P => mitte([P.A, P.B, P.C]);
    if (level === 2) {          // |AD| = |DC|, Winkel CDB gegeben
      const a = rng.int(25, 56); let b; do b = rng.int(35, 80); while (180 - 2 * a - b < 20);
      const X = dreieckAus(a, b), l = Math.hypot(...X.C) / 2 / Math.cos(a * B); X.D = [l, 0]; const P = passe(X), e = 2 * a;
      return aufgabe({ key: [a, b].join(), v: a, text: T('wi.t.ad', { x: 'AD', y: 'CD' }), bild: svg(B0, H0, vieleck([P.A, P.B, P.C]) + strich(P.D, P.C) + winkel(P.D, P.B, P.C, grad(e), 'geg') + winkel(P.A, P.B, P.C, 'α', 'ges') + gleichlang(P.A, P.D) + gleichlang(P.D, P.C) + namen(P, ['A', 'B', 'C'], m(P)) + schrift(P.D[0], P.D[1] + 20, 'D'), 'Dreieck mit Punkt D auf der Seite AB'), falsch: [[180 - e, 'NUR_EINER'], [e, 'BASISWINKEL_VERWECHSELT'], [180 - 2 * e, 'AUSSENWINKEL'], [(180 - e) / 2, 'AUSSENWINKEL']],
        ...text('wi.kette2', { e, i: 180 - e, v: a }), weg: ['180° − ' + grad(e) + ' = ' + grad(180 - e), '(180° − ' + grad(180 - e) + ') : 2 = ' + grad(a)], ab: 'II', hilf: ['?', grad(180 - e)].map(t => winkel(P.D, P.A, P.C, t, 'zwi')), daten: { art: 'kette2', e } });
    }
    if (rng.chance(0.5)) {      // |AD| = |DC| = |CB|
      const a = rng.int(24, 40), X = dreieckAus(a, 2 * a), l = Math.hypot(...X.C) / 2 / Math.cos(a * B); X.D = [l, 0]; const P = passe(X), beta = rng.chance(0.5), v = beta ? 2 * a : 180 - 4 * a;
      return aufgabe({ key: ['k', a, beta].join(), v, text: T('wi.t.adc'), bild: svg(B0, H0, vieleck([P.A, P.B, P.C]) + strich(P.D, P.C) + winkel(P.A, P.B, P.C, grad(a), 'geg', 58) + (beta ? winkel(P.B, P.C, P.A, 'α', 'ges') : winkel(P.C, P.D, P.B, 'α', 'ges')) + gleichlang(P.A, P.D) + gleichlang(P.D, P.C) + gleichlang(P.C, P.B) + namen(P, ['A', 'B', 'C'], m(P)) + schrift(P.D[0], P.D[1] + 20, 'D'), 'Dreieck mit drei gleich langen Strecken'), falsch: [[a, 'BASISWINKEL_VERWECHSELT'], [180 - 2 * a, beta ? 'AUSSENWINKEL' : 'NUR_EINER'], [beta ? 180 - 4 * a : 2 * a, 'ANDERER_WINKEL']],
        ...text(beta ? 'wi.kette3.beta' : 'wi.kette3.gamma', { a, z: 2 * a, v }), weg: ['180° − 2 · ' + grad(a) + ' = ' + grad(180 - 2 * a), '180° − ' + grad(180 - 2 * a) + ' = ' + grad(2 * a)].concat(beta ? [] : '180° − 2 · ' + grad(2 * a) + ' = ' + grad(v)), ab: 'II', hilf: ['?', grad(2 * a)].map(t => winkel(P.D, P.B, P.C, t, 'zwi')), daten: { art: 'kette3', a, beta } });
    }
    let a, b; do { a = rng.int(32, 80); b = rng.int(32, 80); } while ((a + b) % 2 || 180 - a - b < 44 || Math.abs(a - b) < 6);   // Winkelhalbierende von γ
    const c = 180 - a - b, X = dreieckAus(a, b), la = Math.hypot(X.C[0], X.C[1]), lb = Math.hypot(X.C[0] - 1, X.C[1]); X.D = [la / (la + lb), 0]; const P = passe(X), v = 180 - a - c / 2;
    return aufgabe({ key: ['w', a, b].join(), v, text: T('wi.t.halb'), bild: svg(B0, H0, vieleck([P.A, P.B, P.C]) + strich(P.C, P.D) + winkel(P.A, P.B, P.C, grad(a), 'geg') + winkel(P.B, P.C, P.A, grad(b), 'geg') + winkel(P.D, P.C, P.A, 'α', 'ges', 30) + namen(P, ['A', 'B', 'C'], m(P)) + schrift(P.D[0], P.D[1] + 20, 'D'), 'Dreieck mit Winkelhalbierender'), falsch: [[90, 'HOEHE_STATT_HALBIERENDE'], [c, 'ANDERER_WINKEL'], [c / 2, 'ANDERER_WINKEL'], [180 - v, 'NEBEN_SCHEITEL'], [180 - a - c, 'NICHT_HALBIERT']],
      ...text('wi.halb', { a, b, c, h: c / 2, v }), weg: ['180° − ' + grad(a) + ' − ' + grad(b) + ' = ' + grad(c), '180° − ' + grad(a) + ' − ' + grad(c / 2) + ' = ' + grad(v)], ab: 'II', hilf: ['?', grad(c / 2)].map(t => winkel(P.C, P.D, P.A, t, 'zwi', 60)), daten: { art: 'halb', a, b } });
  }

  LA.app = { modes: { geraden: U.modus('geraden', geraden), dreiecke: U.modus('dreiecke', dreiecke), vierecke: U.modus('vierecke', vierecke), kombi: U.modus('kombi', kombi) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
