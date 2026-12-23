/* S11 Dreiecke konstruieren – passende Planfigur, nächster Konstruktionsschritt, konstruierbar oder nicht.
   Gezeichnet wird auf Papier; die App übt die Entscheidungen davor. Bezeichnungen: Seite a liegt gegenüber von A, α liegt bei A.
   Aufgabenbeschreibung nach core/components/uebung.js. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { zahl, svg, strich, schrift, winkel, vieleck } = U;
  const B = Math.PI / 180, W = { A: 'α', B: 'β', C: 'γ' }, cm = x => zahl(x) + ' cm', grad = x => x + '°';

  /** Dreieck aus den Winkeln bei A und B, eingepasst in b × h; liefert Bildpunkte */
  function punkte(al, be, b, h, x0, y0) {
    const l = Math.sin(be * B) / Math.sin((180 - al - be) * B), C = [l * Math.cos(al * B), l * Math.sin(al * B)], xs = [0, 1, C[0]], s = Math.min(b / (Math.max(...xs) - Math.min(...xs)), h / C[1]), x = x0 + (b - s * (Math.max(...xs) - Math.min(...xs))) / 2 - s * Math.min(...xs), y = y0 + (h + s * C[1]) / 2;
    return { A: [x, y], B: [x + s, y], C: [x + s * C[0], y - s * C[1]] };
  }
  const M = P => ['x', 'y'].map((_, i) => (P.A[i] + P.B[i] + P.C[i]) / 3);
  const aussen = (P, p, d) => { const m = M(P), l = Math.hypot(p[0] - m[0], p[1] - m[1]); return [p[0] + (p[0] - m[0]) / l * d, p[1] + (p[1] - m[1]) / l * d]; };
  const seite = (P, s) => ({ a: [P.B, P.C], b: [P.A, P.C], c: [P.A, P.B] })[s];
  const mitte = ([p, q]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  /** Beschriftung neben eine Seite, auf der dem Dreieck abgewandten Seite */
  function seitenText(P, s, t) { const [p, q] = seite(P, s), m = mitte([p, q]), c = P[{ a: 'A', b: 'B', c: 'C' }[s]]; let n = [-(q[1] - p[1]), q[0] - p[0]]; const l = Math.hypot(...n); n = [n[0] / l, n[1] / l]; if ((c[0] - m[0]) * n[0] + (c[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]]; return schrift(m[0] + n[0] * 14, m[1] + n[1] * 14, t, '', Math.abs(n[0]) < 0.35 ? 'middle' : n[0] > 0 ? 'start' : 'end'); }
  const ECK = { A: ['B', 'C'], B: ['A', 'C'], C: ['A', 'B'] };

  /* ---------- 1 Planfigur ---------- */
  /** st: { seiten: {a: 5}, winkel: {A: 40} } → Planfigur mit genau diesen Angaben */
  function plan(st, x0, y0, b, h, name) {
    const P = punkte(52, 64, b - 92, h - 62, x0 + 46, y0 + 24); let s = vieleck([P.A, P.B, P.C]);
    for (const e in st.winkel) s += winkel(P[e], P[ECK[e][0]], P[ECK[e][1]], '', 'geg', 30) + schrift(...[P[e]].flatMap(p => { const m = M(P), l = Math.hypot(m[0] - p[0], m[1] - p[1]); return [p[0] + (m[0] - p[0]) / l * 21, p[1] + (m[1] - p[1]) / l * 21]; }), W[e], 'ub-tgeg');
    for (const k in st.seiten) s += strich(...seite(P, k), 'dr-geg') + seitenText(P, k, k);
    return s + ['A', 'B', 'C'].map(e => schrift(...aussen(P, P[e], 16), e)).join('') + (name ? schrift(x0 + 14, y0 + 14, name, 'dr-name') : '');
  }
  const angaben = st => [...Object.entries(st.seiten).map(([k, v]) => k + ' = ' + cm(v)), ...Object.entries(st.winkel).map(([k, v]) => W[k] + ' = ' + grad(v))].join(',  ');
  const gleichSt = (x, y) => ['seiten', 'winkel'].every(k => Object.keys(x[k]).sort().join() === Object.keys(y[k]).sort().join());
  function planfigur(level, lp, rng) {
    const len = () => rng.int(7, 19) / 2, w = () => rng.int(5, 14) * 5, eck = rng.pick(['A', 'B', 'C']), an = { A: ['b', 'c'], B: ['a', 'c'], C: ['a', 'b'] }[eck], gegen = eck.toLowerCase(), art = rng.pick(level === 1 ? ['sws', 'wsw'] : ['sws', 'wsw', 'hoehe', 'ssw']);
    const S = (s, wi) => ({ seiten: Object.fromEntries(s.map(k => [k, len()])), winkel: Object.fromEntries(wi.map(k => [k, w()])) }), andere = ['A', 'B', 'C'].filter(e => e !== eck);
    let wahr, falsch;
    if (art === 'sws') { wahr = S(an, [eck]); falsch = [[S(an, [andere[0]]), 'WINKEL_FALSCHE_ECKE'], [S([gegen, an[0]], [eck]), 'SEITE_GEGENUEBER'], [S(an, [andere[1]]), 'WINKEL_FALSCHE_ECKE']]; }
    else if (art === 'wsw') { wahr = S([gegen], andere); falsch = [[S([an[0]], andere), 'SEITE_GEGENUEBER'], [S([gegen], [eck, andere[0]]), 'WINKEL_FALSCHE_ECKE'], [S([an[1]], andere), 'SEITE_GEGENUEBER']]; }
    else if (art === 'ssw') { wahr = S([gegen, an[0]], [eck]); falsch = [[S(an, [eck]), 'SEITE_GEGENUEBER'], [S([gegen, an[0]], [andere[0]]), 'WINKEL_FALSCHE_ECKE'], [S([gegen, an[1]], [eck]), 'SEITE_GEGENUEBER']]; }
    else { wahr = S([gegen], [eck, andere[0]]); falsch = [[S([gegen], andere), 'WINKEL_FALSCHE_ECKE'], [S([an[0]], [eck, andere[0]]), 'SEITE_GEGENUEBER'], [S([an[1]], [eck, andere[0]]), 'SEITE_GEGENUEBER']]; }
    const g = [wahr], fs = []; for (const [s, c] of falsch) if (!g.some(x => gleichSt(x, s))) { g.push(s); fs.push([s, c]); }
    const misch = rng.shuffle(g), N = s => 'ABCD'[misch.indexOf(s)].replace(/./, c => '(' + ('ABCD'.indexOf(c) + 1) + ')');
    return { key: angaben(wahr) + misch.indexOf(wahr), frage: T('dr.q.plan'), text: T('dr.s.gegeben', { a: angaben(wahr) }), bild: svg(490, 380, misch.map((s, i) => plan(s, (i % 2) * 245, Math.floor(i / 2) * 190, 245, 186, N(s))).join(''), T('dr.bild.plan')), antwort: { typ: 'wahl', wert: N(wahr), liste: misch.map((_, i) => '(' + (i + 1) + ')') }, falsch: fs.map(([s, c]) => [N(s), c]), h1: T('dr.h1.plan'), h2: T('dr.h2.plan', { v: N(wahr) }), daten: { wahr, misch } };
  }

  /* ---------- 2 Nächster Schritt ---------- */
  // Zustand der Zeichnung: P Punkte, teile = was schon zu sehen ist
  function zeichnung(P, teile, d) {
    let s = ''; const strahl = (e, w) => { const p = P[e], k = 330; return strich(p, [p[0] + k * Math.cos(w * B), p[1] - k * Math.sin(w * B)], 'dr-hilf'); };
    const bogen = (e, r, m) => { const p = P[e], q = P.C, a = Math.atan2(q[1] - p[1], q[0] - p[0]), R = Math.hypot(q[0] - p[0], q[1] - p[1]), x = w => (Math.round((p[0] + R * Math.cos(w)) * 10) / 10) + ' ' + (Math.round((p[1] + R * Math.sin(w)) * 10) / 10); return `<path class="dr-bogen" d="M${x(a - 0.35)}A${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${x(a + 0.35)}"/>`; };
    s += strich(P.A, P.B) + schrift(P.A[0] - 14, P.A[1] + 12, 'A') + schrift(P.B[0] + 14, P.B[1] + 12, 'B') + schrift((P.A[0] + P.B[0]) / 2, P.A[1] + 20, cm(d.c));
    if (teile.includes('alpha')) s = winkel(P.A, P.B, P.C, grad(d.al), 'geg') + strahl('A', d.al) + s;
    if (teile.includes('beta')) s = winkel(P.B, P.A, P.C, grad(d.be), 'geg') + strahl('B', 180 - d.be) + s;
    if (teile.includes('bogenA')) s += bogen('A'); if (teile.includes('bogenB')) s += bogen('B');
    if (teile.includes('C')) s += `<circle cx="${P.C[0].toFixed(1)}" cy="${P.C[1].toFixed(1)}" r="5" class="dr-punkt"/>` + schrift(P.C[0] + 16, P.C[1] - 10, 'C');
    return svg(470, 330, `<svg x="0" y="0" width="470" height="330">${s}</svg>`, T('dr.bild.schritt'));
  }
  const rundeCm = x => Math.round(x * 10) / 10;
  function schritt(level, lp, rng) {
    const art = rng.pick(level === 1 ? ['sws', 'wsw'] : ['sss', 'swsB', 'wsw3']); let al, be, c, a, b;
    do { al = rng.int(7, 16) * 5; be = rng.int(7, 16) * 5; c = rng.int(8, 15) / 2; b = rundeCm(c * Math.sin(be * B) / Math.sin((180 - al - be) * B)); a = rundeCm(c * Math.sin(al * B) / Math.sin((180 - al - be) * B)); } while (180 - al - be < 30 || Math.max(a, b) > 11 || Math.abs(a - b) < 0.5 || Math.abs(a - c) < 0.3 || Math.abs(b - c) < 0.3 || al === be || Math.abs(180 - al - be - al) < 3 || Math.abs(180 - al - be - be) < 3);
    const ga = 180 - al - be, P = punkte(al, be, 300, 230, 85, 45), d = { c, al, be }, s = (k, v) => T('dr.w.' + k, v);
    const sA = s('winkel', { w: 'α', g: al, p: 'A' }), sB = s('winkel', { w: 'β', g: be, p: 'B' }), bA = s('kreis', { p: 'A', r: zahl(b) }), bB = s('kreis', { p: 'B', r: zahl(a) }), sch = s('schnitt'), fertig = s('verbinde'), stA = s('abtragen', { p: 'A', r: zahl(b) }), stB = s('abtragen', { p: 'B', r: zahl(a) });
    let geg, folge;      // folge: [schon gezeichnet, richtiger Schritt, Ablenker]
    if (art === 'sws') { geg = `c = ${cm(c)},  b = ${cm(b)},  α = ${grad(al)}`; folge = [[[], sA, [[s('winkel', { w: 'α', g: al, p: 'B' }), 'FALSCHE_ECKE'], [bB.replace(zahl(a), zahl(b)), 'FALSCHER_MITTELPUNKT'], [fertig, 'ZU_FRUEH']]], [['alpha'], stA, [[stB.replace(zahl(a), zahl(b)), 'FALSCHER_MITTELPUNKT'], [sch, 'ZU_FRUEH'], [s('winkel', { w: 'α', g: al, p: 'B' }), 'FALSCHE_ECKE']]], [['alpha', 'C'], fertig, [[s('winkel', { w: 'α', g: al, p: 'B' }), 'FALSCHE_ECKE'], [stB.replace(zahl(a), zahl(b)), 'FALSCHER_MITTELPUNKT'], [s('mitte'), 'UNNOETIG']]]]; }
    else if (art === 'swsB') { geg = `c = ${cm(c)},  a = ${cm(a)},  β = ${grad(be)}`; folge = [[[], sB, [[s('winkel', { w: 'β', g: be, p: 'A' }), 'FALSCHE_ECKE'], [bA.replace(zahl(b), zahl(a)), 'FALSCHER_MITTELPUNKT'], [sch, 'ZU_FRUEH']]], [['beta'], stB, [[stA.replace(zahl(b), zahl(a)), 'FALSCHER_MITTELPUNKT'], [fertig, 'ZU_FRUEH'], [s('winkel', { w: 'β', g: be, p: 'A' }), 'FALSCHE_ECKE']]]]; }
    else if (art === 'wsw') { geg = `c = ${cm(c)},  α = ${grad(al)},  β = ${grad(be)}`; folge = [[[], sA, [[s('winkel', { w: 'α', g: al, p: 'B' }), 'FALSCHE_ECKE'], [s('winkel', { w: 'β', g: be, p: 'A' }), 'FALSCHE_ECKE'], [sch, 'ZU_FRUEH']]], [['alpha'], sB, [[s('winkel', { w: 'β', g: be, p: 'A' }), 'FALSCHE_ECKE'], [sch, 'ZU_FRUEH'], [s('kreis', { p: 'B', r: zahl(c) }), 'UNNOETIG']]], [['alpha', 'beta'], sch, [[s('mitte'), 'UNNOETIG'], [s('kreis', { p: 'A', r: zahl(c) }), 'UNNOETIG'], [s('winkel', { w: 'β', g: be, p: 'A' }), 'FALSCHE_ECKE']]]]; }
    else if (art === 'wsw3') { geg = `c = ${cm(c)},  α = ${grad(al)},  γ = ${grad(ga)}`; folge = [[[], s('drittwinkel', { g: be }), [[s('winkel', { w: 'γ', g: ga, p: 'B' }), 'FALSCHE_ECKE'], [s('drittwinkel', { g: 360 - al - ga > 180 ? al + ga : 360 - al - ga }), 'WINKELSUMME'], [s('kreis', { p: 'A', r: zahl(c) }), 'UNNOETIG']]], [['alpha'], sB, [[s('winkel', { w: 'γ', g: ga, p: 'B' }), 'FALSCHE_ECKE'], [sch, 'ZU_FRUEH'], [fertig, 'ZU_FRUEH']]]]; }
    else { geg = `c = ${cm(c)},  a = ${cm(a)},  b = ${cm(b)}`; const fA = s('kreis', { p: 'A', r: zahl(a) }), fB = s('kreis', { p: 'B', r: zahl(b) }); folge = [[[], bA, [[fA, 'FALSCHER_MITTELPUNKT'], [fB, 'FALSCHER_MITTELPUNKT'], [sch, 'ZU_FRUEH']]], [['bogenA'], bB, [[fB, 'FALSCHER_MITTELPUNKT'], [sch, 'ZU_FRUEH'], [s('mitte'), 'UNNOETIG']]], [['bogenA', 'bogenB'], sch, [[s('mitte'), 'UNNOETIG'], [fA, 'FALSCHER_MITTELPUNKT'], [s('winkel', { w: 'α', g: 90, p: 'A' }), 'UNNOETIG']]]]; }
    const i = rng.int(0, folge.length - 1), [teile, wahr, falsch] = folge[i];
    return { key: [art, al, be, c, i].join(), frage: T('dr.q.schritt'), text: T('dr.s.gegeben', { a: geg }), bild: zeichnung(P, teile, d), antwort: { typ: 'wahl', wert: wahr }, falsch, h1: T('dr.h1.' + (art === 'sss' ? 'sss' : art === 'wsw3' && i === 0 ? 'dritt' : 'schritt')), h2: T('dr.h2.schritt', { v: wahr }), ab: level === 1 ? 'I' : 'II', daten: { art, al, be, a, b, c, i } };
  }

  /* ---------- 3 Konstruierbar? ---------- */
  function moeglich(level, lp, rng) {
    const A = ['ja', 'summe', 'seiten'].concat(level === 3 ? 'gleich' : []), art = rng.pick(A.concat('ja')), L = k => T('dr.m.' + k); let t, h2, v, d;
    const code = f => (art === 'ja' ? 'DOCH_MOEGLICH' : f === 'ja' ? { summe: 'WINKELSUMME', seiten: 'DREIECKSUNGLEICHUNG', gleich: 'BASISWINKEL' }[art] : 'FALSCHER_GRUND');
    const form = art === 'ja' ? rng.pick(level === 3 ? ['s', 'w', 'g'] : ['s', 'w']) : { summe: 'w', seiten: 's', gleich: 'g' }[art];
    if (form === 's') { let x; do { x = [rng.int(4, 24) / 2, rng.int(4, 24) / 2, rng.int(4, 24) / 2]; const so = x.slice().sort((p, q) => p - q); d = so[0] + so[1] - so[2]; } while (art === 'ja' ? d < 1 : d > 0 || d < -6); const so = x.slice().sort((p, q) => p - q); t = `a = ${cm(x[0])},  b = ${cm(x[1])},  c = ${cm(x[2])}`; h2 = T(art === 'ja' ? 'dr.h2.sja' : 'dr.h2.snein', { s: zahl(so[0] + so[1]), l: zahl(so[2]) }); v = { seiten: x }; }
    else if (form === 'w') {
      const drei = level === 3 || rng.chance(0.5); let al, be, ga; if (drei) { do { al = rng.int(25, 105); be = rng.int(25, 95); ga = 180 - al - be; } while (ga < 15); if (art !== 'ja') ga += rng.pick([-12, -10, 8, 10, 12, 20]); t = `α = ${grad(al)},  β = ${grad(be)},  γ = ${grad(ga)}`; h2 = T(art === 'ja' ? 'dr.h2.wja' : 'dr.h2.wnein', { s: al + be + ga }); v = { winkel: [al, be, ga] }; }
      else { if (art === 'ja') do { al = rng.int(30, 120); be = rng.int(20, 100); } while (al + be > 165); else do { al = rng.int(80, 130); be = rng.int(60, 120); } while (al + be < 182); t = `c = ${cm(rng.int(8, 16) / 2)},  α = ${grad(al)},  β = ${grad(be)}`; h2 = T(art === 'ja' ? 'dr.h2.w2ja' : 'dr.h2.w2nein', { s: al + be }); v = { zwei: [al, be] }; }
    } else { const w = rng.int(35, 75), x = rng.int(8, 16) / 2, y = art === 'ja' ? x : x + rng.pick([-1.5, -1, 1, 1.5]), [p, q, sp, sq] = rng.pick([['α', 'β', 'a', 'b'], ['β', 'γ', 'b', 'c'], ['α', 'γ', 'a', 'c']]); t = `${p} = ${q} = ${grad(w)},  ${sp} = ${cm(x)},  ${sq} = ${cm(y)}`; h2 = T(art === 'ja' ? 'dr.h2.gja' : 'dr.h2.gnein', { p, q, x: sp, y: sq }); v = { basis: [x, y] }; }
    return { key: t, frage: T('dr.q.moeglich'), text: T('dr.s.moeglich'), term: t, antwort: { typ: 'wahl', wert: L(art), liste: A.map(L) }, falsch: A.filter(k => k !== art).map(k => [L(k), code(k)]), h1: T('dr.h1.moeglich.' + form), h2, ab: 'II', daten: v };
  }

  LA.app = { modes: { planfigur: U.modus('planfigur', planfigur), schritt: U.modus('schritt', schritt), moeglich: U.modus('moeglich', moeglich) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
