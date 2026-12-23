/* S26 Ebenen im Raum (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben (Analytische Geometrie, Prüfungsteil A).
   Modi: gleichung (Koordinatengleichung aufstellen) · punkte (Achsenschnittpunkte, fehlende Koordinate) · schnitt (Gerade und Ebene)
   · lage (Skalarprodukt, dann entscheiden) · abstand (Abstand Punkt–Ebene, Spiegelpunkt) · aufgabe (Gleichung, Abstand, Schnittpunkt).
   Eine Ebene ist überall { n: [a, b, c], d } mit ax + by + cz = d, Spannvektoren heißen u und v2 (v: Werte für Texte). Material: Engine-Komponente raum. Eingabe: LA.inputs.luecken. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a);
  const ACHSEN = ['x', 'y', 'z'];
  const { plus, minus, mal, skalar, gleich, kreuz, null3, parallel, num, gleichung, spalte } = LA.raum, pkt = LA.raum.punkt;
  const near = (a, b) => Math.abs(a - b) < 1e-9, lies = s => LA.inputs.luecken.lies(s), laenge = v => Math.hypot(...v);
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const kl = n => (n < 0 ? '(' + num(n) + ')' : num(n)), vek = a => '(' + a.map(num).join('; ') + ')';
  const gText = (A, u) => 'g: x = ' + vek(A) + ' + r · ' + vek(u);
  /** 2x + 3y − z = 6 */
  function eText(n, d) {
    const s = n.map((a, i) => (a ? (a < 0 ? ' − ' : ' + ') + (Math.abs(a) === 1 ? '' : num(Math.abs(a))) + ACHSEN[i] : '')).join('');
    return (s.startsWith(' − ') ? '−' + s.slice(3) : s.slice(3)) + ' = ' + num(d);
  }
  /** Punkt mit Buchstabe a an der gesuchten Stelle */
  const pktA = d => 'P(' + d.P.map((x, i) => (i === d.k ? 'a' : num(x))).join(' | ') + ')';

  /* ---------- Darstellung ---------- */
  let cur = null;
  const pt = (n, p) => h('span', { class: 's26-pt', text: pkt(n, p) }), eKopf = d => h('span', { class: 's26-e', text: 'E: ' + eText(d.n, d.d) });
  const drei = d => [pt('A', d.A), pt('B', d.B), pt('C', d.C)];
  function paramForm(d) { const el = gleichung('E', d.A, d.u, 'r'); el.append(h('span', { text: '+ s ·' }), spalte(d.v2)); return el; }
  function mount(stage, d, kopf, szene, pruefung) {
    const wrap = h('div', { class: 's26-mat' });
    stage.append(wrap);
    const c = cur = { d, loesung: false, kopf: h('div', { class: 's26-kopf' }, kopf), notiz: h('div', { class: 's26-notiz' }) };
    c.raum = LA.raum.ansicht(() => szene(c), T('raum'), d.n);
    wrap.append(c.kopf, ...(pruefung ? [] : [c.raum.box]), c.notiz);
  }
  const loese = () => { cur.loesung = true; cur.raum.zeichne(); }, notiere = (...x) => cur.notiz.replaceChildren(...x.map(text => h('span', { text })));
  /** Ausschnitt der Ebene um die genannten Punkte */
  function flaeche(d, punkte) {
    const m = mal(1 / punkte.length, punkte.reduce(plus)), s = 0.42 * Math.max(4, ...punkte.map(laenge));
    return { ecken: LA.raum.ausschnitt(d.n, d.d, m, s), name: 'E' };
  }
  const P = (name, p, cls) => ({ name, p, cls }), strecke = (a, b) => ({ a, b, cls: 'raum-strecke' });

  /* ---------- Eingaben: Lücken mit gemeinsamer Tastatur ---------- */
  const luecke = name => h('button', { type: 'button', class: 'slot s26-luecke', 'aria-label': name }), txt = text => h('span', { text });
  const gruppe = (...x) => h('span', { class: 's26-gruppe' }, x);
  /** f: Lücken, zeilen: Anzeige, loesung: Werte; o: weitere Angaben für LA.inputs.luecken */
  function eingabe(entry, f, zeilen, submit, loesung, o) {
    const box = h('div', { class: 'slots s26-ein' }, zeilen);
    entry.append(box);
    const api = LA.inputs.luecken(entry, f, submit, o);
    return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: () => api.setze(loesung) });
  }
  function eGleichung(entry, d, submit) {
    const f = ACHSEN.map(a => luecke(T('feld.koeff', { a }))).concat(luecke(T('feld.rechts')));
    return eingabe(entry, f, [h('div', { class: 's26-zeile' }, h('div', { class: 's26-links' }, gruppe(f[0], txt('x +')), gruppe(f[1], txt('y +')), gruppe(f[2], txt('z'))), gruppe(txt('='), f[3]))], submit, [...d.n, d.d].map(num));
  }
  const koordinaten = (name, z) => h('div', { class: 's26-koord' }, txt(name + '('), z[0], txt('|'), z[1], txt('|'), z[2], txt(')'));
  const ePunkt = (name, wert) => (entry, d, submit) => { const f = ACHSEN.map(a => luecke(T('feld.p', { a, n: name }))); return eingabe(entry, f, [koordinaten(name, f)], submit, wert(d).map(num)); };
  function eAchsen(entry, d, submit) {
    const f = ACHSEN.map(a => luecke(T('feld.achse', { a })));
    return eingabe(entry, f, [h('div', { class: 's26-achsen' }, f.map((l, i) => koordinaten('', [0, 1, 2].map(j => (i === j ? l : txt('0'))))))], submit, d.S.map(num));
  }
  const eZahl = (name, wert) => (entry, d, submit) => { const f = [luecke(name)]; return eingabe(entry, f, [h('div', { class: 's26-koord' }, txt(name + ' ='), f[0])], submit, [num(wert(d))]); };
  const LAGEN = ['schnitt', 'parallel', 'drin'];
  function eLage(entry, d, submit) {
    const f = [luecke(T('feld.skalar'))];
    let urteil = null;
    const setze = w => { urteil = w; wahl.classList.remove('s26-nudge'); knoepfe.forEach((b, i) => { b.classList.toggle('is-sel', w === LAGEN[i]); b.setAttribute('aria-pressed', String(w === LAGEN[i])); }); };
    const knoepfe = LAGEN.map(w => h('button', { type: 'button', class: 'btn s26-urteil', 'aria-pressed': 'false', text: T('urteil.' + w), onclick: () => setze(w) })), wahl = h('div', { class: 's26-wahl' }, knoepfe);
    const api = eingabe(entry, f, [h('div', { class: 's26-koord' }, LA.raum.pfeil('n'), txt('·'), LA.raum.pfeil('u'), txt('='), f[0]), wahl], w => submit({ w: w[0], urteil }), [num(d.w)],
      { bereit: () => { if (!urteil) wahl.classList.add('s26-nudge'); return !!urteil; } }), { lock, solution } = api;
    return Object.assign(api, { solution: () => { solution(); setze(d.lage); }, lock: () => { lock(); knoepfe.forEach(b => { b.disabled = true; }); } });
  }

  /* ---------- Prüfungen ---------- */
  const zahlen = (ans, fn) => { const w = [].concat(ans).map(lies); return w.some(isNaN) ? fail('SYNTAX') : fn(w); };
  /** Jede Gleichung derselben Ebene gilt, also auch jedes Vielfache */
  const pruefeGleichung = (d, ans) => zahlen(ans, w => {
    const n = w.slice(0, 3), k = skalar(n, d.n) / skalar(d.n, d.n);
    if (null3(n)) return fail('NULLVEKTOR');
    if (parallel(n, d.n)) return near(w[3], k * d.d) ? { ok: true } : near(w[3], -k * d.d) ? fail('VORZEICHEN_D') : fail('RECHTS');
    if (d.v2 && (parallel(n, d.u) || parallel(n, d.v2))) return fail('RICHTUNG');
    if (!d.v2 && (gleich(n, d.A) || (d.H && gleich(n, d.H)))) return fail('ORTSVEKTOR');
    if (parallel(n.map(Math.abs), d.n.map(Math.abs))) return fail('VORZEICHEN_N');
    return fail('NORMALE', d.v2 ? 'NORMALE' : 'NORMALE_GEGEBEN');
  });
  const pruefeAchsen = (d, ans) => zahlen(ans, w => {
    if (gleich(w, d.S)) return { ok: true };
    const falsch = [0, 1, 2].filter(i => !near(w[i], d.S[i])), alle = f => falsch.every(i => near(w[i], f(i)));
    return alle(i => -d.S[i]) ? fail('VORZEICHEN') : alle(i => d.n[i]) ? fail('KOEFFIZIENT') : alle(() => d.d) ? fail('NICHT_GETEILT') : fail('WRONG', 'ACHSEN');
  });
  const pruefeKoord = (d, ans) => zahlen(ans, ([w]) => {
    const a = d.P[d.k];
    return near(w, a) ? { ok: true } : near(w, -a) ? fail('VORZEICHEN') : near(w, a * d.n[d.k]) ? fail('NICHT_GETEILT', 'NICHT_GETEILT_A') : fail('WRONG', 'KOORD');
  });
  const pruefeSchnitt = (d, ans) => zahlen(ans, w => {
    if (gleich(w, d.S)) return { ok: true };
    if (gleich(w, mal(d.r, d.u))) return fail('STUETZ_FEHLT');
    if (parallel(minus(w, d.A), d.u)) return gleich(w, minus(d.A, mal(d.r, d.u))) ? fail('VORZEICHEN', 'VORZEICHEN_R') : fail('NICHT_IN_E');
    return fail('NICHT_AUF_G', near(skalar(w, d.n), d.d) ? 'NUR_IN_E' : 'NICHT_AUF_G');
  });
  const pruefeLage = (d, ans) => zahlen(ans.w, ([w]) => {
    if (!near(w, d.w)) return fail('SKALAR');
    if (ans.urteil === d.lage) return { ok: true };
    return d.w ? fail('URTEIL', 'URTEIL_SCHNITT') : ans.urteil === 'schnitt' ? fail('URTEIL', 'URTEIL_NULL') : fail('PUNKTPROBE');
  });
  const pruefeAbstand = (d, ans) => zahlen(ans, ([w]) => {
    const e = Math.abs(skalar(d.n, d.P) - d.d), l = laenge(d.n);
    if (near(w, d.abst)) return { ok: true };
    return near(w, -d.abst) ? fail('NEGATIV') : near(w, e) ? fail('NICHT_GETEILT', 'NICHT_GETEILT_N') : near(w, e / l / l) ? fail('WURZEL') : near(w, Math.abs(skalar(d.n, d.P)) / l) ? fail('OHNE_D') : fail('WRONG', 'ABSTAND');
  });
  const pruefeSpiegel = (d, ans) => zahlen(ans, w => {
    if (gleich(w, d.Q)) return { ok: true };
    return gleich(w, d.F) ? fail('LOTFUSS') : gleich(w, d.P) ? fail('AUSGANGSPUNKT') : gleich(w, minus(mal(2, d.P), d.Q)) ? fail('FALSCHE_SEITE') : parallel(minus(w, d.P), d.n) ? fail('WRONG', 'SPIEGEL') : fail('NICHT_SENKRECHT');
  });

  /* ---------- Aufgaben ---------- */
  function wuerfle(bau) { for (let i = 0; i < 20000; i++) { const d = bau(); if (d) return d; } throw new Error('S26: keine Aufgabe gefunden'); }
  const v3 = f => [f(), f(), f()], klein = (p, m) => p.every(x => Math.abs(x) <= m), ggt = (a, b) => (b ? ggt(b, a % b) : Math.abs(a)), teiler = u => u.reduce(ggt, 0);
  const vektor = (rng, m, nullen) => { let u; do u = v3(() => rng.int(-m, m)); while (teiler(u) !== 1 || u.filter(x => !x).length > nullen); return u; };
  const punktZ = (rng, m) => v3(() => rng.int(-m, m));
  /** Normalenvektor mit ganzzahliger Länge 3 */
  const glatt = rng => rng.shuffle([1, 2, 2]).map(x => (rng.chance(0.35) ? -x : x));
  const ebene = (rng, m, nullen, A) => { const n = vektor(rng, m, nullen); return { n, d: skalar(n, A) }; };

  function dGleichung(level, rng) {
    return wuerfle(() => {
      const art = level === 1 ? rng.pick(['normal', 'lot']) : rng.pick(['drei', 'param']), A = punktZ(rng, 4);
      if (null3(A)) return null;
      if (level === 1) {
        const e = ebene(rng, 5, 1, A), H = art === 'lot' ? punktZ(rng, 4) : null;
        return e.d && Math.abs(e.d) <= 30 && !parallel(e.n, A) && !(H && (null3(H) || parallel(H, e.n) || gleich(H, A))) ? Object.assign(e, { art, A, H }) : null;
      }
      return dDrei(rng, A, art);
    });
  }
  /** Ebene durch A mit den Spannvektoren u und v */
  function dDrei(rng, A, art) {
    const u = vektor(rng, 4, 1), v = vektor(rng, 4, 1), k = kreuz(u, v), t = teiler(k);
    if (!t) return null;
    const n = mal(1 / t, k).map(x => x || 0), d = skalar(n, A), B = plus(A, u), C = plus(A, v);
    return d && klein(n, 5) && n.filter(x => !x).length < 2 && Math.abs(d) <= 30 && klein(B, 6) && klein(C, 6) ? { art, n, d, A, u, v2: v, B, C } : null;
  }
  function dAchsen(level, rng) {
    return wuerfle(() => {
      const d = rng.pick([4, 6, 8, 10, 12, -6, -12]), S = v3(() => rng.pick([1, 2, 3, 4, 5, 6]) * (rng.chance(0.3) ? -1 : 1)), n = S.map(s => d / s);
      return n.every(x => Number.isInteger(x) && Math.abs(x) <= 6) && teiler([...n, d]) === 1 && new Set(S.map(Math.abs)).size > 1 && !n.some((x, i) => x === S[i]) ? { art: 'achsen', n, d, S } : null;
    });
  }
  /** Punkt in der Ebene e (sonst einer neuen), eine Koordinate gesucht */
  function dKoord(rng, e0) {
    return wuerfle(() => {
      const k = rng.int(0, 2), R = punktZ(rng, 5), e = e0 || ebene(rng, 5, 0, R);
      if (Math.abs(e.n[k]) < 2 || Math.abs(e.d) > 30) return null;
      R[k] = 0; R[k] = (e.d - skalar(e.n, R)) / e.n[k];
      return Number.isInteger(R[k]) && R[k] && klein(R, 9) ? { art: 'koord', n: e.n, d: e.d, P: R, k } : null;
    });
  }
  function dSchnitt(level, rng, e0) {
    return wuerfle(() => {
      const S = punktZ(rng, 6), u = vektor(rng, 4, 1), r = rng.pick([-3, -2, -1, 1, 2, 3]), A = minus(S, mal(r, u)), e = e0 || ebene(rng, 4, 1, S), B = plus(A, u);
      return near(skalar(e.n, S), e.d) && Math.abs(e.d) <= 30 && klein(A, 8) && klein(B, 8) && skalar(e.n, u) && !null3(A) && !null3(S) && !gleich(B, S) && !gleich(S, mal(r, u)) ? { art: level === 2 ? 'durch' : 'g', n: e.n, d: e.d, A, u, B, r, S } : null;
    });
  }
  function dLage(level, rng, e0) {
    const lage = rng.pick(level === 1 ? LAGEN.slice(0, 2) : LAGEN);
    return wuerfle(() => {
      const A = punktZ(rng, 5), u = vektor(rng, 4, 1), e = e0 || (e => Object.assign(e, { d: lage === 'drin' ? e.d : e.d + rng.pick([-4, -3, 2, 3, 5]) }))(ebene(rng, 4, 1, A)), w = skalar(e.n, u), auf = near(skalar(e.n, A), e.d);
      return !null3(A) && Math.abs(e.d) <= 30 && (lage === 'schnitt' ? w && !auf : !w && auf === (lage === 'drin')) ? { art: 'lage', n: e.n, d: e.d, A, u, w, lage } : null;
    });
  }
  /** Abstand und Spiegelpunkt: P = F + t · n mit Normalenvektor der Länge 3 */
  function dAbstand(level, rng) {
    return wuerfle(() => {
      const n = glatt(rng), F = punktZ(rng, 5), t = rng.pick([-2, -1, 1, 2]), X = plus(F, mal(t, n)), Q = minus(F, mal(t, n)), d = skalar(n, F);
      return d && Math.abs(d) <= 30 && klein(X, 7) && klein(Q, 9) && !null3(F) && !null3(Q) ? { art: level === 1 ? 'abstand' : 'spiegel', n, d, P: X, F, Q, r: -t, abst: 3 * Math.abs(t) } : null;
    });
  }

  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });
  const summe = (n, X) => n.map((a, i) => (a ? kl(a) + ' · ' + kl(X[i]) : '')).filter(Boolean).join(' + ');
  const eingesetzt = d => d.n.map((a, i) => (a ? kl(a) + ' · ' + (d.u[i] ? '(' + num(d.A[i]) + (d.u[i] < 0 ? ' − ' : ' + ') + (Math.abs(d.u[i]) === 1 ? '' : num(Math.abs(d.u[i]))) + 'r)' : kl(d.A[i])) : '')).filter(Boolean).join(' + ') + ' = ' + num(d.d);
  /** Alle Werte für die Texte einer Aufgabe */
  function werte(d) {
    const v = { E: eText(d.n, d.d), n: vek(d.n), d: num(d.d) };
    for (const k of ['A', 'B', 'C', 'S', 'F']) if (Array.isArray(d[k])) v[k] = pkt(k, d[k]);
    if (d.S && d.art === 'achsen') v.S = d.S.map(num).join(', ');
    if (d.P) Object.assign(v, d.art === 'koord' ? { P: pktA(d), a: num(d.P[d.k]), gl: num(d.n[d.k]) + ' · a = ' + num(d.n[d.k] * d.P[d.k]) } : { P: pkt('P', d.P), Q: pkt('P′', d.Q), l: num(skalar(d.n, d.P)), e: num(Math.abs(skalar(d.n, d.P) - d.d)), abst: num(d.abst) });
    if (d.A) v.nA = summe(d.n, d.A) + ' = ' + num(skalar(d.n, d.A));
    if (d.lage) Object.assign(v, { w: num(d.w), nu: summe(d.n, d.u) + ' = ' + num(d.w), urteil: T('urteil.lang.' + d.lage, { l: num(skalar(d.n, d.A)), d: num(d.d) }) });
    if (d.r != null) v.r = num(d.r);
    if (d.S && d.u) v.gl = num(skalar(d.n, d.A)) + ' + r · ' + kl(skalar(d.n, d.u)) + ' = ' + num(d.d);
    return v;
  }
  /** Eine Aufgabenart: Fragetext, Kopf, Bild, Eingabe, Prüfung. Die Schlüssel sind zugleich die Textschlüssel. */
  const G = d => ({ A: d.A, u: d.u, name: 'g' });
  const ARTEN = {
    normal: { pruefe: pruefeGleichung, ein: eGleichung, loes: d => [...d.n, d.d], kopf: d => [pt('A', d.A), h('div', { class: 'raum-gl' }, LA.raum.pfeil('n'), txt('='), spalte(d.n))],
      szene: c => ({ punkte: [P('A', c.d.A)], strecken: [strecke(c.d.A, plus(c.d.A, mal(3 / laenge(c.d.n), c.d.n)))], flaechen: c.loesung ? [flaeche(c.d, [c.d.A])] : [] }) },
    lot: { pruefe: pruefeGleichung, ein: eGleichung, loes: d => [...d.n, d.d], kopf: d => [pt('A', d.A), gleichung('g', d.H, d.n)],
      szene: c => ({ punkte: [P('A', c.d.A)], geraden: [{ A: c.d.H, u: c.d.n, name: 'g' }], flaechen: c.loesung ? [flaeche(c.d, [c.d.A])] : [] }) },
    drei: { pruefe: pruefeGleichung, ein: eGleichung, loes: d => [...d.n, d.d], kopf: drei, h1: d => notiere('AB = ' + vek(d.u), 'AC = ' + vek(d.v2)),
      szene: c => ({ punkte: ['A', 'B', 'C'].map(k => P(k, c.d[k])), flaechen: c.loesung ? [flaeche(c.d, [c.d.A, c.d.B, c.d.C])] : [] }) },
    param: { pruefe: pruefeGleichung, ein: eGleichung, loes: d => [...d.n, d.d], kopf: d => [paramForm(d)],
      szene: c => ({ punkte: [P('A', c.d.A)], strecken: [strecke(c.d.A, c.d.B), strecke(c.d.A, c.d.C)], flaechen: c.loesung ? [flaeche(c.d, [c.d.A, c.d.B, c.d.C])] : [] }) },
    achsen: { pruefe: pruefeAchsen, ein: eAchsen, loes: d => d.S, kopf: d => [eKopf(d)],
      szene: c => { const S = c.d.S.map((s, i) => [0, 1, 2].map(j => (i === j ? s : 0))); return c.loesung ? { punkte: S.map((p, i) => P('S' + '₁₂₃'[i], p, 'is-q')), flaechen: [{ ecken: S, name: 'E' }] } : { flaechen: [flaeche(c.d, [[0, 0, 0]])] }; } },
    koord: { pruefe: pruefeKoord, ein: eZahl('a', d => d.P[d.k]), loes: d => [d.P[d.k]], kopf: d => (d.B ? drei(d) : [eKopf(d)]), h1: d => { if (!d.B) notiere(d.n.map((a, i) => (a ? kl(a) + ' · ' + (i === d.k ? 'a' : kl(d.P[i])) : '')).filter(Boolean).join(' + ') + ' = ' + num(d.d)); },
      szene: c => ({ punkte: c.loesung ? [P('P', c.d.P, 'is-q')] : [], flaechen: [flaeche(c.d, [c.d.P])] }) },
    g: { pruefe: pruefeSchnitt, ein: ePunkt('S', d => d.S), loes: d => d.S, kopf: d => [eKopf(d), gleichung('g', d.A, d.u)], h1: d => notiere(eingesetzt(d)),
      szene: c => ({ punkte: [P('A', c.d.A)].concat(c.loesung ? [P('S', c.d.S, 'is-q')] : []), geraden: [G(c.d)], flaechen: [flaeche(c.d, [c.d.S])] }) },
    durch: { pruefe: pruefeSchnitt, ein: ePunkt('S', d => d.S), loes: d => d.S, kopf: d => [eKopf(d), pt('A', d.A), pt('B', d.B)], h1: d => notiere(gText(d.A, d.u)),
      szene: c => ({ punkte: [P('A', c.d.A), P('B', c.d.B)].concat(c.loesung ? [P('S', c.d.S, 'is-q')] : []), geraden: [G(c.d)], flaechen: [flaeche(c.d, [c.d.S])] }) },
    lage: { pruefe: pruefeLage, ein: eLage, loes: d => ({ w: num(d.w), urteil: d.lage }), kopf: d => [eKopf(d), gleichung('g', d.A, d.u)], h1: d => notiere('n = ' + vek(d.n), 'u = ' + vek(d.u)),
      szene: c => ({ punkte: [P('A', c.d.A)], geraden: [G(c.d)], flaechen: [flaeche(c.d, [c.d.A])] }) },
    abstand: { pruefe: pruefeAbstand, ein: (e, d, s) => eZahl(T('feld.abstand'), x => x.abst)(e, d, s), loes: d => [d.abst], kopf: d => [eKopf(d), pt('P', d.P)],
      szene: c => ({ punkte: [P('P', c.d.P, 'is-p')].concat(c.loesung ? [P('F', c.d.F, 'is-q')] : []), strecken: c.loesung ? [strecke(c.d.P, c.d.F)] : [], flaechen: [flaeche(c.d, [c.d.F, c.d.P])] }) },
    spiegel: { pruefe: pruefeSpiegel, ein: ePunkt('P′', d => d.Q), loes: d => d.Q, kopf: d => [eKopf(d), pt('P', d.P)],
      szene: c => ({ punkte: [P('P', c.d.P, 'is-p')].concat(c.loesung ? [P('F', c.d.F), P('P′', c.d.Q, 'is-q')] : []), strecken: c.loesung ? [strecke(c.d.P, c.d.Q)] : [], flaechen: [flaeche(c.d, [c.d.F, c.d.P])] }) }
  };
  const loesung = d => { const l = ARTEN[d.art].loes(d); return Array.isArray(l) ? l.map(num) : l; };
  const brief = a => (Array.isArray(a) ? a.join(' | ') : a.w + ', ' + T('urteil.' + a.urteil));
  /** gegebene Größen als Text (Lehrkraftansicht) */
  function angaben(d) {
    const E = 'E: ' + d.v.E, abc = [d.v.A, d.v.B, d.v.C].join(', ');
    switch (d.art) {
      case 'normal': return d.v.A + ', n = ' + d.v.n;
      case 'lot': return d.v.A + ', ' + gText(d.H, d.n);
      case 'drei': return abc;
      case 'param': return 'E: x = ' + vek(d.A) + ' + r · ' + vek(d.u) + ' + s · ' + vek(d.v2);
      case 'koord': return d.B ? abc : E;
      case 'durch': return E + ', ' + d.v.A + ', ' + d.v.B;
      case 'g': case 'lage': return E + ', ' + gText(d.A, d.u);
      default: return E + (d.P ? ', ' + d.v.P : '');
    }
  }
  const schluessel = d => [d.art, d.n, d.d, d.A, d.u, d.P, d.k, d.B ? 'B' : ''].join('_');
  function modus(id, ab, daten) {
    return {
      generate(level, lp, rng) { return this.bau(daten(level, rng)); },
      bau(d) {
        const v = werte(d), a = d.art, frage = a + '.p' + (a === 'koord' && d.B ? '.durch' : '');
        return { key: id + schluessel(d), prompt: T(frage, v), data: Object.assign({}, d, { v, frage }), answerType: id, solution: loesung(d),
          hints: [hinweis(1, a + '.h1' + (a === 'koord' && d.B ? '.durch' : ''), v), hinweis(2, a + '.h2', v, { show: true })], meta: { ab, competence: id } };
      },
      check(task, ans) { const c = ARTEN[task.data.art].pruefe(task.data, ans); return c.ok ? { ok: true, praise: this.praise(task) } : c; },
      brief, label: ({ data: d }) => T(d.frage, d.v) + ' ' + angaben(d),
      praise: ({ data: d }) => T(d.art + '.ok', d.v),
      render(stage, task, ctx) { const d = task.data, a = ARTEN[d.art]; mount(stage, d, a.kopf(d), a.szene, !!(ctx && ctx.pruefung)); },
      input(entry, task, submit) { return ARTEN[task.data.art].ein(entry, task.data, submit); },
      applyHint(hi, task) { const a = ARTEN[task.data.art]; if (hi.stage === 2) loese(); else if (a.h1) a.h1(task.data); },
      afterOk: loese,
      resultText: sum => (sum.stars === 3 ? T('res.' + id + '.3') : null)
    };
  }
  const gleichungM = modus('gleichung', 'I', dGleichung), punkte = modus('punkte', 'I', (l, rng) => (l === 1 ? dAchsen(l, rng) : dKoord(rng)));
  const schnitt = modus('schnitt', 'II', dSchnitt), lage = modus('lage', 'II', dLage), abstand = modus('abstand', 'II', dAbstand);

  /* ---------- Ganze Aufgabe: Gleichung aus drei Punkten → Abstand von P → Schnittpunkt mit g durch P. Falsche Schritte zählen als Fehlversuch. ---------- */
  function dAufgabe(rng) {
    return wuerfle(() => {
      const n = glatt(rng), p = [[0, n[2], -n[1]], [-n[2], 0, n[0]], [n[1], -n[0], 0]].map(x => mal(1 / teiler(x), x)), [u, v] = rng.shuffle(p.slice()), A = punktZ(rng, 4), d = skalar(n, A);
      const t = rng.pick([-2, -1, 1, 2]), F = plus(A, plus(mal(rng.int(-1, 2), u), mal(rng.int(-1, 1), v))), X = plus(F, mal(t, n)), w = vektor(rng, 3, 1), nw = skalar(n, w), r = -9 * t / nw, S = plus(X, mal(r, w)), B = plus(A, u), C = plus(A, v);
      if (!d || Math.abs(d) > 30 || !nw || !Number.isInteger(r) || Math.abs(r) > 3 || null3(A) || null3(X) || null3(S) || parallel(w, n) || ![A, B, C, X, S].every(q => klein(q, 7)) || gleich(plus(X, w), S)) return null;
      const e = { n, d };
      return { n, d, X, w, S, teile: [Object.assign({ art: 'drei', A, u, v2: v, B, C }, e), Object.assign({ art: 'abstand', P: X, F, Q: minus(mal(2, F), X), r: -t, abst: 3 * Math.abs(t) }, e), Object.assign({ art: 'g', A: X, u: w, r, S }, e)] };
    });
  }
  const zeigE = d => cur.kopf.replaceChildren(eKopf(d), pt('P', d.X), gleichung('g', d.X, d.w));
  const aufgabe = {
    generate(level, lp, rng) {
      const d = dAufgabe(rng), [a, b, c] = d.teile, v = Object.assign(werte(a), { P: pkt('P', d.X), S: pkt('S', d.S), abst: num(b.abst), r: num(c.r) });
      return { key: 'aufg' + [a.A, a.B, a.C, d.X, d.w].join('_'), prompt: T('aufgabe.1', v), data: Object.assign(d, { v }), answerType: 'schritte', solution: d.teile.map(loesung),
        hints: [hinweis(1, 'drei.h1', v), hinweis(2, 'aufgabe.h2', v, { show: true })], meta: { ab: 'II', competence: 'aufgabe' } };
    },
    check(task, ans) { const t = task.data.teile[ans.n], c = ARTEN[t.art].pruefe(t, ans.wert); return c.ok ? { ok: true, praise: T('aufgabe.ok', task.data.v) } : c; },
    brief: a => brief(a.wert), label: ({ data: { v } }) => [v.A, v.B, v.C, v.P].join(', '), praise: task => T('aufgabe.ok', task.data.v),
    render(stage, task) {
      const d = task.data, [a, b] = d.teile;
      mount(stage, d, drei(a), c => ({ punkte: ['A', 'B', 'C'].map(k => P(k, a[k])).concat(c.n ? [P('P', d.X, 'is-p')] : [], c.loesung ? [P('S', d.S, 'is-q')] : []), geraden: c.n === 2 ? [{ A: d.X, u: d.w, name: 'g' }] : [],
        strecken: c.n === 2 && !c.loesung ? [strecke(d.X, b.F)] : [], flaechen: c.n ? [flaeche(d, [a.A, a.B, a.C, d.X])] : [] }));
    },
    input(entry, task, submit) {
      const d = task.data, v = d.v, feld = h('div', { class: 's26-feld' });
      let n = 0, api = null;
      entry.append(feld);
      function zeige() {
        const t = d.teile[n];
        feld.replaceChildren(h('p', { class: 's26-schritt', text: T('schritt', { n: n + 1, von: 3 }) }));
        LA.shell.promptEl.textContent = T('aufgabe.' + (n + 1), v);
        cur.n = n; cur.notiz.replaceChildren();
        if (n) { zeigE(d); task.hints[0] = hinweis(1, t.art + '.h1', werte(t)); }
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
    applyHint(hi, task) { const t = task.data.teile[cur.n || 0]; if (hi.stage === 2) { zeigE(task.data); cur.n = 2; loese(); } else if (ARTEN[t.art].h1) ARTEN[t.art].h1(t); },
    afterOk: loese,
    resultText: sum => (sum.stars === 3 ? T('res.aufgabe.3') : null)
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE, Teilaufgaben an derselben Ebene (Format siehe S19) ---------- */
  const teilA = (modus, stufe, be, task) => ({ modus, stufe, be, task });
  /** Zu manchen Ebenen gibt es keine passende zweite Teilaufgabe: dann neu würfeln */
  const paar = bau => rng => wuerfle(() => { try { return bau(rng); } catch (e) { return null; } });
  const pruefung = {
    1: [
      paar(rng => { const e = dAchsen(1, rng); return [teilA('punkte', 1, 3, punkte.bau(e)), teilA('punkte', 2, 2, punkte.bau(dKoord(rng, e)))]; }),
      paar(rng => { const s = dSchnitt(1, rng); return [teilA('schnitt', 1, 3, schnitt.bau(s)), teilA('lage', 2, 2, lage.bau(dLage(2, rng, s)))]; })
    ],
    2: [
      paar(rng => { const e = dDrei(rng, punktZ(rng, 4), 'drei'); if (!e || null3(e.A)) return null; const k = dKoord(rng, e); return [teilA('gleichung', 2, 3, gleichungM.bau(e)), teilA('punkte', 2, 2, punkte.bau(Object.assign({}, k, { A: e.A, B: e.B, C: e.C })))]; }),
      rng => { const d = dAbstand(1, rng); return [teilA('abstand', 1, 2, abstand.bau(d)), teilA('abstand', 2, 3, abstand.bau(Object.assign({}, d, { art: 'spiegel' })))]; }
    ]
  };

  /* ---------- Erklärung: E: 2x + y + 2z = 6, g durch P(3 | 3 | 3) ---------- */
  LA.app = {
    modes: { gleichung: gleichungM, punkte, schnitt, lage, abstand, aufgabe }, pruefung,
    explanations: {
      ebene: {
        steps: () => ['normale', 'gleichung', 'achsen', 'schnitt', 'abstand'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const e = { n: [2, 1, 2], d: 6 }, A = [1, 2, 1], X = [3, 3, 3], u = [1, 1, 3], S = [2, 2, 0], ecken = [[3, 0, 0], [0, 6, 0], [0, 0, 3]], vorher = cur;
          let i = 0;
          mount(stage, e, [], () => [
            { punkte: [P('A', A)], strecken: [strecke(A, X)], flaechen: [flaeche(e, [A, X])] },
            { punkte: [P('A', A)], strecken: [strecke(A, X)], flaechen: [flaeche(e, [A, X])] },
            { punkte: ecken.map((p, k) => P('S' + '₁₂₃'[k], p, 'is-q')), flaechen: [{ ecken, name: 'E' }] },
            { punkte: [P('P', X, 'is-p'), P('S', S, 'is-q')], geraden: [{ A: X, u, name: 'g' }], flaechen: [flaeche(e, [A, X])] },
            { punkte: [P('P', X, 'is-p'), P('F', A, 'is-q')], strecken: [strecke(X, A)], flaechen: [flaeche(e, [A, X])] }][i]);
          const eigen = cur; cur = vorher;               // die laufende Aufgabe behält ihr Material
          return { show(step, n) { i = n; eigen.kopf.replaceChildren(...(n ? [eKopf(e)] : [pt('A', A), h('div', { class: 'raum-gl' }, LA.raum.pfeil('n'), txt('='), spalte(e.n))]), ...(n === 3 ? [gleichung('g', X, u)] : n === 4 ? [pt('P', X)] : [])); eigen.raum.zeichne(); } };
        }
      }
    },
    _test: { eText, werte, LAGEN }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
