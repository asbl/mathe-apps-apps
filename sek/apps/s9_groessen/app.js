/* S9 Größen, Zeit und Runden – umwandeln, ergänzen, vergleichen, Zeitspannen, runden,
   Flächeneinheiten verstehen, umwandeln und vergleichen.
   Aufgabenbeschreibung nach core/components/uebung.js. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { zahl, bruch, rund } = U;
  // Einheiten je Größe mit dem Faktor zur kleinsten Einheit
  const E = { laenge: { mm: 1, cm: 10, m: 1000, km: 1e6 }, masse: { mg: 0.001, g: 1, kg: 1000, t: 1e6 }, zeit: { s: 1, min: 60, h: 3600 } };
  const PAARE = { 1: [['laenge', 'm', 'cm'], ['laenge', 'cm', 'mm'], ['laenge', 'km', 'm'], ['masse', 'kg', 'g'], ['masse', 't', 'kg'], ['zeit', 'h', 'min'], ['zeit', 'min', 's']], 2: [['laenge', 'm', 'cm'], ['laenge', 'm', 'mm'], ['laenge', 'km', 'm'], ['masse', 'kg', 'g'], ['masse', 't', 'kg'], ['masse', 'g', 'mg'], ['zeit', 'h', 'min']] };
  const faktor = (a, x, y) => rund(E[a][x] / E[a][y]);

  /* ---------- 1 Umwandeln ---------- */
  function umwandeln(level, lp, rng) {
    const [a, gr, kl] = rng.pick(PAARE[level]), f = faktor(a, gr, kl), runter = rng.chance(0.5);
    if (level === 2 && a === 'zeit') {
      const [z, n] = rng.pick([[1, 2], [1, 4], [3, 4], [1, 3], [2, 3], [1, 5], [2, 5], [1, 6], [1, 10]]), gz = rng.int(0, 4), v = 60 * gz + 60 * z / n;
      return { key: 'h' + gz + z + n, frage: T('gr.q.um', { e: 'min' }), term: (gz ? gz + ' ' : '') + bruch(z, n) + ' h', antwort: { typ: 'zahl', wert: v }, falsch: [[rund(100 * gz + 100 * z / n), 'ZEIT_DEZIMAL'], [60 * gz + n, 'NENNER_ALS_MINUTEN'], [gz ? 60 * z / n : null, 'GANZE_VERGESSEN']], h1: T('gr.h1.bruchzeit'), h2: T('gr.h2.bruchzeit', { b: bruch(z, n), m: 60 * z / n, v }), weg: [bruch(z, n) + ' von 60 min = ' + 60 * z / n + ' min'], daten: { v: (gz * n + z) * 60 / n } };
    }
    if (level === 2 && rng.chance(0.25)) {      // gemischte Angabe: 2 kg 75 g
      const x = rng.int(1, 9), y = f === 100 ? rng.int(3, 95) : rng.pick([5, 8, 25, 40, 75, 90, 120, 250, 305, 480, 750]), v = x * f + y;
      return { key: 'gem' + x + gr + y, frage: T('gr.q.um', { e: kl }), term: x + ' ' + gr + ' ' + y + ' ' + kl, antwort: { typ: 'zahl', wert: v }, falsch: [[Number('' + x + y), 'ANEINANDER'], [x + y, 'ADDIERT'], [rund(x * f / 10 + y), 'FAKTOR_FALSCH']], h1: T('gr.h1.gemischt', { gr, f: zahl(f), kl }), h2: T('gr.h2.gemischt', { a: zahl(x * f), y, v: zahl(v), kl }), weg: [zahl(x * f) + ' ' + kl + ' + ' + y + ' ' + kl + ' = ' + zahl(v) + ' ' + kl], form: 'gemischt', daten: { v: y + f * x } };
    }
    const dez = level === 2 && a !== 'zeit', gross = dez ? rng.pick([rng.int(11, 99) / 10, rng.int(1, 9) / 10, rng.int(101, 899) / 100]) : rng.int(2, a === 'zeit' ? 9 : 24), klein = rund(gross * f), v = runter ? klein : gross;
    return { key: gross + gr + kl + runter, frage: T('gr.q.um', { e: runter ? kl : gr }), term: runter ? zahl(gross) + ' ' + gr : zahl(klein) + ' ' + kl, antwort: { typ: 'zahl', wert: v }, falsch: [[rund(runter ? gross / f : klein * f), 'MAL_GETEILT_VERTAUSCHT'], a === 'zeit' ? [rund(runter ? gross * 100 : klein / 100), 'ZEIT_DEZIMAL'] : [rund(v * 10), 'FAKTOR_FALSCH'], [rund(v / 10), 'FAKTOR_FALSCH'], [rund(v * 100), 'FAKTOR_FALSCH']].filter(([w]) => String(w).length < 10),
      h1: T(runter ? 'gr.h1.runter' : 'gr.h1.rauf', { gr, f: zahl(f), kl }), h2: T('gr.h2.um', { v: zahl(v), e: runter ? kl : gr }), weg: [(runter ? zahl(gross) + ' · ' : zahl(klein) + ' : ') + zahl(f) + ' = ' + zahl(v)], form: (runter ? 'runter' : 'rauf') + (a === 'zeit'), daten: { v: runter ? gross * f : klein / f } };
  }

  /* ---------- 2 Ergänzen ---------- */
  function ergaenzen(level, lp, rng) {
    for (;;) {
      const [a, gr, kl] = rng.pick(level === 1 ? [['laenge', 'm', 'cm'], ['masse', 'kg', 'g'], ['laenge', 'km', 'm'], ['zeit', 'h', 'min']] : [['laenge', 'm', 'cm'], ['masse', 'kg', 'g'], ['laenge', 'km', 'm'], ['zeit', 'h', 'min'], ['masse', 't', 'kg']]), f = faktor(a, gr, kl);
      const ziel = level === 1 ? 1 : rng.int(1, 9), ab = level === 2 && rng.chance(0.4); let start, text;
      if (level === 1) { start = a === 'zeit' ? rng.int(2, 57) : f === 100 ? rng.int(4, 96) : rng.int(3, 97) * 10; text = zahl(start) + ' ' + kl; }
      else { const s = a === 'zeit' ? rng.pick([0.25, 0.5, 0.75]) : rng.int(1, 19) / 20; const w = ab ? ziel + s : ziel - s; if (w <= 0) continue; start = Math.round(w * f); text = zahl(w) + ' ' + gr; }
      const v = Math.abs(ziel * f - start); if (!v) continue;
      return { key: text + ziel + ab, frage: T('gr.q.erg'), term: text + (ab ? ' − ' : ' + ') + '☐ ' + kl + ' = ' + ziel + ' ' + gr, antwort: { typ: 'zahl', wert: v }, falsch: [a === 'zeit' ? [Math.abs(rund(ziel * 100 - start / 60 * 100)), 'ZEIT_DEZIMAL'] : [rund(v / 10), 'FAKTOR_FALSCH'], [rund(v / f), 'EINHEIT_GROSS'], [ziel * f, 'NUR_ZIEL'], [level === 1 && a === 'zeit' ? 100 - start : null, 'ZEIT_DEZIMAL']],
        h1: T('gr.h1.erg', { gr, kl, f: zahl(f) }), h2: T('gr.h2.erg', { z: zahl(ziel * f), s: zahl(start), v: zahl(v), kl }), weg: [ab ? zahl(start) + ' − ' + zahl(ziel * f) + ' = ' + zahl(v) : zahl(ziel * f) + ' − ' + zahl(start) + ' = ' + zahl(v)], form: 'erg' + ab + (a === 'zeit'), daten: { v: Math.abs(start / f - ziel) * f } };
    }
  }

  /* ---------- 3 Vergleichen ---------- */
  function vergleichen(level, lp, rng) {
    const [a, gr, kl] = rng.pick(PAARE[level]), f = faktor(a, gr, kl), gross = level === 1 ? rng.int(1, 9) : a === 'zeit' ? rng.pick([0.25, 0.5, 0.75, 1.25, 1.5, 2.5, 3.5]) : rng.int(2, 95) / 10;
    const echt = rund(gross * f), falscher = a === 'zeit' ? 100 : f === 100 ? 1000 : f / 10, ziel = rng.pick([-1, 0, 1]), falle = rund(gross * falscher), knapp = rund(echt + ziel * f / 5 * (gross > 0.5 ? 1 : 0.2)), klein = ziel === 0 ? echt : Math.sign(falle - echt) === ziel && rng.chance(0.6) ? falle : knapp;
    const links = rng.chance(0.5), G = zahl(gross) + ' ' + gr, K = zahl(klein) + ' ' + kl, c = Math.sign(rund(echt - klein)) * (links ? 1 : -1), v = c > 0 ? '>' : c < 0 ? '<' : '=';
    return { key: G + K + links, frage: T('gr.q.vgl'), term: (links ? G + '  ☐  ' + K : K + '  ☐  ' + G), antwort: { typ: 'wahl', wert: v, liste: ['<', '=', '>'] }, falsch: ['<', '=', '>'].map(z => [z, a === 'zeit' ? 'ZEIT_DEZIMAL' : 'EINHEIT_NICHT_BEACHTET']), form: a === 'zeit' ? 'zeit' : 'dezimal', h1: T('gr.h1.vgl', { kl }), h2: T('gr.h2.vgl', { G, w: zahl(echt), kl, v }), weg: [G + ' = ' + zahl(echt) + ' ' + kl], daten: { a, gross, klein, gr, kl, links } };
  }

  /* ---------- 4 Zeitspannen ---------- */
  const uhr = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  function zeit(level, lp, rng) {
    if (rng.chance(level === 1 ? 0.7 : 0.5)) {
      const s = rng.int(6 * 12, 17 * 12) * 5 + (level === 2 ? rng.int(0, 4) : 0), d = level === 1 ? rng.int(3, 22) * 5 : rng.int(65, 340), e = s + d, i = rng.int(0, 2); const h = Math.floor(e / 60) - Math.floor(s / 60);
      return { key: s + '-' + e, frage: T('gr.q.dauer'), text: T('gr.s.dauer', { s: uhr(s), e: uhr(e) }, i), antwort: { typ: 'zahl', wert: d, komma: false }, falsch: [[Math.abs(h * 100 + e % 60 - s % 60), 'ZEIT_DEZIMAL'], [d + 60, 'STUNDE_FALSCH'], [d > 60 ? d - 60 : null, 'STUNDE_FALSCH'], [Math.abs(e % 60 - s % 60), 'NUR_MINUTEN']],
        h1: T('gr.h1.dauer'), h2: T('gr.h2.dauer', { v: d }), weg: schritte(s, e), daten: { v: d } };
    }
    const s = rng.int(6 * 12, 16 * 12) * 5, d = level === 1 ? rng.int(4, 20) * 5 : rng.int(70, 290), e = s + d, hin = level === 1 || rng.chance(0.5), i = rng.int(0, 2), dt = d >= 60 ? Math.floor(d / 60) + ' h ' + d % 60 + ' min' : d + ' min', start = hin ? s : e, v = hin ? e : s;
    const naiv = hin ? [Math.floor(s / 60) + Math.floor(d / 60), s % 60 + d % 60] : [Math.floor(e / 60) - Math.floor(d / 60), e % 60 - d % 60], falsch = [[uhr(v + 60), 'STUNDE_FALSCH'], [uhr(v - 60), 'STUNDE_FALSCH'], [uhr(hin ? v + 40 : v - 40), 'ZEIT_DEZIMAL'], [uhr(v + 10), 'VERRECHNET']];
    if (naiv[1] >= 60 || naiv[1] < 0) falsch.unshift([uhr(naiv[0] * 60 + (naiv[1] + 100) % 100 % 60), 'ZEIT_DEZIMAL']);
    return { key: 'a' + s + d + hin, frage: T(hin ? 'gr.q.ende' : 'gr.q.anfang'), text: T(hin ? 'gr.s.ende' : 'gr.s.anfang', { s: uhr(start), d: dt }, i), antwort: { typ: 'wahl', wert: uhr(v) }, falsch, h1: T(hin ? 'gr.h1.ende' : 'gr.h1.anfang'), h2: T('gr.h2.uhr', { v: uhr(v) }), weg: schritte(s, e), daten: { start, d, hin } };
  }
  function schritte(s, e) { const v = Math.ceil(s / 60) * 60, w = Math.floor(e / 60) * 60; if (v >= e || v === s || w < v) return [uhr(s) + ' → ' + uhr(e) + ': ' + (e - s) + ' min']; return [uhr(s) + ' → ' + uhr(v) + ': ' + (v - s) + ' min', w > v ? uhr(v) + ' → ' + uhr(w) + ': ' + (w - v) + ' min' : '', e > w ? uhr(w) + ' → ' + uhr(e) + ': ' + (e - w) + ' min' : ''].filter(Boolean); }

  /* ---------- 5 Runden ---------- */
  const STELLEN = [['tausender', 1000], ['hunderter', 100], ['zehner', 10], ['einer', 1], ['zehntel', 0.1], ['hundertstel', 0.01]];
  function runden(level, lp, rng) {
    const [name, st] = rng.pick(level === 1 ? STELLEN.slice(0, 4) : STELLEN.slice(3)), k = level === 1 ? (st >= 10 ? rng.int(st === 1000 ? 11 : 3, 89) : rng.int(3, 80)) : rng.int(st === 1 ? 5 : 21, st === 1 ? 60 : 990), kante = level === 2 && rng.chance(0.3) ? (rng.int(1, 9) * 10 - 1) : k;
    const rest = rng.chance(0.25) ? 5 : rng.pick([1, 2, 3, 4, 6, 7, 8, 9]), fein = st >= 100 || level === 2 ? rng.int(1, 9) : 0, n = rund((kante + rest / 10 + fein / 100) * st), auf = rest >= 5, v = rund((kante + (auf ? 1 : 0)) * st);
    return { key: n + name, frage: T('gr.q.rund', { s: T('gr.st.' + name) }), term: zahl(n), antwort: { typ: 'zahl', wert: v }, falsch: [[rund(kante * st), 'ABGESCHNITTEN'], [auf ? null : rund((kante + 1) * st), 'IMMER_AUF'], [rund((kante + rest / 10 + (fein >= 5 ? 0.1 : 0)) * st), 'FALSCHE_STELLE'], [st < 1000 ? rund(Math.round(n / (st * 10)) * st * 10) : null, 'FALSCHE_STELLE'], [level === 1 && st >= 10 ? kante + (auf ? 1 : 0) : null, 'NULLEN_FEHLEN']],
      h1: T('gr.h1.rund'), h2: T(auf ? 'gr.h2.auf' : 'gr.h2.ab', { z: rest, v: zahl(v) }), weg: [zahl(n) + ' ≈ ' + zahl(v)], daten: { n, st } };
  }

  /* ---------- 6–8 Flächeneinheiten (verstehen, umwandeln, vergleichen) ---------- */
  // Größe jeder Einheit in mm²; Nachbareinheiten unterscheiden sich um 100
  const FL = { 'mm²': 1, 'cm²': 100, 'dm²': 1e4, 'm²': 1e6, a: 1e8, ha: 1e10, 'km²': 1e12 };
  const mit = (x, e) => zahl(x) + ' ' + e;
  const kurz = liste => liste.filter(([w]) => w != null && String(w).length < 10);
  // Gegenstände mit ungefährer Größe
  const DINGE = [['nadel', 2, 'mm²'], ['linse', 20, 'mm²'], ['nagel', 1, 'cm²'], ['marke', 6, 'cm²'], ['handy', 90, 'cm²'], ['hand', 1, 'dm²'], ['heft', 6, 'dm²'], ['platz', 60, 'dm²'], ['tuer', 2, 'm²'], ['zimmer', 60, 'm²'], ['turnhalle', 400, 'm²'], ['bauplatz', 5, 'a'], ['schulhof', 30, 'a'], ['feld', 4, 'ha'], ['wald', 50, 'ha'], ['stadt', 100, 'km²'], ['hessen', 21000, 'km²']];
  const EINHEITEN = Object.keys(FL);
  /** Quadrat aus 10 × 10 Kästchen; die ersten v sind gefärbt (zeilenweise) */
  function raster(v) {
    let s = '';
    for (let i = 0; i < 100; i++) { const x = 6 + (i % 10) * 21, y = 6 + Math.floor(i / 10) * 21; s += `<rect class="${i < v ? 'ub-v' : 'ub-leer'}" x="${x}" y="${y}" width="21" height="21"/>`; }
    return U.svg(222, 222, s, T('fl.bild', { v }));
  }
  function flverstehen(level, lp, rng) {
    if (level === 1) {
      const [gr, kl] = rng.pick([['dm²', 'cm²'], ['cm²', 'mm²'], ['m²', 'dm²']]), reihen = rng.int(1, 8), rest = rng.int(1, 9), v = 10 * reihen + rest;
      return { key: 'r' + gr + v, frage: T('fl.q.farbe', { e: kl }), text: T('fl.s.quadrat', { gr, kl }), bild: raster(v), antwort: { typ: 'zahl', wert: v, komma: false }, falsch: [[reihen + rest, 'REIHE_ALS_EINS'], [100 - v, 'WEISS_GEZAEHLT']],
        h1: T('fl.h1.farbe'), h2: T('fl.h2.farbe', { r: reihen, z: 10 * reihen, rest, v, e: kl }), weg: [reihen + ' · 10 + ' + rest + ' = ' + v], daten: { art: 'raster', v, reihen, rest } };
    }
    if (level === 2) {
      const [o, n, e] = rng.pick(DINGE), i = EINHEITEN.indexOf(e), andere = rng.shuffle(EINHEITEN.filter((x, j) => x !== e && Math.abs(j - i) <= 3));
      return { key: 'd' + o, frage: T('fl.q.einheit'), text: T('fl.o.' + o, { n: zahl(n) }), antwort: { typ: 'wahl', wert: e }, falsch: andere.map(x => [x, 'EINHEIT_WAHL']),
        h1: T('fl.h1.einheit'), h2: T('fl.h2.einheit', { m: T('fl.m.' + EINHEITEN.indexOf(e)), e }), form: 'einheit', daten: { art: 'ding', o } };
    }
    const [gr, kl] = rng.pick([['m', 'dm'], ['dm', 'cm'], ['cm', 'mm']]), a = rng.int(1, 6), b = rng.int(2, 19) * 5, v = 10 * a * b;
    return { key: 's' + gr + a + '-' + b, frage: T('fl.q.rechteck', { e: kl + '²' }), text: T('fl.s.rechteck', { a: mit(a, gr), b: mit(b, kl) }), antwort: { typ: 'zahl', wert: v, komma: false },
      falsch: [[a * b, 'SEITE_NICHT_UMGERECHNET'], [2 * (10 * a + b), 'UMFANG'], [10 * a + b, 'ADDIERT']], h1: T('fl.h1.rechteck', { gr, kl }), h2: T('fl.h2.rechteck', { a: mit(10 * a, kl), b: mit(b, kl), v: mit(v, kl + '²') }),
      weg: [mit(a, gr) + ' = ' + mit(10 * a, kl), 10 * a + ' · ' + b + ' = ' + zahl(v)], daten: { art: 'seiten', a, b, gr, kl } };
  }

  const FLPAARE = { 1: [['cm²', 'mm²'], ['dm²', 'cm²'], ['m²', 'dm²']], 2: [['a', 'm²'], ['ha', 'a'], ['km²', 'ha'], ['m²', 'dm²'], ['dm²', 'cm²']], 3: [['m²', 'cm²'], ['dm²', 'mm²'], ['ha', 'm²'], ['km²', 'a']] };
  function flumwandeln(level, lp, rng) {
    const [gr, kl] = rng.pick(FLPAARE[level]), f = FL[gr] / FL[kl], runter = rng.chance(0.5);
    if (level === 2 && rng.chance(0.3)) {       // gemischte Angabe: 3 m² 5 dm²
      const x = rng.int(2, 9), y = rng.int(2, 95), v = x * f + y;
      return { key: 'g' + x + gr + y, frage: T('gr.q.um', { e: kl }), term: mit(x, gr) + ' ' + mit(y, kl), antwort: { typ: 'zahl', wert: v }, falsch: [[Number('' + x + y), 'ANEINANDER'], [x + y, 'ADDIERT'], [x * 10 + y, 'FLAECHE_FAKTOR'], [x * 1000 + y, 'FLAECHE_FAKTOR']],
        h1: T('gr.h1.gemischt', { gr, f: zahl(f), kl }), h2: T('gr.h2.gemischt', { a: zahl(x * f), y, v: zahl(v), kl }), weg: [mit(x * f, kl) + ' + ' + mit(y, kl) + ' = ' + mit(v, kl)], form: 'gemischt', daten: { gr, kl, gross: x + y / f, runter: true } };
    }
    const gross = level === 1 ? rng.int(2, 30) : level === 2 ? rng.int(2, 60) : rng.pick([rng.int(2, 9), rng.int(1, 99) / 10, rng.int(1, 19) / 4]), klein = rund(gross * f), v = runter ? klein : gross;
    const falsch = [[rund(runter ? gross / f : klein * f), 'MAL_GETEILT_VERTAUSCHT']];
    if (level === 3) falsch.push([rund(runter ? gross * 100 : klein / 100), 'EIN_SCHRITT'], [rund(v * 10), 'FLAECHE_FAKTOR']);
    else falsch.push([rund(runter ? gross * 10 : klein / 10), 'FLAECHE_FAKTOR'], [rund(runter ? gross * 1000 : klein / 1000), 'FLAECHE_FAKTOR']);
    return { key: gross + gr + kl + runter, frage: T('gr.q.um', { e: runter ? kl : gr }), term: runter ? mit(gross, gr) : mit(klein, kl), antwort: { typ: 'zahl', wert: v }, falsch: kurz(falsch),
      h1: T(runter ? 'gr.h1.runter' : 'gr.h1.rauf', { gr, f: zahl(f), kl }), h2: T('gr.h2.um', { v: zahl(v), e: runter ? kl : gr }), weg: [(runter ? zahl(gross) + ' · ' : zahl(klein) + ' : ') + zahl(f) + ' = ' + zahl(v)], form: (runter ? 'runter' : 'rauf'), daten: { gr, kl, gross, runter } };
  }

  function flvergleichen(level, lp, rng) {
    const [gr, kl] = rng.pick(level === 3 ? [['cm²', 'mm²'], ['dm²', 'cm²'], ['m²', 'dm²'], ['m²', 'cm²'], ['ha', 'm²']] : FLPAARE[level]), f = FL[gr] / FL[kl];
    const gross = level === 3 ? rng.int(2, 95) / 10 : rng.int(2, 9), echt = rund(gross * f), falle = rund(gross * 10), ziel = rng.pick([-1, 0, 1]);
    const klein = ziel === 0 ? echt : Math.sign(falle - echt) === ziel && rng.chance(0.7) ? falle : rund(echt + ziel * echt / 5);
    const links = rng.chance(0.5), G = mit(gross, gr), K = mit(klein, kl), zeichen = (x, y) => { const c = Math.sign(rund(x - y)) * (links ? 1 : -1); return c > 0 ? '>' : c < 0 ? '<' : '='; }, v = zeichen(echt, klein), mitZehn = zeichen(falle, klein);
    return { key: G + K + links, frage: T('gr.q.vgl'), term: (links ? G + '  ☐  ' + K : K + '  ☐  ' + G), antwort: { typ: 'wahl', wert: v, liste: ['<', '=', '>'] }, falsch: ['<', '=', '>'].map(z => [z, z === mitZehn ? 'FLAECHE_FAKTOR' : 'EINHEIT_NICHT_BEACHTET']),
      h1: T('gr.h1.vgl', { kl }), h2: T('gr.h2.vgl', { G, w: zahl(echt), kl, v }), weg: [G + ' = ' + mit(echt, kl)], form: 'flaeche', daten: { gr, kl, gross, klein, links } };
  }

  LA.app = { modes: { umwandeln: U.modus('umwandeln', umwandeln, { fallen: { ANEINANDER: 0.3 } }), ergaenzen: U.modus('ergaenzen', ergaenzen), vergleichen: U.modus('vergleichen', vergleichen), zeit: U.modus('zeit', zeit, { fallen: { ZEIT_DEZIMAL: 0.4, NUR_MINUTEN: 0.4 } }), runden: U.modus('runden', runden), flverstehen: U.modus('flverstehen', flverstehen), flumwandeln: U.modus('flumwandeln', flumwandeln), flvergleichen: U.modus('flvergleichen', flvergleichen) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
