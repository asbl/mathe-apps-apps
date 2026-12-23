/* S29 Lage von Geraden und Ebenen (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben (Analytische Geometrie, Prüfungsteil A).
   Modi: richtung (parallel oder senkrecht) · lage (zwei Geraden) · schnitt (Schnittpunkt, fehlende Koordinate) · ebenen (zwei Ebenen)
   · sgerade (Schnittgerade) · aufgabe (Lage, Schnittpunkt, Ebene durch beide Geraden). Gerade und Ebene übt S26.
   Gerade g: A + r · u, Gerade h: B + s · v. Ebene { n, d } mit n · x = d, die zweite { m, e }. Material: Engine-Komponente raum. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a);
  const ACHSEN = ['x', 'y', 'z'];
  const { plus, minus, mal, skalar, gleich, kreuz, null3, parallel, num, gleichung, spalte } = LA.raum, pkt = LA.raum.punkt;
  const near = (a, b) => Math.abs(a - b) < 1e-9, lies = s => LA.inputs.luecken.lies(s), laenge = v => Math.hypot(...v);
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const kl = n => (n < 0 ? '(' + num(n) + ')' : num(n)), vek = a => '(' + a.map(num).join('; ') + ')';
  const gText = (name, A, u, par) => name + ': x = ' + vek(A) + ' + ' + par + ' · ' + vek(u);
  /** 2x + 3y − z = 6 */
  function eText(n, d) {
    const s = n.map((a, i) => (a ? (a < 0 ? ' − ' : ' + ') + (Math.abs(a) === 1 ? '' : num(Math.abs(a))) + ACHSEN[i] : '')).join('');
    return (s.startsWith(' − ') ? '−' + s.slice(3) : s.slice(3)) + ' = ' + num(d);
  }
  /** Punkt mit Buchstabe a an der Stelle k */
  const pktA = (name, p, k) => name + '(' + p.map((x, i) => (i === k ? 'a' : num(x))).join(' | ') + ')';
  const vekA = (u, k) => '(' + u.map((x, i) => (i === k ? 'a' : num(x))).join('; ') + ')';
  const spalteA = (u, k) => spalte(u.map((x, i) => (i === k ? h('span', { text: 'a' }) : x)));

  /* ---------- Darstellung ---------- */
  let cur = null;
  const pt = (n, p) => h('span', { class: 's29-pt', text: pkt(n, p) }), eKopf = (name, n, d) => h('span', { class: 's29-e', text: name + ': ' + eText(n, d) });
  const gKopf = d => [gleichung('g', d.A, d.u, 'r'), gleichung('h', d.B, d.v2, 's')];
  function mount(stage, d, kopf, szene, pruefung) {
    const wrap = h('div', { class: 's29-mat' });
    stage.append(wrap);
    const c = cur = { d, loesung: false, kopf: h('div', { class: 's29-kopf' }, kopf), notiz: h('div', { class: 's29-notiz' }) };
    c.raum = LA.raum.ansicht(() => szene(c), T('raum'), d.n);
    wrap.append(c.kopf, ...(pruefung ? [] : [c.raum.box]), c.notiz);
  }
  const loese = () => { cur.loesung = true; cur.kopf.parentElement.classList.add('is-geloest'); cur.raum.zeichne(); }, notiere = (...x) => cur.notiz.replaceChildren(...x.map(text => h('span', { text })));
  const P = (name, p, cls) => ({ name, p, cls });
  const linien = d => [{ A: d.A, u: d.u, name: 'g' }, { A: d.B, u: d.v2, name: 'h', cls: 'is-zweit' }];
  /** Vor der Lösung nur die Stützpunkte, danach die Geraden (und der Schnittpunkt) */
  const szeneG = c => ({ punkte: [P('A', c.d.A), P('B', c.d.B, 'is-p')].concat(c.loesung && c.d.S ? [P('S', c.d.S, 'is-q')] : []), geraden: c.loesung ? linien(c.d) : [] });
  function flaeche(n, d, punkte, name, cls) {
    const m = punkte.length ? mal(1 / punkte.length, punkte.reduce(plus)) : [0, 0, 0];
    return { ecken: LA.raum.ausschnitt(n, d, m, 0.42 * Math.max(5, ...punkte.map(laenge))), name, cls };
  }
  const szeneE = c => { const d = c.d, p = d.P ? [d.P] : []; return {
    flaechen: [flaeche(d.n, d.d, p, 'E'), flaeche(d.m, d.e, p, 'F', 'is-zweit')],
    geraden: c.loesung && d.w ? [{ A: d.P, u: d.w, name: 's' }] : [] }; };

  /* ---------- Eingaben ---------- */
  const luecke = name => h('button', { type: 'button', class: 'slot s29-luecke', 'aria-label': name }), txt = text => h('span', { text });
  const gruppe = (...x) => h('span', { class: 's29-gruppe' }, x);
  function eingabe(entry, f, zeilen, submit, loesung) {
    const box = h('div', { class: 'slots s29-ein' }, zeilen);
    entry.append(box);
    const api = LA.inputs.luecken(entry, f, submit);
    return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: () => api.setze(loesung) });
  }
  /** Antwortknöpfe: ein Tipp auf einen Knopf ist die Antwort */
  function eWahl(entry, werte, submit, richtig) {
    const knoepfe = werte.map(w => h('button', { type: 'button', class: 'btn s29-urteil', text: T('urteil.' + w), onclick: () => { setze(w); submit(w); } }));
    const box = h('div', { class: 's29-wahl' }, knoepfe), setze = w => knoepfe.forEach((b, i) => b.classList.toggle('is-sel', w === werte[i]));
    entry.append(box);
    return { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, retry: () => setze(null),
      lock: () => knoepfe.forEach(b => { b.disabled = true; }), solution: () => setze(richtig) };
  }
  const LAGEG = ['identisch', 'parallel', 'schnitt', 'windschief'], LAGEE = ['gleich', 'eparallel', 'senkrecht', 'schraeg'];
  const eLage = (entry, d, submit) => eWahl(entry, LAGEG, submit, d.lage), eEbenen = (entry, d, submit) => eWahl(entry, LAGEE, submit, d.lage);
  const eWert = (entry, d, submit) => { const f = [luecke(T('feld.a'))]; return eingabe(entry, f, [h('div', { class: 's29-koord' }, txt('a ='), f[0])], submit, [num(d.a)]); };
  function ePunkt(entry, d, submit) {
    const f = ACHSEN.map(a => luecke(T('feld.p', { a })));
    return eingabe(entry, f, [h('div', { class: 's29-koord' }, txt('S('), f[0], txt('|'), f[1], txt('|'), f[2], txt(')'))], submit, d.S.map(num));
  }
  function eSgerade(entry, d, submit) {
    const f = ['A', 'u'].flatMap(n => ACHSEN.map(a => luecke(T('feld.' + n, { a }))));
    return eingabe(entry, f, [gleichung('s', f.slice(0, 3), f.slice(3), 't')], submit, [...d.P, ...d.w].map(num));
  }
  function eGleichung(entry, d, submit) {
    const f = ACHSEN.map(a => luecke(T('feld.koeff', { a }))).concat(luecke(T('feld.rechts')));
    return eingabe(entry, f, [h('div', { class: 's29-zeile' }, h('div', { class: 's29-links' }, gruppe(f[0], txt('x +')), gruppe(f[1], txt('y +')), gruppe(f[2], txt('z'))), gruppe(txt('='), f[3]))], submit, [...d.n, d.d].map(num));
  }

  /* ---------- Prüfungen ---------- */
  const zahlen = (ans, fn) => { const w = [].concat(ans).map(lies); return w.some(isNaN) ? fail('SYNTAX') : fn(w); };
  const aufG = (p, A, u) => null3(kreuz(minus(p, A), u));
  const pruefePar = (d, ans) => zahlen(ans, ([w]) => (near(w, d.a) ? { ok: true } : near(w, -d.a) ? fail('VORZEICHEN') : near(w, d.f) ? fail('FAKTOR') : fail('WRONG', 'PARALLEL')));
  const pruefeOrt = (d, ans) => zahlen(ans, ([w]) => (near(w, d.a) ? { ok: true } : near(w, -d.a) ? fail('VORZEICHEN') : near(w, d.a * d.v2[d.k]) ? fail('NICHT_GETEILT') : fail('WRONG', 'SENKRECHT')));
  function pruefeLage(d, ans) {
    if (ans === d.lage) return { ok: true };
    const par = d.lage === 'identisch' || d.lage === 'parallel', antwortPar = ans === 'identisch' || ans === 'parallel';
    if (par) return antwortPar ? fail('PUNKTPROBE', 'PUNKTPROBE_' + d.lage) : fail('PARALLEL_VERKANNT');
    return antwortPar ? fail('NICHT_PARALLEL') : fail('GEMEINSAM', 'GEMEINSAM_' + d.lage);
  }
  const pruefeSpunkt = (d, ans) => zahlen(ans, w => {
    if (gleich(w, d.S)) return { ok: true };
    const g1 = aufG(w, d.A, d.u), h1 = aufG(w, d.B, d.v2);
    return g1 ? fail('NUR_EINE', 'NUR_G') : h1 ? fail('NUR_EINE', 'NUR_H') : fail('WRONG', 'SPUNKT');
  });
  const pruefeKoord = (d, ans) => zahlen(ans, ([w]) => (near(w, d.a) ? { ok: true } : near(w, -d.a) ? fail('VORZEICHEN') : near(w, d.S[d.k]) ? fail('SCHNITTKOORD') : fail('WRONG', 'KOORD')));
  function pruefeEbenen(d, ans) {
    if (ans === d.lage) return { ok: true };
    const par = d.lage === 'gleich' || d.lage === 'eparallel', antwortPar = ans === 'gleich' || ans === 'eparallel';
    if (par) return antwortPar ? fail('VIELFACHES', 'VIELFACHES_' + d.lage) : fail('PARALLEL_VERKANNT', 'PARALLEL_VERKANNT_E');
    return antwortPar ? fail('NICHT_PARALLEL', 'NICHT_PARALLEL_E') : fail('SKALAR', 'SKALAR_' + d.lage);
  }
  const pruefeSgerade = (d, ans) => zahlen(ans, w => {
    const A = w.slice(0, 3), u = w.slice(3), in1 = near(skalar(d.n, A), d.d), in2 = near(skalar(d.m, A), d.e);
    if (null3(u)) return fail('NULLVEKTOR');
    if (!parallel(u, d.w)) return parallel(u, d.n) || parallel(u, d.m) ? fail('NORMALE') : parallel(u.map(Math.abs), d.w.map(Math.abs)) ? fail('VORZEICHEN', 'VORZEICHEN_U') : fail('RICHTUNG');
    return in1 && in2 ? { ok: true } : in1 || in2 ? fail('NUR_EINE', 'NUR_EINE_EBENE') : fail('WRONG', 'STUETZ');
  });
  /** Jede Gleichung derselben Ebene gilt, also auch jedes Vielfache */
  const pruefeGleichung = (d, ans) => zahlen(ans, w => {
    const n = w.slice(0, 3), k = skalar(n, d.n) / skalar(d.n, d.n);
    if (null3(n)) return fail('NULLVEKTOR', 'NULLKOEFF');
    if (parallel(n, d.n)) return near(w[3], k * d.d) ? { ok: true } : near(w[3], -k * d.d) ? fail('VORZEICHEN', 'VORZEICHEN_D') : fail('RECHTS');
    return parallel(n, d.u) || parallel(n, d.v2) ? fail('RICHTUNG', 'RICHTUNG_E') : fail('NORMALE', 'NORMALE_E');
  });

  /* ---------- Aufgaben ---------- */
  function wuerfle(bau) { for (let i = 0; i < 20000; i++) { const d = bau(); if (d) return d; } throw new Error('S29: keine Aufgabe gefunden'); }
  const v3 = f => [f(), f(), f()], klein = (p, m) => p.every(x => Math.abs(x) <= m), ggt = (a, b) => (b ? ggt(b, a % b) : Math.abs(a)), teiler = u => u.reduce(ggt, 0);
  const vektor = (rng, m, nullen) => { let u; do u = v3(() => rng.int(-m, m)); while (teiler(u) !== 1 || u.filter(x => !x).length > nullen); return u; };
  const punktZ = (rng, m) => v3(() => rng.int(-m, m));
  /** primitiver Vektor in der gleichen Richtung, mit positivem erstem Eintrag */
  const kurz = v => { const t = teiler(v), f = v.find(x => x) < 0 ? -1 : 1; return v.map(x => f * x / t || 0); };

  function dRicht(level, rng) {
    return wuerfle(() => {
      const u = vektor(rng, 4, 0), A = punktZ(rng, 4), B = punktZ(rng, 4), k = rng.int(0, 2);
      if (level === 1) {
        const f = rng.pick([-3, -2, 2, 3]), v2 = mal(f, u);
        return klein(v2, 12) && !near(u[k], f) ? { art: 'richtPar', A, u, B, v2, k, a: u[k], f } : null;
      }
      const v2 = vektor(rng, 4, 0), rest = skalar(u, v2) - u[k] * v2[k], a = -rest / v2[k];
      return Math.abs(v2[k]) > 1 && Number.isInteger(a) && a && Math.abs(a) <= 9 && !parallel(u.map((x, i) => (i === k ? a : x)), v2) ? { art: 'richtOrt', A, u: u.map((x, i) => (i === k ? a : x)), B, v2, k, a } : null;
    });
  }
  function dSchneiden(rng) {
    return wuerfle(() => {
      const S = punktZ(rng, 5), u = vektor(rng, 3, 1), v2 = vektor(rng, 3, 1), r = rng.pick([-2, -1, 1, 2]), s = rng.pick([-2, -1, 1, 2]), A = minus(S, mal(r, u)), B = minus(S, mal(s, v2));
      return !null3(kreuz(u, v2)) && klein(A, 8) && klein(B, 8) && !gleich(A, B) ? { S, A, u, B, v2, r, s } : null;
    });
  }
  function dGeraden(level, rng) {
    const lage = rng.pick(level === 1 ? LAGEG.slice(0, 3) : LAGEG);
    return wuerfle(() => {
      if (lage === 'schnitt') return Object.assign({ art: 'geraden', lage }, dSchneiden(rng));
      if (lage === 'windschief') {
        const d = dSchneiden(rng), o = vektor(rng, 3, 2), B = plus(d.B, o);
        return skalar(kreuz(d.u, d.v2), o) && klein(B, 8) ? { art: 'geraden', lage, A: d.A, u: d.u, B, v2: d.v2 } : null;
      }
      const u = vektor(rng, 3, 1), f = rng.pick([-3, -2, -1, 2, 3]), v2 = mal(f, u).map(x => x || 0), A = punktZ(rng, 5), t = rng.pick([-2, -1, 1, 2]);
      const B = lage === 'identisch' ? plus(A, mal(t, u)) : plus(A, vektor(rng, 3, 1));
      return klein(B, 8) && klein(v2, 9) && (lage === 'identisch') === aufG(B, A, u) ? { art: 'geraden', lage, A, u, B, v2, f, t } : null;
    });
  }
  /** Koordinate k des Stützpunkts von h ist gesucht; die beiden anderen Zeilen legen r und s fest */
  function dKoord(rng) {
    return wuerfle(() => {
      const d = dSchneiden(rng), k = rng.int(0, 2), [i, j] = [0, 1, 2].filter(x => x !== k);
      if (near(d.u[i] * d.v2[j], d.u[j] * d.v2[i]) || !d.B[k]) return null;
      return Object.assign(d, { art: 'koord', k, a: d.B[k] });
    });
  }
  function dSpunkt(level, rng) { return level === 1 ? Object.assign({ art: 'spunkt' }, dSchneiden(rng)) : dKoord(rng); }
  function dEbenen(level, rng) {
    const lage = rng.pick(level === 1 ? ['gleich', 'eparallel', 'schraeg'] : LAGEE);
    return wuerfle(() => {
      const n = vektor(rng, 4, level === 1 ? 1 : 0), P = punktZ(rng, 4), d = skalar(n, P);
      if (!d || Math.abs(d) > 30) return null;
      if (lage === 'gleich' || lage === 'eparallel') {
        const f = rng.pick([-3, -2, -1, 2, 3]), m = mal(f, n).map(x => x || 0), e = lage === 'gleich' ? f * d : f * d + rng.pick([-6, -4, -3, 2, 3, 5]);
        return Math.abs(e) <= 45 && klein(m, 12) ? { art: 'ebenen', lage, n, d, m, e, f } : null;
      }
      const m = vektor(rng, 4, 1), e = skalar(m, P), s = skalar(n, m);
      return Math.abs(e) <= 30 && !parallel(n, m) && (lage === 'senkrecht') === (s === 0) ? { art: 'ebenen', lage, n, d, m, e, P } : null;
    });
  }
  /** Schnittgerade: beide Normalenvektoren senkrecht zur gewählten Richtung w. Stufe 1: F ist eine Koordinatenebene wie z = 2 */
  function dSgerade(level, rng) {
    return wuerfle(() => {
      const P = punktZ(rng, 4), w = kurz(vektor(rng, 3, level === 1 ? 1 : 0)), achse = rng.int(0, 2), m = level === 1 ? [0, 1, 2].map(i => (i === achse ? 1 : 0)) : kurz(kreuz(w, vektor(rng, 3, 1)));
      if (level === 1 && (w[achse] || w.filter(x => !x).length !== 1)) return null;
      const roh = kreuz(w, vektor(rng, 3, 1));
      if (null3(roh) || m.some(Number.isNaN)) return null;
      const n = kurz(roh), d = skalar(n, P), e = skalar(m, P);
      return !parallel(n, m) && klein(n, 5) && klein(m, 5) && Math.abs(d) <= 30 && Math.abs(e) <= 30 && n.filter(x => !x).length < 2 ? { art: level === 1 ? 'koordebene' : 'sgerade', n, d, m, e, P, w, achse } : null;
    });
  }

  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });
  const spaltentext = d => [0, 1, 2].map(i => num(d.A[i]) + ' + r · ' + kl(d.u[i]) + ' = ' + num(d.B[i]) + ' + s · ' + kl(d.v2[i]));
  /** Alle Werte für die Texte einer Aufgabe */
  function werte(d) {
    const v = {};
    if (d.A) Object.assign(v, { A: pkt('A', d.A), B: pkt('B', d.B), u: vek(d.u), v: vek(d.v2), g: gText('g', d.A, d.u, 'r'), h: gText('h', d.B, d.v2, 's') });
    if (d.m) Object.assign(v, { E: eText(d.n, d.d), F: eText(d.m, d.e), n: vek(d.n), m: vek(d.m), nm: num(skalar(d.n, d.m)), f: d.f ? num(d.f) : '', fd: d.f ? num(d.f * d.d) : '', e: num(d.e) });
    if (d.art === 'richtPar') Object.assign(v, { u: vekA(d.u, d.k), a: num(d.a), f: num(d.f), gl: num(d.f) + ' · a = ' + num(d.v2[d.k]) });
    if (d.art === 'richtOrt') Object.assign(v, { u: vekA(d.u, d.k), a: num(d.a), gl: d.u.map((x, i) => (i === d.k ? kl(d.v2[i]) + ' · a' : kl(x) + ' · ' + kl(d.v2[i]))).join(' + ') + ' = 0' });
    if (d.lage && d.A) {
      if (d.f) Object.assign(v, { f: num(d.f), t: d.t == null ? '' : num(d.t) });
      v.urteil = T('urteil.lang.' + d.lage, { f: v.f, t: v.t, S: d.S ? pkt('S', d.S) : '', r: d.S ? num(d.r) : '', s: d.S ? num(d.s) : '' });
    }
    if (d.lage && d.m) v.urteil = T('urteil.lang.' + d.lage, { f: v.f, fd: v.fd, e: v.e, nm: v.nm });
    if (d.S) Object.assign(v, { S: pkt('S', d.S), r: num(d.r), s: num(d.s) });
    if (d.art === 'koord') Object.assign(v, { B: pktA('B', d.B, d.k), a: num(d.a), achse: ACHSEN[d.k] });
    if (d.art === 'sgerade' || d.art === 'koordebene') Object.assign(v, { s: gText('s', d.P, d.w, 't'), P: pkt('P', d.P), w: vek(d.w), F: eText(d.m, d.e), fest: ACHSEN[d.achse] + ' = ' + num(d.e) });
    if (d.art === 'eg') Object.assign(v, { E: eText(d.n, d.d), n: vek(d.n), d: num(d.d) });
    return v;
  }

  /** Eine Aufgabenart: Fragetext, Kopf, Bild, Eingabe, Prüfung. Die Schlüssel sind zugleich die Textschlüssel. */
  const richtKopf = d => [h('div', { class: 'raum-gl' }, LA.raum.pfeil('u'), txt('='), spalteA(d.u, d.k)), h('div', { class: 'raum-gl' }, LA.raum.pfeil('v'), txt('='), spalte(d.v2))];
  const richtSzene = c => ({ strecken: c.loesung ? [{ a: [0, 0, 0], b: c.d.u, cls: 'raum-strecke' }, { a: [0, 0, 0], b: c.d.v2, cls: 'raum-strecke is-zweit' }] : [], punkte: c.loesung ? [P('u', c.d.u, 'is-q'), P('v', c.d.v2)] : [] });
  const gAngaben = d => d.v.g + ', ' + d.v.h, eAngaben = d => 'E: ' + d.v.E + ', F: ' + d.v.F;
  const ARTEN = {
    richtPar: { pruefe: pruefePar, ein: eWert, loes: d => [d.a], kopf: richtKopf, szene: richtSzene, angaben: d => 'u = ' + d.v.u + ', v = ' + d.v.v },
    richtOrt: { pruefe: pruefeOrt, ein: eWert, loes: d => [d.a], kopf: richtKopf, szene: richtSzene, angaben: d => 'u = ' + d.v.u + ', v = ' + d.v.v },
    geraden: { pruefe: pruefeLage, ein: eLage, loes: d => d.lage, kopf: gKopf, szene: szeneG, angaben: gAngaben, h1: d => notiere('u = ' + vek(d.u), 'v = ' + vek(d.v2)) },
    spunkt: { pruefe: pruefeSpunkt, ein: ePunkt, loes: d => d.S, kopf: gKopf, szene: szeneG, angaben: gAngaben, h1: d => notiere(...spaltentext(d)) },
    koord: { pruefe: pruefeKoord, ein: eWert, loes: d => [d.a], kopf: d => [gleichung('g', d.A, d.u, 'r'), h('div', { class: 'raum-gl' }, txt('h:'), LA.raum.pfeil('x'), txt('='), spalteA(d.B, d.k), txt('+ s ·'), spalte(d.v2))],
      szene: c => (c.loesung ? { punkte: [P('S', c.d.S, 'is-q')], geraden: linien(c.d) } : { punkte: [P('A', c.d.A)], geraden: [linien(c.d)[0]] }), angaben: d => d.v.g + ', h durch ' + d.v.B + ' mit v = ' + d.v.v,
      h1: d => notiere(...spaltentext(d).map((z, i) => (i === d.k ? num(d.A[i]) + ' + r · ' + kl(d.u[i]) + ' = a + s · ' + kl(d.v2[i]) : z))) },
    ebenen: { pruefe: pruefeEbenen, ein: eEbenen, loes: d => d.lage, kopf: d => [eKopf('E', d.n, d.d), eKopf('F', d.m, d.e)], szene: c => Object.assign(szeneE(c), c.loesung ? {} : { flaechen: [] }), angaben: eAngaben,
      h1: d => notiere('n₁ = ' + vek(d.n), 'n₂ = ' + vek(d.m)) },
    koordebene: { pruefe: pruefeSgerade, ein: eSgerade, loes: d => [...d.P, ...d.w], kopf: d => [eKopf('E', d.n, d.d), eKopf('F', d.m, d.e)], szene: szeneE, angaben: eAngaben },
    sgerade: { pruefe: pruefeSgerade, ein: eSgerade, loes: d => [...d.P, ...d.w], kopf: d => [eKopf('E', d.n, d.d), eKopf('F', d.m, d.e)], szene: szeneE, angaben: eAngaben, h1: d => notiere('n₁ = ' + vek(d.n), 'n₂ = ' + vek(d.m)) },
    eg: { pruefe: pruefeGleichung, ein: eGleichung, loes: d => [...d.n, d.d], kopf: gKopf, szene: c => Object.assign(szeneG(Object.assign({}, c, { loesung: true })), { flaechen: c.loesung ? [flaeche(c.d.n, c.d.d, [c.d.A, c.d.B, c.d.S], 'E')] : [] }), angaben: gAngaben }
  };
  const loesung = d => { const l = ARTEN[d.art].loes(d); return Array.isArray(l) ? l.map(num) : l; };
  const brief = a => (Array.isArray(a) ? a.join(' | ') : LAGEG.includes(a) || LAGEE.includes(a) ? T('urteil.' + a) : String(a));
  const schluessel = d => [d.art, d.n, d.d, d.m, d.e, d.A, d.u, d.B, d.v2, d.k].join('_');
  function modus(id, ab, daten) {
    return {
      generate(level, lp, rng) { return this.bau(daten(level, rng)); },
      bau(d) {
        const v = werte(d), a = d.art;
        return { key: id + schluessel(d), prompt: T(a + '.p', v), data: Object.assign({}, d, { v }), answerType: id, solution: loesung(d),
          hints: [hinweis(1, a + '.h1', v), hinweis(2, a + '.h2', v, { show: true })], meta: { ab, competence: id } };
      },
      check(task, ans) { const c = ARTEN[task.data.art].pruefe(task.data, ans); return c.ok ? { ok: true, praise: this.praise(task) } : c; },
      brief, label: ({ data: d }) => T(d.art + '.p', d.v) + ' ' + ARTEN[d.art].angaben(d),
      praise: ({ data: d }) => T(d.art + '.ok', d.v),
      render(stage, task, ctx) { const d = task.data, a = ARTEN[d.art]; mount(stage, d, a.kopf(d), a.szene, !!(ctx && ctx.pruefung)); },
      input(entry, task, submit) { return ARTEN[task.data.art].ein(entry, task.data, submit); },
      applyHint(hi, task) { const a = ARTEN[task.data.art]; if (hi.stage === 2) loese(); else if (a.h1) a.h1(task.data); },
      afterOk: loese,
      resultText: sum => (sum.stars === 3 ? T('res.' + id + '.3') : null)
    };
  }
  const richtung = modus('richtung', 'I', dRicht), lage = modus('lage', 'II', dGeraden), schnitt = modus('schnitt', 'II', dSpunkt);
  const ebenen = modus('ebenen', 'II', dEbenen), sgerade = modus('sgerade', 'III', dSgerade);
  const ebene = modus('ebene', 'II', (l, rng) => wuerfle(() => ebeneZu(dSchneiden(rng))));      // nur für die Probeprüfung

  /* ---------- Ganze Aufgabe: Lage zweier Geraden → Schnittpunkt → Gleichung der Ebene durch beide. Falsche Schritte zählen als Fehlversuch. ---------- */
  /** Ebene, die zwei sich schneidende Geraden enthält */
  function ebeneZu(s) {
    const n = kurz(kreuz(s.u, s.v2)), d = skalar(n, s.S);
    return d && klein(n, 6) && n.filter(x => !x).length < 2 && Math.abs(d) <= 30 ? Object.assign({}, s, { art: 'eg', n, d }) : null;
  }
  function dAufgabe(rng) {
    return wuerfle(() => {
      const s = dSchneiden(rng), e = ebeneZu(s);
      return e ? Object.assign({}, s, { n: e.n, teile: [Object.assign({ art: 'geraden', lage: 'schnitt' }, s), Object.assign({ art: 'spunkt' }, s), e] }) : null;
    });
  }
  const aufgabe = {
    generate(level, lp, rng) {
      const d = dAufgabe(rng), [a, , c] = d.teile, v = Object.assign(werte(a), { S: pkt('S', d.S), E: eText(c.n, c.d), n: vek(c.n) });
      return { key: 'aufg' + [d.A, d.u, d.B, d.v2].join('_'), prompt: T('aufgabe.1', v), data: Object.assign(d, { v }), answerType: 'schritte', solution: d.teile.map(loesung),
        hints: [hinweis(1, 'geraden.h1', v), hinweis(2, 'aufgabe.h2', v, { show: true })], meta: { ab: 'II', competence: 'aufgabe' } };
    },
    check(task, ans) { const t = task.data.teile[ans.n], c = ARTEN[t.art].pruefe(t, ans.wert); return c.ok ? { ok: true, praise: T('aufgabe.ok', task.data.v) } : c; },
    brief: a => brief(a.wert), label: ({ data: { v } }) => v.g + ', ' + v.h, praise: task => T('aufgabe.ok', task.data.v),
    render(stage, task) {
      const d = task.data, e = d.teile[2];
      mount(stage, d, gKopf(d), c => ({ punkte: [P('A', d.A), P('B', d.B, 'is-p')].concat(c.n === 2 || c.loesung ? [P('S', d.S, 'is-q')] : []), geraden: c.n || c.loesung ? linien(d) : [], flaechen: c.loesung ? [flaeche(e.n, e.d, [d.A, d.B, d.S], 'E')] : [] }));
    },
    input(entry, task, submit) {
      const d = task.data, v = d.v, feld = h('div', { class: 's29-feld' });
      let n = 0, api = null;
      entry.append(feld);
      function zeige() {
        const t = d.teile[n];
        feld.replaceChildren(h('p', { class: 's29-schritt', text: T('schritt', { n: n + 1, von: 3 }) }));
        LA.shell.promptEl.textContent = T('aufgabe.' + (n + 1), v);
        cur.n = n; cur.notiz.replaceChildren();
        if (n) task.hints[0] = hinweis(1, t.art + '.h1', werte(t));
        cur.raum.zeichne();
        api = ARTEN[t.art].ein(feld, t, wert => {
          if (!ARTEN[t.art].pruefe(t, wert).ok || n === 2) return submit({ n, wert });
          n++;
          LA.shell.coach.say(T('aufgabe.weiter.' + n, v), { state: 'ok', kind: 'ok' });
          zeige();
        });
      }
      zeige();
      return { mark: k => api.mark(k), retry: () => api.retry(), lock: () => api.lock(), solution: () => { if (n < 2) { n = 2; zeige(); } api.solution(); } };
    },
    applyHint(hi, task) { const t = task.data.teile[cur.n || 0]; if (hi.stage === 2) { cur.n = 2; loese(); } else if (ARTEN[t.art].h1) ARTEN[t.art].h1(t); },
    afterOk: loese,
    resultText: sum => (sum.stars === 3 ? T('res.aufgabe.3') : null)
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE, Teilaufgaben an denselben Objekten (Format siehe S19) ---------- */
  const teilA = (modus, stufe, be, task) => ({ modus, stufe, be, task });
  const beideEbenen = d => Object.assign({}, d, { art: 'ebenen', lage: skalar(d.n, d.m) ? 'schraeg' : 'senkrecht' });
  const pruefung = {
    1: [
      rng => { const e = wuerfle(() => ebeneZu(dSchneiden(rng))), s = Object.assign({}, e, { art: 'spunkt' }); delete s.n; delete s.d; return [teilA('schnitt', 1, 3, schnitt.bau(s)), teilA('ebene', 2, 2, ebene.bau(e))]; },
      rng => { const d = dSgerade(1, rng); return [teilA('ebenen', 1, 2, ebenen.bau(beideEbenen(d))), teilA('sgerade', 1, 3, sgerade.bau(d))]; }
    ],
    2: [
      rng => [teilA('lage', 2, 3, lage.bau(dGeraden(2, rng))), teilA('richtung', 2, 2, richtung.bau(dRicht(2, rng)))],
      rng => { const d = dSgerade(2, rng); return [teilA('ebenen', 2, 2, ebenen.bau(beideEbenen(d))), teilA('sgerade', 2, 3, sgerade.bau(d))]; }
    ]
  };

  LA.app = {
    modes: { richtung, lage, schnitt, ebenen, sgerade, aufgabe }, pruefmodi: { ebene }, pruefung,
    explanations: {
      geraden: {
        steps: () => ['richtung', 'identisch', 'parallel', 'schnitt', 'windschief'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const A = [1, 1, 1], u = [1, 2, 1], vorher = cur;
          /* je Schritt: Stützpunkt und Richtung von h, gegebenenfalls der Schnittpunkt */
          const bilder = [{ B: [4, 1, 3], v: [2, 4, 2] }, { B: [2, 3, 2], v: [2, 4, 2] }, { B: [4, 1, 3], v: [2, 4, 2] }, { B: [3, 2, 2], v: [-1, 1, 0], S: [2, 3, 2] }, { B: [3, 2, 4], v: [-1, 1, 0] }];
          let i = 0;
          mount(stage, {}, [], () => { const { B, v, S } = bilder[i]; return { punkte: [P('A', A), P('B', B, 'is-p')].concat(S ? [P('S', S, 'is-q')] : []), geraden: [{ A, u, name: 'g' }, { A: B, u: v, name: 'h', cls: 'is-zweit' }] }; });
          const eigen = cur; cur = vorher;               // die laufende Aufgabe behält ihr Material
          return { show(step, n) { i = n; eigen.kopf.replaceChildren(gleichung('g', A, u, 'r'), gleichung('h', bilder[n].B, bilder[n].v, 's')); eigen.raum.zeichne(); } };
        }
      }
    },
    _test: { eText, werte, LAGEG, LAGEE }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
