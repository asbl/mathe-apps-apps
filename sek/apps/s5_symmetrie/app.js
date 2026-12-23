/* S5 Symmetrie erkennen – Achsen zählen, Figuren einordnen, Zeichen auswählen (Format des Wettbewerbs), Muster ergänzen.
   Figuren bestehen aus Vielecken, Strecken und Kreisen in [−1, 1]². Ihre Symmetrie berechnet `symmetrie()` aus den Koordinaten,
   sie steht nirgends von Hand. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i), h = (...a) => LA.h(...a);
  const B = Math.PI / 180;

  /* ---------- Figuren: v = Vieleck, s = Streckenzug, k = Kreis [x, y, r, voll?] ---------- */
  const v = (...p) => ({ t: 'v', p }), s = (...p) => ({ t: 's', p }), k = (x, y, r, voll) => ({ t: 'k', p: [[x, y]], r, voll: !!voll });
  const kranz = (n, r, start) => Array.from({ length: n }, (_, i) => [r * Math.cos((start + 360 * i / n) * B), r * Math.sin((start + 360 * i / n) * B)]);
  const stern = (n, r) => { const a = kranz(n, 1, 90), b = kranz(n, r, 90 + 180 / n); return v(...a.flatMap((p, i) => [p, b[i]])); };
  const box = (x, y, b, ho) => v([x - b, y - ho], [x + b, y - ho], [x + b, y + ho], [x - b, y + ho]);
  const FIG = {
    dreieck: [v(...kranz(3, 1, 90))], quadrat: [box(0, 0, 0.8, 0.8)], rechteck: [box(0, 0, 1, 0.55)], raute: [v([0, 1], [0.6, 0], [0, -1], [-0.6, 0])],
    parallelogramm: [v([-1, -0.5], [0.5, -0.5], [1, 0.5], [-0.5, 0.5])], sechseck: [v(...kranz(6, 1, 0))], fuenfeck: [v(...kranz(5, 1, 90))], achteck: [v(...kranz(8, 1, 22.5))],
    gleichschenklig: [v([0, 1], [0.6, -0.9], [-0.6, -0.9])], drachen: [v([0, 1], [0.6, 0.35], [0, -1], [-0.6, 0.35])], trapez: [v([-1, -0.6], [1, -0.6], [0.5, 0.6], [-0.5, 0.6])],
    schief: [v([-0.9, -0.7], [1, -0.7], [-0.4, 0.8])], pfeil: [v([0, 1], [0.7, 0.2], [0.28, 0.2], [0.28, -1], [-0.28, -1], [-0.28, 0.2], [-0.7, 0.2])],
    doppelpfeil: [v([1, 0], [0.45, 0.55], [0.45, 0.2], [-0.45, 0.2], [-0.45, 0.55], [-1, 0], [-0.45, -0.55], [-0.45, -0.2], [0.45, -0.2], [0.45, -0.55])],
    stern5: [stern(5, 0.42)], stern4: [stern(4, 0.4)], stern6: [stern(6, 0.58)], plus: [v([0.3, 1], [0.3, 0.3], [1, 0.3], [1, -0.3], [0.3, -0.3], [0.3, -1], [-0.3, -1], [-0.3, -0.3], [-1, -0.3], [-1, 0.3], [-0.3, 0.3], [-0.3, 1])],
    blitz: [v([0.35, 1], [-0.45, -0.1], [-0.02, -0.1], [-0.35, -1], [0.45, 0.1], [0.02, 0.1])], haus: [v([-0.7, -0.9], [0.7, -0.9], [0.7, 0.2], [0, 0.95], [-0.7, 0.2]), box(0, -0.55, 0.17, 0.35)],
    treppe: [v([-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [0.3, 0.9], [0.3, 0.3], [-0.3, 0.3], [-0.3, -0.3], [-0.9, -0.3])], ecke: [v([-0.8, 0.9], [-0.8, -0.9], [0.8, -0.9], [0.8, -0.3], [-0.2, -0.3], [-0.2, 0.9])],
    haken: [v([-0.7, 1], [-0.7, -0.9], [0.8, -0.9], [0.8, -0.45], [-0.2, -0.45], [-0.2, 1])], propeller: [v([0, 0], [0.35, 1], [-0.35, 1]), v([0, 0], [-0.35, -1], [0.35, -1])],
    windrad: [0, 120, 240].map(w => v([0, 0], [Math.cos((w + 90) * B), Math.sin((w + 90) * B)], [0.75 * Math.cos((w + 52) * B), 0.75 * Math.sin((w + 52) * B)])),
    prozent: [k(-0.55, 0.55, 0.3), k(0.55, -0.55, 0.3), s([-0.7, -0.9], [0.7, 0.9])], einfahrt: [k(0, 0, 1), box(0, 0, 0.62, 0.17)], brille: [k(-0.55, 0, 0.42), k(0.55, 0, 0.42), s([-0.13, 0], [0.13, 0])],
    ampel: [box(0, 0, 0.42, 1), k(0, 0.62, 0.24), k(0, 0, 0.24), k(0, -0.62, 0.24, true)], schild: [k(0, 0, 1), v([-0.55, 0], [0.05, 0.45], [0.05, 0.15], [0.6, 0.15], [0.6, -0.15], [0.05, -0.15], [0.05, -0.45])],
    schleife: [v([0, 0], [1, 0.6], [1, -0.6]), v([0, 0], [-1, 0.6], [-1, -0.6])], wuerfel5: [box(0, 0, 0.95, 0.95), k(-0.5, 0.5, 0.17, true), k(0.5, 0.5, 0.17, true), k(0, 0, 0.17, true), k(-0.5, -0.5, 0.17, true), k(0.5, -0.5, 0.17, true)],
    wuerfel2: [box(0, 0, 0.95, 0.95), k(-0.5, 0.5, 0.17, true), k(0.5, -0.5, 0.17, true)], wuerfel3: [box(0, 0, 0.95, 0.95), k(-0.5, -0.5, 0.17, true), k(0, 0, 0.17, true), k(0.5, 0.5, 0.17, true)], wuerfel6: [box(0, 0, 0.95, 0.95), ...[-0.5, 0.5].flatMap(x => [-0.55, 0, 0.55].map(y => k(x, y, 0.17, true)))],
    A: [s([-0.7, -1], [0, 1], [0.7, -1]), s([-0.42, -0.2], [0.42, -0.2])], E: [s([0.6, 1], [-0.5, 1], [-0.5, -1], [0.6, -1]), s([-0.5, 0], [0.4, 0])], F: [s([0.6, 1], [-0.5, 1], [-0.5, -1]), s([-0.5, 0.1], [0.4, 0.1])], H: [s([-0.6, -1], [-0.6, 1]), s([0.6, -1], [0.6, 1]), s([-0.6, 0], [0.6, 0])],
    K: [s([-0.5, -1], [-0.5, 1]), s([0.6, 1], [-0.5, 0], [0.6, -1])], M: [s([-0.8, -1], [-0.8, 1], [0, -0.1], [0.8, 1], [0.8, -1])], N: [s([-0.65, -1], [-0.65, 1], [0.65, -1], [0.65, 1])], T: [s([-0.75, 1], [0.75, 1]), s([0, 1], [0, -1])], V: [s([-0.7, 1], [0, -1], [0.7, 1])],
    X: [s([-0.65, -1], [0.65, 1]), s([-0.65, 1], [0.65, -1])], Y: [s([-0.7, 1], [0, 0.1], [0.7, 1]), s([0, 0.1], [0, -1])], Z: [s([-0.7, 1], [0.7, 1], [-0.7, -1], [0.7, -1])]
  };
  const NAMEN = Object.keys(FIG);

  /* ---------- Symmetrie aus den Koordinaten ---------- */
  function gleichFigur(a, b) {
    const nah = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.004, reihe = (p, q) => p.every((x, i) => nah(x, q[i]));
    const teil = (x, y) => x.t === y.t && x.p.length === y.p.length && (x.t === 'k' ? nah(x.p[0], y.p[0]) && x.r === y.r && x.voll === y.voll
      : x.t === 's' ? reihe(x.p, y.p) || reihe(x.p, y.p.slice().reverse()) : y.p.some((_, i) => { const q = y.p.slice(i).concat(y.p.slice(0, i)); return reihe(x.p, q) || reihe(x.p, [q[0]].concat(q.slice(1).reverse())); }));
    const rest = b.slice();
    return a.every(x => { const i = rest.findIndex(y => teil(x, y)); if (i < 0) return false; rest.splice(i, 1); return true; });
  }
  /** { achsen: [Winkel …], punkt } – der Schwerpunkt aller Punkte liegt auf jeder Achse und ist das einzig mögliche Zentrum */
  function symmetrie(fig) {
    const alle = fig.flatMap(t => t.p), cx = alle.reduce((z, p) => z + p[0], 0) / alle.length, cy = alle.reduce((z, p) => z + p[1], 0) / alle.length;
    const bild = f => fig.map(t => Object.assign({}, t, { p: t.p.map(p => { const [x, y] = f(p[0] - cx, p[1] - cy); return [x + cx, y + cy]; }) }));
    const achsen = [];
    for (let w = 0; w < 180; w += 1.5) { const c = Math.cos(2 * w * B), n = Math.sin(2 * w * B); if (gleichFigur(fig, bild((x, y) => [x * c + y * n, x * n - y * c]))) achsen.push(w); }
    return { achsen, punkt: gleichFigur(fig, bild((x, y) => [-x, -y])), mitte: [cx, cy] };
  }
  const SYM = {}; for (const n of NAMEN) SYM[n] = symmetrie(FIG[n]);

  function zeichne(name, x, y, r, achsen) {
    const X = p => [x + p[0] * r, y - p[1] * r]; let o = '';
    for (const t of FIG[name]) {
      if (t.t === 'v') o += U.vieleck(t.p.map(X));
      else if (t.t === 's') o += t.p.slice(1).map((p, i) => U.strich(X(t.p[i]), X(p), 'sy-zug')).join('');
      else { const [a, b] = X(t.p[0]); o += `<circle class="${t.voll ? 'sy-punkt' : 'sy-kreis'}" cx="${U.rund(a)}" cy="${U.rund(b)}" r="${U.rund(t.r * r)}"/>`; }
    }
    if (achsen) { const S = SYM[name], m = X(S.mitte); for (const w of S.achsen) o += U.strich([m[0] - 1.35 * r * Math.cos(w * B), m[1] + 1.35 * r * Math.sin(w * B)], [m[0] + 1.35 * r * Math.cos(w * B), m[1] - 1.35 * r * Math.sin(w * B)], 'sy-achse'); }
    return o;
  }
  const einzeln = (name, achsen) => U.svg(300, 300, zeichne(name, 150, 150, 100, achsen), T('sy.bild'));

  /** Material mit Symmetrieachsen neu zeichnen, sobald die Lösung gezeigt wird */
  const mitAchsen = { applyHint(hi, task) { if ((hi.action || {}).hilfe === 2) { const b = document.querySelector('.stage .ub-bild'); if (b) b.innerHTML = task.data.d.loesungsbild; } } };

  /* ---------- 1 Achsen zählen ---------- */
  const EINFACH = ['A', 'E', 'H', 'K', 'M', 'N', 'T', 'V', 'X', 'Y', 'Z', 'F', 'rechteck', 'raute', 'pfeil', 'haus', 'trapez', 'gleichschenklig', 'drachen', 'schief', 'brille', 'ampel'];
  function achsen(level, lp, rng) {
    const n = rng.pick(level === 1 ? EINFACH : NAMEN.filter(x => !['A', 'E', 'K', 'M', 'T', 'V', 'Y', 'haus', 'ampel', 'trapez', 'gleichschenklig'].includes(x))), S = SYM[n], z = S.achsen.length;
    return { key: n, frage: T('sy.q.achsen'), bild: einzeln(n), antwort: { typ: 'zahl', wert: z, komma: false }, falsch: [[z === 0 && S.punkt ? 1 : null, 'PUNKT_ALS_ACHSE'], [z === 0 && S.punkt ? 2 : null, 'PUNKT_ALS_ACHSE'], [z > 1 ? 1 : null, 'ACHSE_UEBERSEHEN'], [z > 2 ? z / 2 : null, 'ACHSE_UEBERSEHEN'], [z === 1 ? 2 : null, 'ACHSE_ZU_VIEL'], [2 * z, 'ACHSE_DOPPELT']],
      h1: T('sy.h1.achsen'), h2: T(z === 0 ? 'sy.h2.keine' : z === 1 ? 'sy.h2.eine' : 'sy.h2.mehrere', { z }), daten: { n, loesungsbild: einzeln(n, true) } };
  }

  /* ---------- 2 Einordnen ---------- */
  const art = n => (SYM[n].achsen.length ? (SYM[n].punkt ? 'beide' : 'achse') : SYM[n].punkt ? 'punkt' : 'nichts');
  function einordnen(level, lp, rng) {
    const a = rng.pick(['achse', 'punkt', 'punkt', 'beide', 'nichts']), n = rng.pick(NAMEN.filter(x => art(x) === a)), alle = ['achse', 'punkt', 'beide', 'nichts'];
    const code = f => (a === 'beide' ? 'NUR_EINE_SYMMETRIE' : a === 'punkt' ? (f === 'nichts' ? 'PUNKT_UEBERSEHEN' : 'PUNKT_ALS_ACHSE') : a === 'achse' ? (f === 'nichts' ? 'ACHSE_UEBERSEHEN' : 'ACHSE_ALS_PUNKT') : 'SYMMETRIE_ERFUNDEN');
    return { key: n, frage: T('sy.q.einordnen'), bild: einzeln(n), antwort: { typ: 'wahl', wert: T('sy.art.' + a), liste: alle.map(x => T('sy.art.' + x)) }, falsch: alle.filter(x => x !== a).map(x => [T('sy.art.' + x), code(x)]),
      h1: T('sy.h1.einordnen'), h2: T('sy.h2.' + a, { z: SYM[n].achsen.length }), daten: { n, loesungsbild: einzeln(n, true) } };
  }

  /* ---------- 3 Zeichen auswählen ---------- */
  const FRAGEN = { achse: n => SYM[n].achsen.length > 0, punkt: n => SYM[n].punkt, eine: n => SYM[n].achsen.length === 1, mehr: n => SYM[n].achsen.length > 1, nurpunkt: n => SYM[n].punkt && !SYM[n].achsen.length, beides: n => SYM[n].punkt && SYM[n].achsen.length > 0, mehrzwei: n => SYM[n].achsen.length > 2 };
  function auswahl(level, lp, rng) {
    const q = rng.pick(level === 1 ? ['achse', 'eine'] : level === 2 ? ['mehr', 'punkt', 'eine', 'achse'] : ['nurpunkt', 'beides', 'mehrzwei', 'punkt']), passt = FRAGEN[q];
    const pool = level === 1 ? EINFACH.concat(['blitz', 'ecke']) : NAMEN; let ns; do ns = rng.shuffle(pool).slice(0, 5); while (ns.filter(passt).length < 1 || ns.filter(passt).length > 4 || (level > 1 && ns.filter(n => SYM[n].punkt).length < 2));
    const sol = ns.map((n, i) => (passt(n) ? i + 1 : 0)).filter(Boolean), fehl = f => ns.map((n, i) => (f(n) ? i + 1 : 0)).filter(Boolean);
    const bild = a => U.svg(570, 250, ns.map((n, i) => { const x = 95 + (i % 3) * 190 + (i > 2 ? 95 : 0), y = i < 3 ? 58 : 182; return zeichne(n, x, y, 42, a) + U.schrift(x - 66, y - 34, '(' + (i + 1) + ')', 'ub-k'); }).join(''), T('sy.bild5'));
    const gegen = q === 'achse' ? 'punkt' : 'achse', f2 = fehl(FRAGEN[gegen]);
    return { key: q + ns, frage: T('sy.q.' + q), bild: bild(false), antwort: { typ: 'mehrfach', wert: sol, von: 5 }, falsch: [[f2.length ? f2 : null, q === 'punkt' || q === 'nurpunkt' || q === 'achse' ? 'PUNKT_ACHSE_VERWECHSELT' : 'ANZAHL_NICHT_GEPRUEFT'], [sol.length > 1 ? sol.slice(1) : null, 'NICHT_ALLE']],
      h1: T('sy.h1.' + (q === 'punkt' || q === 'nurpunkt' ? 'punkt' : q === 'beides' ? 'beides' : 'achsen')), h2: T('sy.h2.auswahl', { l: sol.join(', ') }), ab: level > 1 ? 'II' : 'I', daten: { ns, q, loesungsbild: bild(true) } };
  }

  /* ---------- 4 Muster ergänzen (Kästchen antippen) ---------- */
  function muster(level, lp, rng) {
    const n = level === 1 ? 4 : 6, art4 = level === 1 ? 'senkrecht' : level === 2 ? rng.pick(['waagrecht', 'diagonal', 'senkrecht']) : 'punkt';
    const partner = { senkrecht: ([x, y]) => [n - 1 - x, y], waagrecht: ([x, y]) => [x, n - 1 - y], diagonal: ([x, y]) => [y, x], punkt: ([x, y]) => [n - 1 - x, n - 1 - y] }[art4];
    const nr = ([x, y]) => y * n + x, zelle = i => [i % n, Math.floor(i / n)], paare = [];
    for (let i = 0; i < n * n; i++) { const j = nr(partner(zelle(i))); if (j > i) paare.push([i, j]); }
    const wahl = rng.shuffle(paare).slice(0, level === 1 ? 3 : 5), offen = level === 1 ? 2 : lp === 'F' ? 2 : 3;
    const voll = [], ziel = []; wahl.forEach(([i, j], z) => { const [a, b] = rng.chance(0.5) ? [i, j] : [j, i]; voll.push(a); (z < offen ? ziel : voll).push(b); });
    ziel.sort((a, b) => a - b);
    const falschePartner = art4 === 'punkt' ? ([x, y]) => [n - 1 - x, y] : ([x, y]) => [n - 1 - x, n - 1 - y];
    const fz = ziel.map(j => nr(falschePartner(zelle(nr(partner(zelle(j))))))).sort((a, b) => a - b), brauchbar = new Set(fz).size === fz.length && !fz.some(x => voll.includes(x));
    return { key: art4 + voll, frage: T('sy.q.muster.' + (art4 === 'punkt' ? 'punkt' : 'achse'), { n: offen }), antwort: { typ: 'mehrfach', wert: ziel, von: n * n }, falsch: [[brauchbar ? fz : null, art4 === 'punkt' ? 'ACHSE_STATT_PUNKT' : 'PUNKT_ACHSE_VERWECHSELT'], [ziel.slice(1), 'NICHT_ALLE']],
      h1: T('sy.h1.muster.' + (art4 === 'punkt' ? 'punkt' : 'achse')), h2: T('sy.h2.muster'), daten: { n, voll, ziel, achse: art4 } };
  }
  let gitter = null;
  const musterModus = {
    render(stage, task) {
      const d = task.data.d, zellen = [];
      const el = h('div', { class: 'sy-gitter sy-' + d.achse, style: '--n:' + d.n });
      for (let i = 0; i < d.n * d.n; i++) {
        const fest = d.voll.includes(i), ort = T('sy.zelle', { z: Math.floor(i / d.n) + 1, s: i % d.n + 1 });
        const b = h('button', { type: 'button', class: 'sy-zelle' + (fest ? ' is-voll' : ''), 'aria-label': ort, 'aria-pressed': String(fest), data: { i }, onclick: () => { if (gitter.zu || fest) return; const an = !gitter.wahl.has(i); if (an) gitter.wahl.add(i); else gitter.wahl.delete(i); b.classList.toggle('is-sel', an); b.setAttribute('aria-pressed', String(an)); } });
        if (fest) b.disabled = true;
        zellen.push(b); el.append(b);
      }
      gitter = { wahl: new Set(), zellen, zu: false, el };
      stage.append(h('div', { class: 'ub-mat' }, el));
    },
    input(entry, task, senden) {
      const i = LA.inputs.done(entry, senden, () => [...gitter.wahl].sort((a, b) => a - b), { markEl: gitter.el, onLock: () => { gitter.zu = true; } });
      return Object.assign({}, i, { solution: t => zeige(t) });
    },
    applyHint(hi, task) { if (hi.action.hilfe === 1) gitter.zellen[task.solution[0]].classList.add('is-tipp'); else zeige(task); },
    brief: ans => ans.map(x => x + 1).join(', ')
  };
  const zeige = t => { t.solution.forEach(i => gitter.zellen[i].classList.add('is-loesung')); };

  LA.app = { modes: { achsen: U.modus('achsen', achsen, mitAchsen), einordnen: U.modus('einordnen', einordnen, mitAchsen), auswahl: U.modus('auswahl', auswahl, mitAchsen), muster: U.modus('muster', muster, musterModus) }, FIG, SYM, symmetrie };
})(typeof globalThis !== 'undefined' ? globalThis : this);
