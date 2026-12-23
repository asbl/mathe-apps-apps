/* S20 Gleichungen umformen – Klasse 7/8. Terme einer linearen Gleichung direkt anfassen: über das Gleichheitszeichen
   ziehen, gleichartige Terme aufeinander ziehen, Faktoren auf die Klammer ziehen, beide Seiten teilen oder malnehmen.
   Alles geht auch durch Antippen und mit der Tastatur.
   Modi: waage (Vorstellung: auf beiden Seiten gleich viel wegnehmen) · probe (einsetzen: Ist die Zahl eine Lösung?) ·
   entdecken (die App rechnet jeden Schritt aus) · ueben (das Kind wählt die Rechnung und gibt das Ergebnis ein) ·
   fehler (falsche Zeile im Rechenweg finden und verbessern) · aufstellen (vom Text zur Gleichung) ·
   eigene (eigene Gleichungen eingeben, bearbeiten und als Link verteilen; Einstellung „gleichungen“).
   Gleichung = { l: [Term], r: [Term] }, leere Seite = 0. Term = { id, k, x: false } Zahl · { id, k, x: true, d? } k·x/d ·
   { id, k, in: [Term] } Klammer mit Faktor. k und d sind ganze Zahlen, d > 1 nur bei Brüchen.
   Der Regelkern (LA.app.kern) ist frei von DOM und erzeugt nur äquivalente Gleichungen. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v);
  const h = (...a) => LA.h(...a);
  const hint = (stage, key, vars) => ({ stage, text: T(key, vars), action: { stage } });

  /* ---------- Schreibweise ---------- */
  const NB = ' ';
  const den = t => t.d || 1;
  const betrag = t => {
    const f = Math.abs(t.k) === 1 ? '' : String(Math.abs(t.k));
    return t.in ? f + '(' + seite(t.in) + ')' : t.x ? f + 'x' + (den(t) > 1 ? '/' + t.d : '') : String(Math.abs(t.k));
  };
  const allein = t => (t.k < 0 ? '−' : '') + betrag(t);                              // −3x
  const mitZeichen = t => (t.k < 0 ? '−' : '+') + NB + betrag(t);                    // − 3x, bricht nicht um
  const imTerm = (t, i) => (i ? mitZeichen(t) : allein(t));
  const seite = ts => (ts.length ? ts.map(imTerm).join(' ') : '0');
  const text = eq => seite(eq.l) + ' = ' + seite(eq.r);
  const zahl = n => (n < 0 ? '−' : '') + Math.abs(n);
  const klammer = n => (n < 0 ? '(−' + -n + ')' : String(n));
  const gegen = t => Object.assign({}, t, { k: -t.k });
  /** Text mit Brüchen: x/4 wird als Bruch gesetzt, bleibt aber als „x/4“ lesbar (Vorlesen, Kopieren). */
  const satz = s => String(s).split(/(\d*x\/\d+)/).filter(Boolean).map(p => {
    const m = /^(\d*x)\/(\d+)$/.exec(p);
    return m ? h('span', { class: 'gu-bruch' }, h('span', { text: m[1] }), h('span', { class: 'gu-strich', text: '/' }), h('span', { text: m[2] })) : p;
  });

  /* ---------- Regelkern ---------- */
  const ggt = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const bruch = (id, k, d) => { const t = ggt(k, d); return d / t > 1 ? { id, k: k / t, x: true, d: d / t } : { id, k: k / t, x: true }; };
  const andere = s => (s === 'l' ? 'r' : 'l');
  const wo = (eq, id) => (eq.l.some(t => t.id === id) ? 'l' : 'r');
  const finde = (eq, id) => eq[wo(eq, id)].find(t => t.id === id);
  const neueId = eq => Math.max(...eq.l.concat(eq.r).map(t => t.id)) + 1;
  const gleichartig = (a, b) => a !== b && !a.in && !b.in && a.x === b.x;
  /** Term auf die andere Seite: auf beiden Seiten wird der Gegenterm addiert. */
  function wechsel(eq, id) {
    const s = wo(eq, id), t = finde(eq, id), z = andere(s);
    return { [s]: eq[s].filter(u => u.id !== id), [z]: eq[z].concat(gegen(t)) };
  }
  /** Zwei gleichartige Terme derselben Seite addieren; das Ergebnis steht an der Stelle des ersten. */
  function fassen(eq, a, b) {
    const s = wo(eq, a), A = finde(eq, a), B = finde(eq, b);
    if (s !== wo(eq, b) || !gleichartig(A, B)) return null;
    const ts = eq[s], erster = ts.indexOf(A) < ts.indexOf(B) ? A : B;
    const summe = A.x ? bruch(erster.id, A.k * den(B) + B.k * den(A), den(A) * den(B)) : { id: erster.id, k: A.k + B.k, x: false };
    return { [s]: ts.map(t => (t === erster ? summe : t)).filter(t => (t === summe ? t.k !== 0 : t !== A && t !== B)), [andere(s)]: eq[andere(s)] };
  }
  function aufloesen(eq, id) {
    const s = wo(eq, id), t = finde(eq, id);
    if (!t.in) return null;
    let n = neueId(eq);
    const teile = t.in.map((u, i) => Object.assign({}, u, { id: i ? n++ : id, k: u.k * t.k }));
    return { [s]: [].concat(...eq[s].map(u => (u === t ? teile : [u]))), [andere(s)]: eq[andere(s)] };
  }
  /** Steht k·x, k·x/d oder k·(…) allein und gegenüber nur eine Zahl? → passende Rechnung für beide Seiten: { s, t, c, op, n } */
  function skala(eq) {
    for (const s of ['l', 'r']) {
      const t = eq[s][0], o = eq[andere(s)];
      if (eq[s].length !== 1 || !(t.x || t.in) || o.length > 1 || (o[0] && (o[0].x || o[0].in))) continue;
      const c = o[0] ? o[0].k : 0;
      if (den(t) > 1) return { s, t, c, op: '·', n: t.d };
      if (t.k !== 1 && c % t.k === 0) return { s, t, c, op: ':', n: t.k };
    }
    return null;
  }
  /** Beide Seiten mit n malnehmen oder durch n teilen (nur, wenn der Term allein steht und es aufgeht). */
  function skalieren(eq, op, n) {
    const q = skala(eq);
    if (!q || !n) return null;
    const o = andere(q.s), k = op === ':' ? q.t.k / n : q.t.k * n / den(q.t), c = (op === ':' ? q.c / n : q.c * n) + 0;
    if (!Number.isInteger(k) || !Number.isInteger(c) || (op === ':' && den(q.t) > 1)) return null;
    let i = neueId(eq);
    const links = q.t.in ? (k === 1 ? q.t.in.map((u, j) => Object.assign({}, u, { id: j ? i++ : q.t.id })) : [Object.assign({}, q.t, { k })]) : [{ id: q.t.id, k, x: true }];
    return { [q.s]: links, [o]: c === 0 ? [] : [{ id: eq[o][0].id, k: c, x: false }] };
  }
  /** Ergebnis ablesen: { x } oder, wenn x weggefallen ist, { fall: 'keine' | 'alle' }; sonst null */
  function fertig(eq) {
    const alle = eq.l.concat(eq.r);
    if (alle.some(t => t.in)) return null;
    if (!alle.some(t => t.x)) return eq.l.length < 2 && eq.r.length < 2 ? { fall: wertSeite(eq.l) === wertSeite(eq.r) ? 'alle' : 'keine' } : null;
    for (const s of ['l', 'r']) {
      const o = eq[andere(s)];
      if (eq[s].length === 1 && eq[s][0].x && eq[s][0].k === 1 && den(eq[s][0]) === 1 && o.length <= 1 && !(o[0] && o[0].x)) return { x: o[0] ? o[0].k : 0 };
    }
    return null;
  }
  const wertSeite = ts => ts.reduce((s, t) => s + t.k, 0);
  const paar = (eq, s) => { for (const a of eq[s]) for (const b of eq[s]) if (gleichartig(a, b)) return [a, b]; return null; };
  /** Nächster sinnvoller Schritt (für Hilfe und Musterweg). */
  function naechster(eq) {
    if (fertig(eq)) return null;
    for (const s of ['l', 'r']) { const p = paar(eq, s); if (p) return { art: 'fassen', a: p[0], b: p[1] }; }
    const kl = eq.l.concat(eq.r).find(t => t.in);
    if (kl) return { art: 'klammer', a: kl };
    const xl = eq.l.find(t => t.x), xr = eq.r.find(t => t.x);
    if (xl && xr) return { art: 'wechsel', a: xl.k * den(xr) < xr.k * den(xl) ? xl : xr };
    const z = eq[xl ? 'l' : 'r'].find(t => !t.x);
    if (z) return { art: 'wechsel', a: z };
    const q = skala(eq);
    return q ? { art: 'skala', a: q.t, op: q.op, n: q.n } : null;      // null nur bei nicht ganzzahliger Lösung
  }
  const anwenden = (eq, z) => (z.art === 'wechsel' ? wechsel(eq, z.a.id) : z.art === 'fassen' ? fassen(eq, z.a.id, z.b.id) : z.art === 'klammer' ? aufloesen(eq, z.a.id) : skalieren(eq, z.op, z.n));
  const geordnet = (eq, z) => { const ts = eq[wo(eq, z.a.id)]; return [z.a, z.b].sort((a, b) => ts.indexOf(a) - ts.indexOf(b)); };
  const summeText = (eq, z) => { const p = geordnet(eq, z); return allein(p[0]) + ' ' + mitZeichen(p[1]); };
  const opText = z => (z.art === 'wechsel' ? mitZeichen(gegen(z.a)) : z.art === 'skala' ? z.op + NB + klammer(z.n) : T('s20.weg.' + z.art));
  const ergebnis = e => (e.fall ? T('s20.fall.' + e.fall) : 'x = ' + zahl(e.x));
  /** Musterweg: [{ text, op }]; in der letzten Zeile steht das Ergebnis */
  function weg(eq) {
    const out = [];
    for (let z = naechster(eq); z; z = naechster(eq)) { out.push({ text: text(eq), op: opText(z) }); eq = anwenden(eq, z); }
    const e = fertig(eq);
    out.push({ text: text(eq), op: e.fall ? ergebnis(e) : '' });
    return out;
  }

  /** Summen (Zähler, Nenner) der x-Terme und Zahlen einer Seite */
  function summen(ts) {
    let p = 0, q = 1, c = 0;
    const plus = (k, d) => { p = p * d + k * q; q *= d; const t = ggt(p, q); p /= t; q /= t; };
    for (const t of ts) { if (t.in) for (const u of t.in) { if (u.x) plus(u.k * t.k, 1); else c += u.k * t.k; } else if (t.x) plus(t.k, den(t)); else c += t.k; }
    return { p, q, c };
  }
  /** Löst die Gleichung: { x } (auch nicht ganzzahlig) oder { fall } */
  function loese(eq) {
    const L = summen(eq.l), R = summen(eq.r), p = L.p * R.q - R.p * L.q, c = R.c - L.c;
    return p === 0 ? { fall: c === 0 ? 'alle' : 'keine' } : { x: c * L.q * R.q / p + 0 };      // + 0: aus −0 wird 0
  }

  /* ---------- Eingabe eigener Gleichungen ---------- */
  /** „2(x − 3) + x/4 = 10“ → { eq } oder { fehler: Textschlüssel } */
  function lies(eingabe) {
    const s = String(eingabe).toLowerCase().replace(/[−–—]/g, '-').replace(/[·∙×]/g, '*').replace(/:/g, '/').replace(/\s+/g, '');
    const seiten = s.split('=');
    if (seiten.length !== 2 || !seiten[0] || !seiten[1]) return { fehler: 's20.lies.gleich' };
    let id = 1;
    const terme = (str, innen) => {
      const out = [];
      let rest = str;
      while (rest) {
        const m = (innen ? null : /^([+-]?)(\d{0,3})\*?\(([^()]+)\)/.exec(rest)) || /^([+-]?)(\d{0,3})\*?x(?:\/(\d{1,2}))?/.exec(rest) || /^([+-]?)(\d{1,3})(?![\dx(*/,.])/.exec(rest);
        if (!m || (out.length && !m[1])) return null;
        const k = (m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2])), art = m[0].includes('(') ? 'in' : m[0].includes('x') ? 'x' : 'zahl';
        if (k === 0 && art !== 'zahl') return null;
        if (art === 'in') { const i = terme(m[3], true); if (!i || i.length < 2) return null; out.push({ id: id++, k, in: i }); }
        else if (art === 'x') { if (m[3] && (innen || Number(m[3]) === 0)) return null; out.push(bruch(id++, k, Number(m[3] || 1))); }
        else if (k) out.push({ id: id++, k, x: false });
        rest = rest.slice(m[0].length);
      }
      return out.length <= 4 ? out : null;
    };
    const l = terme(seiten[0]), r = terme(seiten[1]);
    if (!l || !r) return { fehler: 's20.lies.form' };
    const eq = { l, r }, e = loese(eq);
    if (!l.concat(r).some(t => t.x || t.in)) return { fehler: 's20.lies.ohnex' };
    if (fertig(eq)) return { fehler: 's20.lies.fertig' };
    if (!e.fall && !Number.isInteger(e.x)) return { fehler: 's20.lies.bruch' };
    return { eq };
  }
  const MAX_EIGENE = 10;
  const liste = s => String(s || '').split(/[;\n]/).map(z => z.trim()).filter(Boolean).slice(0, MAX_EIGENE);

  /* ---------- Entscheidungen im Modus „ueben“ ----------
     Eine Frage: { frage, optionen: [{ label, code }] } oder { frage, tasten, pruefe(eingabe) → { ok } | { code } | null }.
     code fehlt genau bei der richtigen Antwort; tip(code) liefert den Hinweis zum Fehler. */
  const mischbar = () => { const out = []; return { out, nimm: (wert, label, code) => { if (!out.some(o => o.wert === wert || o.label === label)) out.push({ wert, label, code }); } }; };
  const tipp = v => code => T('s20.tip.' + code, v);

  function frageWechsel(eq, z) {
    const t = z.a, plus = t.k > 0 ? t : gegen(t), v = { term: mitZeichen(t), op: mitZeichen(gegen(t)) };
    return { frage: T('s20.frage.wechsel', v), tip: tipp(v), optionen: [plus, gegen(plus)].map(u => ({ label: mitZeichen(u), code: u.k === t.k ? 'VORZEICHEN_SEITENWECHSEL' : null })) };
  }
  function frageFassen(eq, z, tippen) {
    const [a, b] = geordnet(eq, z), x = a.x, D = den(a) * den(b), p = a.k * den(b), q = b.k * den(a), summe = summeText(eq, z);
    const zeig = k => (k === 0 ? '0' : x ? allein(bruch(0, k, D)) : zahl(k)), basis = { frage: T('s20.frage.fassen', { summe }), tip: tipp({ summe }) };
    const falsch = [Math.abs(p) + Math.abs(q), p - q, -p - q];
    if (tippen && D === 1) return Object.assign(basis, { tasten: ['−', 'x'], pruefe: s => {
      const m = /^(−?)(\d*)(x?)$/.exec(s);
      if (!m || (!m[2] && !m[3])) return null;
      const w = (m[1] ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2])), mitX = !!m[3];
      if (p + q === 0) return w === 0 ? { ok: true } : { code: falsch.includes(w) ? 'VORZEICHEN_ZUSAMMENFASSEN' : 'RECHENFEHLER' };
      if (w === p + q) return mitX === x ? { ok: true } : { code: x ? 'VARIABLE_VERGESSEN' : 'RECHENFEHLER' };
      return { code: falsch.includes(w) ? 'VORZEICHEN_ZUSAMMENFASSEN' : 'RECHENFEHLER' };
    } });
    const m = mischbar();
    m.nimm(p + q, zeig(p + q), null);
    if (D > 1) { const w = bruch(0, a.k + b.k, den(a) + den(b)); if (w.k && w.k * D !== (p + q) * den(w)) m.nimm('b', allein(w), 'RECHENFEHLER'); }
    for (const w of falsch) if (m.out.length < 3) m.nimm(w, zeig(w), 'VORZEICHEN_ZUSAMMENFASSEN');
    if (x && p + q !== 0 && D === 1) m.nimm('ohne x', zahl(p + q), 'VARIABLE_VERGESSEN');
    return Object.assign(basis, { optionen: m.out, mischen: true });
  }
  function frageKlammer(eq, z) {
    const t = z.a, [a, b] = t.in, m = mischbar(), v = { faktor: klammer(t.k), a: allein(a), b: allein(b), term: allein(t) };
    const zeig = (p, q) => seite([Object.assign({}, a, { k: p }), Object.assign({}, b, { k: q })].concat(t.in.slice(2).map(u => Object.assign({}, u, { k: u.k * t.k }))));
    m.nimm('ok', zeig(a.k * t.k, b.k * t.k), null);
    m.nimm('nur a', zeig(a.k * t.k, b.k), 'KLAMMER_NUR_ERSTER');
    m.nimm('vz', zeig(a.k * t.k, -b.k * t.k), 'KLAMMER_VORZEICHEN');
    if (Math.abs(t.k) > 1) m.nimm('nur b', zeig(a.k, b.k * t.k), 'KLAMMER_NUR_ERSTER');
    return { frage: T('s20.frage.klammer', v), tip: tipp(v), optionen: m.out, mischen: true };
  }
  /** Welche Rechnung macht x (oder die Klammer) frei? pruefe liefert zusätzlich op und n für den Schritt. */
  function frageRechnung(eq, tippen) {
    const q = skala(eq), t = q.t, k = t.k, istBruch = den(t) > 1, ziel = t.in ? '(' + seite(t.in) + ')' : 'x', op = q.op + NB + klammer(q.n);
    const v = { term: allein(t), ziel, op, n: klammer(q.n), betrag: Math.abs(k),
      grund: istBruch ? T('s20.grund.bruch', { term: allein(t), oben: allein({ k, x: true }), d: t.d }) : T('s20.grund.mal', { term: allein(t), n: zahl(k), ziel }) };
    const pruefe = s => {
      const m = /^([+−·:])(−?)(\d+)$/.exec(s);
      if (!m) return null;
      const o = m[1], n = (m[2] ? -1 : 1) * Number(m[3]);
      if (istBruch ? o === '·' && Math.abs(n) === t.d : (o === ':' && n === k) || (k === -1 && o === '·' && n === -1)) return { ok: true, op: o, n };
      if (o === '+' || o === '−') return { code: 'STRICH_STATT_PUNKT' };
      if (o !== q.op) return { code: istBruch ? 'TEILEN_STATT_MAL' : 'MAL_STATT_TEILEN' };
      return { code: !istBruch && n === -k ? 'VORZEICHEN_TEILEN' : 'RECHENFEHLER' };
    };
    const basis = { frage: T(istBruch ? 's20.frage.nenner' : 's20.frage.faktor', v), tip: c => T('s20.tip.' + (c === 'RECHENFEHLER' ? 'ZAHL' : c), v), pruefe, rechnung: true };
    if (tippen) return Object.assign(basis, { tasten: ['+', '−', '·', ':'] });
    const m = mischbar(), dazu = s => { const r = pruefe(s); m.nimm(s, s[0] + NB + klammer(Number(s.slice(1).replace('−', '-'))), r.code || null); };
    [q.op + zahl(q.n), k < 0 && !istBruch ? ':' + -k : null, k < 0 ? '+' + (istBruch ? t.d : -k) : '−' + q.n, (istBruch ? ':' : '·') + zahl(q.n)].filter(Boolean)
      .forEach(s => { if (!(k === -1 && s === '·−1')) dazu(s); });
    return Object.assign(basis, { optionen: m.out.map(o => Object.assign(o, { eingabe: o.wert })), mischen: true });
  }
  function frageWert(eq, z) {
    const c = skala(eq).c, w = z.op === ':' ? c / z.n : c * z.n, rechnung = zahl(c) + ' ' + z.op + ' ' + klammer(z.n);
    return { frage: T('s20.frage.fassen', { summe: rechnung }), tip: tipp({ summe: rechnung, n: klammer(z.n), betrag: Math.abs(z.n), term: rechnung }), tasten: ['−'], wert: w, pruefe: s => {
      if (!/^−?\d+$/.test(s)) return null;
      const e = Number(s.replace('−', '-'));
      return e === w ? { ok: true } : { code: e === -w ? 'VORZEICHEN_ERGEBNIS' : 'RECHENFEHLER' };
    } };
  }
  function frageFall(eq) {
    const e = fertig(eq).fall, v = { gleichung: text(eq) };
    return { frage: T('s20.frage.fall', v), fall: true, tip: () => T('s20.tip.SONDERFALL.' + e, v),
      optionen: ['keine', 'alle'].map(f => ({ label: T('s20.fall.' + f), code: f === e ? null : 'SONDERFALL' })).concat({ label: 'x = 0', code: 'SONDERFALL' }) };
  }
  /** Fragen zu einem Schritt; tippen: Ergebnisse eingeben statt auswählen */
  const frageZu = (eq, z, tippen) => ({ wechsel: frageWechsel, fassen: frageFassen, klammer: frageKlammer, skala: () => frageRechnung(eq, tippen) })[z.art](eq, z, tippen);

  /* ---------- Aufgaben ---------- */
  const X = (k, d) => (d > 1 ? { k, x: true, d } : { k, x: true }), Z = k => ({ k, x: false }), K = (k, ...i) => ({ k, in: i });
  function gleichung(level, lp, rng) {
    const leicht = lp === 'F', fuchs = lp === 'Fuchs', max = leicht ? 5 : 9, vz = () => (rng.chance(0.5) ? -1 : 1), svz = () => (leicht ? 1 : vz());
    let a = rng.int(2, max), b = rng.int(1, leicht ? 10 : 20), x = rng.int(1, leicht ? 6 : 10), l, r;
    if (level === 1) { l = [X(a), Z(b)]; r = [Z(a * x + b)]; }
    else if (level === 2) {
      a *= svz(); b *= vz(); x *= vz();
      if (a > 0 && b > 0 && x > 0) return null;
      l = [X(a), Z(b)]; r = [Z(a * x + b)];
      if (rng.chance(0.25)) [l, r] = [r, l];
    } else if (level === 3) {
      const c = rng.int(1, max) * (fuchs ? vz() : 1); b *= vz(); x *= svz();
      if (a === c || (leicht && a < c)) return null;
      l = [X(a), Z(b)]; r = [X(c), Z((a - c) * x + b)];
    } else if (level === 4) {                       // Klammern
      a = rng.int(2, leicht ? 5 : 6) * (fuchs ? vz() : 1); b = rng.int(1, leicht ? 6 : 9) * svz(); x *= svz();
      const w = a * (x + b), e = rng.int(1, 9) * vz();
      l = [K(a, X(1), Z(b))];
      if (fuchs) { const c = rng.int(1, 6) * vz(); if (c === a) return null; r = [X(c), Z(w - c * x)]; } else if (!leicht && rng.chance(0.5)) { l.push(Z(e)); r = [Z(w + e)]; } else r = [Z(w)];
    } else if (level === 5) {                       // Brüche
      const d = rng.int(2, leicht ? 5 : 8), p = fuchs ? rng.int(2, 5) * vz() : 1; b = rng.int(1, 12) * svz();
      if (ggt(p, d) > 1) return null;
      x = d * rng.int(1, leicht ? 5 : 6) * svz();
      l = [X(p, d), Z(b)]; r = [Z(p * x / d + b)];
    } else {                                        // besondere Fälle: keine Lösung, jede Zahl, x = 0
      const art = rng.int(0, 2), c = rng.int(1, 6); b = rng.int(1, 10) * svz();
      if (art === 2) { if (a === c) return null; l = [X(a), Z(b)]; r = [X(c), Z(b)]; }
      else if (leicht || rng.chance(0.4)) { l = [X(a), Z(b), X(c)]; r = [X(a + c), Z(art ? b : b + c * vz())]; }
      else { b = rng.int(1, 5) * vz(); l = [K(a, X(1), Z(b))]; r = [X(a), Z(art ? a * b : rng.chance(0.5) ? b : a * b + c)]; }
    }
    const alle = l.concat(r);
    if (alle.some(t => t.k === 0 || Math.abs(t.k) > (leicht ? 60 : 100))) return null;
    alle.forEach((t, i) => { t.id = i + 1; });
    return { l, r };
  }
  const werte = (ts, x) => ts.map((t, i) => {
    const f = Math.abs(t.k), s = t.in ? (f === 1 ? '' : f + ' · ') + '(' + werte(t.in, x) + ')' : t.x ? (f === 1 ? '' : f + ' · ') + klammer(x) + (den(t) > 1 ? ' : ' + t.d : '') : String(f);
    return (t.k < 0 ? (i ? '− ' : '−') : i ? '+ ' : '') + s;
  }).join(' ') || '0';
  function aufgabe(id, eq, ab) {
    const e = loese(eq), start = text(eq);
    return { key: start, prompt: T('s20.p.' + id), data: Object.assign({ eq, start, probe: e.fall ? '' : werte(eq.l, e.x) + ' = ' + werte(eq.r, e.x) }, e), answerType: 'component', solution: e,
      hints: [hint(1, 's20.h1'), hint(2, 's20.h2', { ergebnis: ergebnis(e) })], meta: { ab, competence: 'umformen' } };
  }
  function eigene() {
    const P = LA.profiles, app = P && P.root && P.settings.app;      // ohne Profile (Node-Tests) gibt es keine Einstellungen
    return liste(app && app.gleichungen).map(z => lies(z).eq).filter(Boolean);
  }
  function generate(id, level, lp, rng) {
    const own = eigene(), ab = id === 'ueben' || level > 2 ? 'II' : 'I';
    if (own.length) {                               // vorgegebene Gleichungen der Reihe nach
      const r = LA.shell && LA.shell.round, t = aufgabe(id, own[(r ? r.done : 0) % own.length], ab);
      t.data.eigen = true;
      return t;
    }
    for (;;) { const eq = gleichung(level, lp, rng); if (eq) return aufgabe(id, eq, ab); }
  }
  const check = (task, ans) => {
    const d = task.data;
    if (ans && (d.fall ? ans.fall === d.fall : ans.x === d.x)) return { ok: true };
    return ans && ans.code ? { ok: false, errorCode: ans.code, tip: ans.tip } : { ok: false };
  };
  const lob = task => (task.data.fall ? T('s20.ok.' + task.data.fall) : T('s20.ok', { x: zahl(task.data.x), probe: task.data.probe }));

  /* ---------- Weitere Aspekte: Waage, Probe, Fehler finden, Aufstellen ---------- */
  const nummeriert = (l, r) => { l.concat(r).forEach((t, i) => { t.id = i + 1; }); return { l, r }; };
  const huelle = (id, eq, data, h2, comp, ab) => ({ key: id + text(eq) + (data.schluessel || ''), prompt: T('s20.p.' + id), data: Object.assign({ eq, start: text(eq) }, data), answerType: 'component',
    solution: { fertig: true }, hints: [hint(1, 's20.h1.' + id), hint(2, 's20.h2.' + id, h2)], meta: { ab, competence: comp } });
  const wertBei = (ts, x) => ts.reduce((s, t) => s + (t.in ? t.k * wertBei(t.in, x) : t.x ? t.k * x / den(t) : t.k), 0);
  const zahlEingabe = (w, codes) => s => {
    if (!/^−?\d+$/.test(s)) return null;
    const e = Number(s.replace('−', '-')), c = codes.find(([v]) => v === e);
    return e === w ? { ok: true } : { code: c ? c[1] : 'RECHENFEHLER' };
  };

  /** Waage: Pakete (x) und Kugeln (1), Level 1 oder 3; Antwort ist der Inhalt eines Pakets. */
  function genWaage(level, lp, rng) {
    for (;;) {
      const a = rng.int(2, 4), c = level === 3 ? rng.int(1, a - 1) : 0, b = rng.int(1, lp === 'F' ? 4 : 6), x = rng.int(2, lp === 'F' ? 4 : 6), d = (a - c) * x + b;
      if (d > (lp === 'F' ? 14 : 18)) continue;
      const l = [X(a), Z(b)], r = (c ? [X(c)] : []).concat(Z(d)), eq = level === 3 && rng.chance(0.5) ? nummeriert(r, l) : nummeriert(l, r), m = a - c;
      const falsch = [[m * x, 'TEILEN_VERGESSEN'], [d / m, 'KUGELN_VERGESSEN'], [d, 'KUGELN_VERGESSEN'], [(d - b) / a, 'PAKETE_VERGESSEN'], [d / a, 'KUGELN_VERGESSEN']].filter(([w]) => w !== x && Number.isInteger(w));
      const t = huelle('waage', eq, { x, falsch }, { x, rest: allein(X(m)) + ' = ' + m * x }, 'verstehen', 'I');
      return Object.assign(t, { answerType: 'number', solution: x, maxLen: 2 });
    }
  }

  /** Probe: Zahl einsetzen, beide Seiten vergleichen. Falsche Zahlen kommen aus typischen Fehlern. */
  function genProbe(level, lp, rng) {
    for (;;) {
      const eq = gleichung(level, lp, rng); if (!eq) continue;
      const x = loese(eq).x, p = rng.chance(0.45) ? x : rng.pick([x + 1, x - 1, -x, x + 2]);
      if (p === 0 || Math.abs(p) > 12) continue;
      const L = wertBei(eq.l, p), R = wertBei(eq.r, p);
      return huelle('probe', eq, { x, p, L, R, schluessel: '|' + p }, { rechnung: werte(eq.l, p) + ' = ' + zahl(L), rechts: zahl(R), urteil: T('s20.probe.' + (L === R ? 'ja' : 'nein'), { p: zahl(p) }) }, 'verstehen', 'I');
    }
  }
  function fragenProbe(d) {
    const p = zahl(d.p), out = [];
    for (const [s, w] of [['l', d.L], ['r', d.R]]) {
      const ts = d.eq[s]; if (!ts.some(t => t.x || t.in)) continue;
      const [t, z] = ts, codes = [], term = seite(ts), rechnung = werte(ts, d.p);
      if (t.x && t.k > 1 && d.p > 0 && d.p < 10) codes.push([Number('' + t.k + d.p) + (z ? z.k : 0), 'EINSETZEN_ZIFFER']);
      if (t.x && z && !z.x) codes.push([t.k * (d.p + z.k), 'STRICH_VOR_PUNKT']);
      if (t.in) codes.push([wertBei([X(t.in[0].k * t.k), t.in[1]].concat(ts.slice(1)), d.p), 'KLAMMER_NUR_ERSTER']);
      codes.push([-w, 'VORZEICHEN_ERGEBNIS']);
      const v = { summe: rechnung, rechnung, term, p, faktor: klammer(t.k), a: t.in ? allein(t.in[0]) : '', b: t.in ? allein(t.in[1]) : '' };
      out.push({ frage: T('s20.probe.wert', v), tasten: ['−'], pruefe: zahlEingabe(w, codes.filter(([c]) => c !== w)), tip: c => T(c === 'RECHENFEHLER' ? 's20.tip.EINSETZEN' : 's20.tip.' + c, v), danach: term + ' = ' + rechnung + ' = ' + zahl(w) });
    }
    const gleich = d.L === d.R, v = { p, l: zahl(d.L), r: zahl(d.R) };
    out.push({ frage: T('s20.probe.frage', v), tip: () => T('s20.tip.PROBE_GEDEUTET.' + (gleich ? 'ja' : 'nein'), v), danach: T('s20.probe.' + (gleich ? 'ja' : 'nein'), v),
      optionen: [['ja', gleich], ['nein', !gleich]].map(([k, gut]) => ({ label: T('s20.probe.' + k, v), code: gut ? null : 'PROBE_GEDEUTET' })) });
    return out;
  }

  /** Typische falsche Ausführungen eines Schritts: [{ eq, code }], keine davon ist äquivalent zu eq. */
  function fehlschritte(eq, z) {
    const s = wo(eq, z.a.id), o = andere(s), out = [], neu = (ts, code) => { if (ts.l.concat(ts.r).every(t => t.k !== 0)) out.push({ eq: ts, code }); };
    if (z.art === 'wechsel') neu({ [s]: eq[s].filter(t => t !== z.a), [o]: eq[o].concat(z.a) }, 'VORZEICHEN_SEITENWECHSEL');
    else if (z.art === 'fassen' && den(z.a) === 1 && den(z.b) === 1) {
      const [a, b] = geordnet(eq, z);
      for (const k of [a.k - b.k, Math.abs(a.k) + Math.abs(b.k), -a.k - b.k]) if (k !== a.k + b.k) neu({ [s]: eq[s].map(t => (t === a ? { id: a.id, k, x: a.x } : t)).filter(t => t !== b), [o]: eq[o] }, 'VORZEICHEN_ZUSAMMENFASSEN');
    } else if (z.art === 'klammer') {
      const t = z.a, [a, b] = t.in, n = neueId(eq), mit = (p, q) => ({ [s]: [].concat(...eq[s].map(u => (u === t ? [Object.assign({}, a, { id: t.id, k: p }), Object.assign({}, b, { id: n, k: q })] : [u]))), [o]: eq[o] });
      neu(mit(a.k * t.k, b.k), 'KLAMMER_NUR_ERSTER'); neu(mit(a.k * t.k, -b.k * t.k), 'KLAMMER_VORZEICHEN');
    } else if (z.art === 'skala' && !z.a.in) {
      const { c } = skala(eq), k = z.a.k, x = w => ({ [s]: [{ id: z.a.id, k: z.op === '·' ? k : 1, x: true }], [o]: [{ id: eq[o].length ? eq[o][0].id : neueId(eq), k: w, x: false }] });
      if (z.op === ':') { neu(x(c - k), 'STRICH_STATT_PUNKT'); if (k < -1) neu(x(-c / k), 'VORZEICHEN_TEILEN'); if (Math.abs(c * k) < 200) neu(x(c * k), 'MAL_STATT_TEILEN'); }
      else { neu(x(c - z.n), 'STRICH_STATT_PUNKT'); if (c % z.n === 0) neu(x(c / z.n), 'TEILEN_STATT_MAL'); }
    }
    const e = loese(eq);
    return out.filter((f, i) => { const g = loese(f.eq); return !('x' in g && g.x === e.x) && out.findIndex(u => text(u.eq) === text(f.eq)) === i; });
  }
  /** Rechenweg als Liste { eq, z }; z ist der Schritt zur nächsten Zeile. null, wenn er nicht bei einer ganzen Zahl endet. */
  function strecke(eq) {
    const out = [];
    for (let z = naechster(eq); z; z = naechster(eq)) { out.push({ eq, z }); eq = anwenden(eq, z); if (!eq || out.length > 9) return null; }
    const e = fertig(eq);
    return e && 'x' in e ? out.concat({ eq, z: null }) : null;
  }
  function genFehler(level, lp, rng) {
    for (;;) {
      const eq = gleichung(level, lp, rng); if (!eq) continue;
      const gut = strecke(eq); if (!gut) continue;
      const zeilen = w => w.map(({ eq: e, z }) => ({ text: text(e), op: z ? opText(z) : '' })), loesung = zeilen(gut), v = { x: zahl(loese(eq).x) };
      if (level > 1 && rng.chance(0.2)) return huelle('fehler', eq, { zeilen: loesung, falsch: 0, loesung, ende: v.x, schluessel: '|0' }, v, 'fehlerfinden', 'II');
      const i = rng.int(0, gut.length - 2), { eq: vor, z } = gut[i], fs = fehlschritte(vor, z); if (!fs.length) continue;
      const f = rng.pick(fs), rest = fertig(f.eq) ? [{ eq: f.eq, z: null }] : strecke(f.eq); if (!rest) continue;
      const alle = zeilen(gut.slice(0, i + 1).concat(rest)), ende = fertig(rest[rest.length - 1].eq).x;
      if (Math.abs(ende) > 100) continue;
      const optionen = [{ label: text(gut[i + 1].eq), code: null }].concat(fs.filter(u => u !== f).slice(0, 2).map(u => ({ label: text(u.eq), code: u.code })));
      if (optionen.length < 3) optionen.push({ label: text(f.eq), code: f.code });
      return huelle('fehler', eq, { zeilen: alle, falsch: i + 1, art: f.code, optionen: rng.shuffle(optionen), loesung, vor, z, ende: zahl(ende), schluessel: '|' + (i + 1) + f.code }, v, 'fehlerfinden', 'II');
    }
  }
  function fragenFehler(d) {
    const out = [{ frage: T('s20.fehler.welche'), zeilenwahl: true,
      pruefe: i => (i === d.falsch ? { ok: true } : { code: i === 0 ? 'FEHLER_UEBERSEHEN' : d.falsch && i > d.falsch ? 'FOLGEFEHLER' : 'ZEILE_STIMMT' }),
      tip: c => T('s20.tip.' + c, { ende: d.ende }) }];
    if (d.falsch) out.push({ frage: T('s20.fehler.richtig', { nr: d.falsch + 1, zeile: d.zeilen[d.falsch - 1].text, op: d.zeilen[d.falsch - 1].op }), optionen: d.optionen, tip: frageZu(d.vor, d.z, true).tip, danach: null });
    return out;
  }

  /** Aufstellen: Geschichten je Stufe. mk(a, b, c, x, …) liefert Gleichung und typische falsche Ansätze. */
  const linear = (a, b, x, minus) => { const e = minus ? -b : b, c = a * x + e; return { l: [X(a), Z(e)], r: [Z(c)], c, falsch: [[[X(b), Z(minus ? -a : a)], 'GROESSEN_VERTAUSCHT'], [[X(a), Z(-e)], 'ZEICHEN_FALSCH'], [[K(a, X(1), Z(e))], 'KLAMMER_FALSCH']].map(([l, code]) => ({ l, r: [Z(c)], code })) }; };
  const mitKlammer = (a, b, x) => { const c = a * (x + b); return { l: [K(a, X(1), Z(b))], r: [Z(c)], c, falsch: [[[X(a), Z(b)], 'KLAMMER_FALSCH'], [[K(b, X(1), Z(a))], 'GROESSEN_VERTAUSCHT'], [[K(a, X(1), Z(-b))], 'ZEICHEN_FALSCH']].map(([l, code]) => ({ l, r: [Z(c)], code })) }; };
  const beide = (a, b, c, d) => ({ l: [X(a), Z(b)], r: [X(c), Z(d)], c, falsch: [{ l: [X(b), Z(a)], r: [X(d), Z(c)], code: 'GROESSEN_VERTAUSCHT' }, { l: [X(a), Z(d)], r: [X(c), Z(b)], code: 'GROESSEN_VERTAUSCHT' }, { l: [X(a), Z(b), X(c)], r: [Z(d)], code: 'ZEICHEN_FALSCH' }] });
  const GESCHICHTEN = {
    1: [['taxi', [2, 4], [3, 8], [3, 15]], ['sparen', [3, 9], [10, 30], [3, 10]], ['zahl', [2, 9], [2, 20], [2, 10]], ['hefte', [2, 6], [1, 5], [1, 4]]],
    2: [['zahlminus', [2, 9], [2, 20], [3, 10]], ['gutschein', [2, 5], [3, 10], [7, 12]], ['band', [3, 8], [2, 9], [4, 12]]],
    3: [['sparenbeide', [4, 9], [1, 6], [3, 10]], ['tarif', [3, 8], [1, 5], [3, 12]], ['zahlbeide', [3, 9], [1, 6], [2, 10]]],
    4: [['zahlklammer', [2, 6], [2, 9], [2, 10]], ['kino', [2, 6], [2, 5], [6, 12]], ['rechteck', [2, 2], [2, 9], [3, 12]]]
  };
  function genAufstellen(level, lp, rng) {
    for (;;) {
      const [id, A, B, W] = rng.pick(GESCHICHTEN[level]), a = rng.int(...A), b = rng.int(...B), x = rng.int(W[0], lp === 'F' ? Math.min(W[1], 8) : W[1]);
      let g, v = { a, b };
      if (level === 3) { const m = rng.int(1, a - 1), e = b + (a - m) * x; if (a === b || m === e || e > 90) continue; g = beide(a, b, m, e); Object.assign(v, { m, e }); }
      else if (id === 'rechteck') { const c = 2 * (2 * x + b); g = { l: [K(2, X(2), Z(b))], r: [Z(c)], c, falsch: [{ l: [X(2), Z(b)], r: [Z(c)], code: 'UMFANG_HALB' }, { l: [K(2, X(1), Z(b))], r: [Z(c)], code: 'UMFANG_HALB' }, { l: [K(2, X(2), Z(-b))], r: [Z(c)], code: 'ZEICHEN_FALSCH' }] }; v.c = c; }
      else { if (a === b) continue; g = level === 4 ? mitKlammer(a, b, x) : linear(a, b, x, level === 2); v.c = g.c; if (g.c <= 0 || g.c > 120) continue; }
      const eq = nummeriert(g.l, g.r), falsch = g.falsch.filter(f => !(loese(f).x === x)).map(f => ({ label: text(f), code: f.code }));
      if (falsch.length < 2) continue;
      const optionen = rng.shuffle([{ label: text(eq), code: null }].concat(falsch)), satzId = 's20.g.' + id;
      return huelle('aufstellen', eq, { x, text: T(satzId, v), gesucht: T(satzId + '.x', v), antwort: T(satzId + '.a', { x }), optionen, schluessel: id }, { gleichung: text(eq), x }, 'aufstellen', 'II');
    }
  }
  const fragenAufstellen = d => [
    { frage: T('s20.auf.welche'), optionen: d.optionen, tip: c => T('s20.tip.' + c), danach: d.start },
    { frage: T('s20.auf.loese', { gleichung: d.start }), tasten: ['−'], pruefe: zahlEingabe(d.x, [[-d.x, 'VORZEICHEN_ERGEBNIS']]), tip: () => T('s20.tip.LOESUNG_PRUEFEN', { gleichung: d.start }), danach: 'x = ' + zahl(d.x) }];

  /* ---------- Oberfläche ---------- */
  let cur = null;
  const knopf = (label, fn, cls) => h('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), onclick: fn }, satz(label));
  const TASTE = { '-': '−', '*': '·', '/': ':', X: 'x' };
  const PAUSE = 1500;                               // so lange steht die Rechnung auf beiden Seiten; Antippen kürzt ab

  /** Kleine Tastatur für Rechnungen und Ergebnisse; nimmt auch Tasten der echten Tastatur an. fertig(ergebnis, eingabe) */
  function tastatur(f, fertigMit, warne) {
    let s = '';
    const zeig = h('div', { class: 'gu-anzeige', tabindex: '0', role: 'textbox', 'aria-readonly': 'true', 'aria-label': T(f.rechnung ? 's20.eingabe.rechnung' : 's20.eingabe.wert') });
    const male = () => { zeig.textContent = s ? (f.rechnung ? s.replace(/^(.)(−?)(\d*)$/, (_, o, m, n) => o + NB + (m ? '(−' + n + (n ? ')' : '') : n)) : s) : NB; };
    const druck = c => {
      if (c === '⌫') s = s.slice(0, -1);
      else if (/\d/.test(c)) { if (s.replace(/\D/g, '').length < 4 && !s.includes('x') && (!f.rechnung || s)) s += c; }
      else if (c === 'x') { if (!s.includes('x')) s += c; }
      else if (f.rechnung) s = s && /^[·:]$/.test(s) && c === '−' ? s + c : c;      // zweites Minus: Vorzeichen der Zahl
      else s = s.startsWith('−') ? s.slice(1) : '−' + s;
      male();
    };
    const los = () => { const r = f.pruefe(s); if (r) fertigMit(r, s); else warne(T(f.rechnung ? 's20.eingabe.fehlt.rechnung' : 's20.eingabe.fehlt.wert')); };
    const taste = (c, cls, label) => h('button', { type: 'button', class: 'btn gu-taste' + (cls || ''), 'data-taste': c, 'aria-label': label || null, text: c, onclick: () => druck(c) });
    const ok = h('button', { type: 'button', class: 'btn btn-primary gu-ok', onclick: los, text: T('s20.eingabe.ok') });
    const box = h('div', { class: 'gu-tastatur' }, h('div', { class: 'gu-zeile-ein' }, zeig, taste('⌫', '', T('s20.eingabe.loeschen')), ok),
      h('div', { class: 'gu-tasten' + (f.rechnung ? ' is-rechnung' : '') }, f.tasten.map(c => taste(c, ' is-extra', T('s20.taste.' + ({ '+': 'plus', '−': 'minus', '·': 'mal', ':': 'geteilt', x: 'x' })[c]))), '1234567890'.split('').map(c => taste(c))));
    box.addEventListener('keydown', e => {
      const c = TASTE[e.key] || e.key;
      if (e.key === 'Enter' && e.target === zeig) { e.preventDefault(); los(); }
      else if (e.key === 'Backspace') { e.preventDefault(); druck('⌫'); }
      else if (/^\d$/.test(c) || f.tasten.includes(c)) { e.preventDefault(); druck(c); }
    });
    male();
    return box;
  }

  class Tafel {
    constructor(stage, task, selbst, tippen) {
      Object.assign(this, { task, selbst, tippen, eq: task.data.eq, zeilen: [], frueher: [], sel: null, tipp: [], frage: null, info: '', warnung: false, neu: null, submit: null, zu: false, zwischen: null });
      this.weg = h('ol', { class: 'gu-weg', 'aria-label': T('s20.weg'), tabindex: '0' });
      this.gl = h('div', { class: 'gu-eq', role: 'group' });
      this.meldung = h('p', { class: 'gu-info', role: 'status' });
      this.unten = h('div', { class: 'gu-feld-inhalt' });
      this.feld = h('div', { class: 'gu-feld' }, this.meldung, this.unten);
      this.el = h('div', { class: 'gu', onclick: () => { if (this.zwischen) this.zwischen.weiter(); } }, this.weg, this.gl, this.feld);
      stage.append(this.el);
      this.zeichne();
    }
    get offen() { return !this.zu && !!this.submit && !this.zwischen; }
    /** Hinweis zur Eingabe, ohne die angefangene Eingabe zu löschen */
    warne(s) { this.melde(s, true); this.meldung.textContent = s; this.meldung.classList.add('is-warnung'); }
    melde(s, warnung) { this.info = s; this.warnung = !!warnung; }

    zeichne() {
      const f = this.offen && this.selbst && !this.frage && fertig(this.eq);
      if (f && f.fall) this.frage = frageFall(this.eq);
      this.weg.replaceChildren(...this.zeilen.map(z => this.zeile(z)));
      this.weg.hidden = !this.zeilen.length;
      this.weg.scrollTop = this.weg.scrollHeight;
      this.gl.setAttribute('aria-label', T('s20.gleichung', { gleichung: text(this.eq) }));
      this.gl.replaceChildren(this.seite('l'), h('span', { class: 'gu-gleich', text: '=' }), this.seite('r'));
      this.meldung.replaceChildren(...satz(this.info));
      this.meldung.classList.toggle('is-warnung', this.warnung);
      this.unten.replaceChildren(...this.bedienung());
      if (this.undo) this.undo.disabled = !this.offen || !this.frueher.length;
    }
    zeile(z, ziel) { return h('li', { class: ziel ? 'is-ziel' : '' }, h('span', {}, satz(z.text)), h('span', { class: 'gu-op' }, satz(z.op))); }
    seite(s) {
      const ts = this.eq[s], w = this.zwischen;
      const inhalt = ts.length ? ts.map((t, i) => this.term(t, i)) : w && w.z.art === 'wechsel' ? [] : [h('span', { class: 'gu-null', text: '0' })];
      if (w) inhalt.push(h('span', { class: 'gu-dazu' + (w.z.art === 'wechsel' && s === wo(this.eq, w.z.a.id) ? ' is-weg' : '') }, satz(ts.length || w.z.art === 'skala' ? opText(w.z) : allein(gegen(w.z.a)))));
      return h('div', { class: 'gu-seite', 'data-seite': s }, inhalt);
    }
    term(t, i) {
      const w = this.zwischen, an = this.sel === t.id;
      const cls = ['gu-term', an ? 'is-sel' : '', this.tipp.includes(t.id) ? 'is-tipp' : '', this.neu === t.id ? 'is-neu' : '', w && w.z.art === 'wechsel' && w.z.a.id === t.id ? 'is-weg' : ''].filter(Boolean).join(' ');
      const teil = (label, extra) => {
        const b = h('button', { type: 'button', class: cls + (extra || ''), 'data-id': t.id, 'aria-pressed': String(an), onclick: () => { if (!this.gezogen) this.waehle(t.id); } }, satz(label));
        b.disabled = !this.offen;
        return b;
      };
      if (!t.in) { const b = teil(imTerm(t, i)); this.ziehbar(b, t, b); return b; }
      // Klammer: Faktor und Klammer sind einzeln greifbar, der Faktor lässt sich auf die Klammer ziehen
      const kl = '(' + seite(t.in) + ')', ganz = imTerm(t, i), vorn = ganz.slice(0, ganz.length - kl.length).trim();
      const box = h('span', { class: 'gu-gruppe' }), B = teil(kl, ' gu-klammer');
      if (vorn) { const f = teil(vorn, ' gu-faktor'); f.setAttribute('aria-label', T('s20.faktor', { n: vorn, term: kl })); this.ziehbar(f, t, f); box.append(f); }
      this.ziehbar(B, t, box);
      box.append(B);
      return box;
    }

    /* Was gerade unter der Gleichung steht: Frage (ueben), Auswahl zum angetippten Term oder ein kurzer Hinweis. */
    bedienung() {
      if (!this.offen) return [];
      const f = this.frage, p = s => h('p', { class: 'gu-frage' }, satz(s));
      if (f) {
        const zurueck = f.fall ? null : knopf(T('s20.akt.abbrechen'), () => this.abbrechen(), 'gu-ab');
        if (f.tasten) return [p(f.frage), tastatur(f, (r, s) => this.antwort(r, s), t => this.warne(t)), zurueck];
        return [p(f.frage), h('div', { class: 'gu-knoepfe' }, f.optionen.map(o => knopf(o.label, () => this.antwort(o.eingabe ? f.pruefe(o.eingabe) : o, o.label), 'gu-option'))), zurueck].filter(Boolean);
      }
      if (this.sel != null) {
        const t = finde(this.eq, this.sel), q = skala(this.eq), meins = q && q.t === t, k = [];
        if (t.in) k.push(knopf(T('s20.akt.klammer'), () => this.schritt({ art: 'klammer', a: t })));
        if (this.selbst) {                            // ohne Wink: der Knopf ist immer da und nennt die Rechnung nicht
          if ((t.x || t.in) && (t.k !== 1 || den(t) > 1)) k.push(knopf(T(t.in ? 's20.akt.faktorweg' : 's20.akt.xallein'), () => this.freistellen(t, meins)));
        } else if (meins) k.unshift(knopf(T(q.op === ':' ? 's20.akt.teilen' : 's20.akt.mal', { n: klammer(q.n) }), () => this.schritt({ art: 'skala', a: t, op: q.op, n: q.n }), 'btn-primary'));
        for (const u of this.eq[wo(this.eq, t.id)]) if (gleichartig(t, u)) k.push(knopf(T('s20.akt.fassen', { term: mitZeichen(u) }), () => this.schritt({ art: 'fassen', a: t, b: u })));
        k.push(knopf(T('s20.akt.wechsel'), () => this.schritt({ art: 'wechsel', a: t })));
        return [p(T('s20.wahl', { term: allein(t) })), h('div', { class: 'gu-knoepfe' }, k)];
      }
      if (this.selbst) return [p(T('s20.idle.selbst'))];
      const q = skala(this.eq), kl = this.eq.l.concat(this.eq.r).some(t => t.in);
      return [p(kl ? T('s20.idle.klammer') : q ? T('s20.idle.skala', { term: allein(q.t) }) : T(paar(this.eq, 'l') || paar(this.eq, 'r') ? 's20.idle.gleich' : 's20.idle'))];
    }
    fokus(wahl) { const e = this.el.querySelector(wahl); if (e) e.focus({ preventScroll: true }); }
    waehle(id) {
      if (!this.offen || this.frage) return;
      this.sel = this.sel === id ? null : id;
      this.melde('');
      this.zeichne();
      this.fokus('[data-id="' + id + '"]');
    }
    abbrechen() { const id = this.frage.z.a.id; this.frage = null; this.sel = null; this.melde(''); this.zeichne(); this.fokus('[data-id="' + id + '"]'); }
    freistellen(t, bereit) {
      if (bereit) return this.schritt({ art: 'skala', a: t });
      this.sel = null;
      this.melde(T(t.in && this.eq[wo(this.eq, t.id)].length === 1 ? 's20.info.nichtglatt' : 's20.info.nichtallein', { term: allein(t), n: klammer(t.k) }), true);
      this.zeichne();
      this.fokus('[data-id="' + t.id + '"]');
    }

    /** Ein Schritt ist gewählt: gleich ausführen (entdecken) oder erst entscheiden lassen (ueben). */
    schritt(z) {
      if (!this.offen) return;
      this.melde('');
      if (!this.selbst) return this.ausfuehren(z);
      this.stelle(frageZu(this.eq, z, this.tippen), z);
    }
    stelle(f, z) {
      this.sel = z.a.id;
      this.frage = Object.assign(f, { z, fehler: 0 });
      if (f.mischen) f.optionen = LA.rng.mulberry32(this.zeilen.length * 31 + Math.abs(z.a.k) * 7 + this.task.key.length).shuffle(f.optionen);
      this.zeichne();
      this.fokus(f.tasten ? '.gu-anzeige' : '.gu-option');
    }
    antwort(r, eingabe) {
      if (!this.offen) return;
      const f = this.frage, z = f.z;
      if (r.code) {
        if (r.code === 'RECHENFEHLER' && f.tasten && !f.fehler++) {      // ein Rechen- oder Tippfehler ist frei
          this.melde(T('s20.info.nachrechnen'), true);
          this.zeichne();
          return this.fokus('.gu-anzeige');
        }
        this.frage = null; this.sel = null; this.melde('');
        this.zeichne();
        this.fokus(f.fall ? '.gu-option' : '[data-id="' + z.a.id + '"]');
        return this.submit({ code: r.code, tip: f.tip(r.code), kurz: f.frage + ' ' + eingabe });
      }
      this.frage = null; this.sel = null; this.melde('');
      if (f.fall) { this.zeichne(); return this.submit(fertig(this.eq)); }
      if (f.rechnung) {
        Object.assign(z, { op: r.op, n: r.n });
        if (this.tippen && skala(this.eq).c !== 0) return this.stelle(frageWert(this.eq, z), z);
      }
      this.ausfuehren(z);
    }
    /** Seitenwechsel, Teilen, Malnehmen: erst die Rechnung auf beiden Seiten zeigen, dann das Ergebnis. */
    ausfuehren(z) {
      if (!anwenden(this.eq, z)) return;
      this.sel = null; this.tipp = [];
      if (z.art !== 'wechsel' && z.art !== 'skala') return this.fertigstellen(z);
      const weiter = () => { if (!this.zwischen) return; clearTimeout(this.zwischen.uhr); this.zwischen = null; if (!this.zu) this.fertigstellen(z); };
      this.zwischen = { z, weiter };                  // die Uhr startet erst nach dem laufenden Klick, sonst kürzt er selbst ab
      this.melde(T('s20.info.beide', { op: opText(z) }));
      this.zeichne();
      this.zwischen.weiter = () => {};
      setTimeout(() => { if (this.zwischen) this.zwischen.weiter = weiter; }, 60);
      this.zwischen.uhr = setTimeout(weiter, PAUSE);
    }
    fertigstellen(z) {
      const alt = this.eq, neu = anwenden(alt, z);
      this.frueher.push(alt);
      this.zeilen.push({ text: text(alt), op: opText(z) });
      this.eq = neu;
      const da = [z.a, z.b].map(t => t && neu.l.concat(neu.r).find(u => u.id === t.id)).find(Boolean);
      this.neu = da ? da.id : null;
      this.melde(z.art === 'fassen' ? T('s20.info.fassen', { summe: summeText(alt, z), wert: da ? allein(da) : '0' }) : z.art === 'klammer' ? T('s20.info.klammer') : T('s20.info.beide', { op: opText(z) }));
      const f = fertig(neu);
      this.zeichne();
      this.neu = null;
      if (f && !(f.fall && this.selbst)) return this.submit(f);
      this.fokus(this.frage ? '.gu-option' : da ? '[data-id="' + da.id + '"]' : '.gu-term');
    }
    zurueck() {
      if (!this.offen || !this.frueher.length) return;
      this.eq = this.frueher.pop(); this.zeilen.pop();
      Object.assign(this, { sel: null, frage: null, tipp: [] });
      this.melde('');
      this.zeichne();
      this.fokus('.gu-term');
    }

    /* ---------- Ziehen (Finger, Stift, Maus) ---------- */
    /** b nimmt die Geste an, bild bewegt sich mit (bei der Klammer die ganze Gruppe). */
    ziehbar(b, t, bild) {
      let start = null, ziel = null, zug = false;
      const loese = () => { this.gl.querySelectorAll('.is-ziel').forEach(e => e.classList.remove('is-ziel')); };
      const suche = (x, y) => {
        const s = wo(this.eq, t.id), m = this.gl.querySelector('.gu-gleich').getBoundingClientRect(), f = this.gl.getBoundingClientRect();
        if (y < f.top - 60 || y > f.bottom + 60) return null;
        if (s === 'l' ? x > m.left : x < m.right) return { el: this.gl.querySelector('[data-seite="' + andere(s) + '"]'), z: { art: 'wechsel', a: t } };
        const e = Array.from(this.gl.querySelectorAll('[data-seite="' + s + '"] .gu-term')).find(u => { const r = u.getBoundingClientRect(); return u !== b && !(bild !== b && bild.contains(u)) && x > r.left - 8 && x < r.right + 8 && y > r.top - 40 && y < r.bottom + 40; });
        if (!e) return null;
        const u = finde(this.eq, Number(e.dataset.id));
        if (u === t) return { el: e, z: { art: 'klammer', a: t } };
        return gleichartig(u, t) ? { el: e, z: { art: 'fassen', a: t, b: u } } : { ungleich: u };
      };
      const ende = () => { start = null; zug = false; ziel = null; loese(); bild.classList.remove('is-zug'); bild.style.transform = ''; };
      b.addEventListener('pointerdown', e => {
        if (!this.offen || this.frage || start || !e.isPrimary || e.button > 0) return;
        this.gezogen = false;
        start = { x: e.clientX, y: e.clientY, id: e.pointerId };
        b.setPointerCapture(e.pointerId);
      });
      b.addEventListener('pointermove', e => {
        if (!start || e.pointerId !== start.id) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!zug && Math.hypot(dx, dy) < 8) return;
        zug = true; this.gezogen = true;
        bild.classList.add('is-zug');
        bild.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        loese();
        ziel = suche(e.clientX, e.clientY);
        if (ziel && ziel.el) ziel.el.classList.add('is-ziel');
      });
      b.addEventListener('pointerup', e => {
        if (!start || e.pointerId !== start.id) return;
        const z = zug ? ziel : null;
        ende();
        setTimeout(() => { this.gezogen = false; }, 0);      // der Klick direkt nach dem Loslassen zählt nicht als Antippen
        if (!z || !this.offen) return;
        this.sel = null;
        if (z.z) return this.schritt(z.z);
        this.melde(t.in || z.ungleich.in ? T('s20.info.erstklammer') : T('s20.info.ungleich', { a: allein(t), b: allein(z.ungleich) }), true);
        this.zeichne();
      });
      b.addEventListener('pointercancel', () => { ende(); this.gezogen = false; });
    }

    /* ---------- Hilfe und Abschluss ---------- */
    halt() { if (this.zwischen) { clearTimeout(this.zwischen.uhr); const w = this.zwischen.z; this.zwischen = null; return w; } return null; }
    tippZeigen() {
      const w = this.halt();
      if (w) this.fertigstellen(w);
      const z = naechster(this.eq);
      if (!z || this.zu) return;
      Object.assign(this, { frage: null, sel: null, tipp: [z.a.id].concat(z.b ? z.b.id : []) });
      this.melde(T('s20.naechst.' + (z.art === 'skala' && z.op === '·' ? 'mal' : z.art), { term: allein(z.a), n: klammer(z.n || 1), summe: z.b ? summeText(this.eq, z) : '' }));
      this.zeichne();
    }
    loesung() {
      this.halt();
      this.zu = true;
      const w = weg(this.task.data.eq);
      this.weg.replaceChildren(...w.map((z, i) => this.zeile(z, i === w.length - 1)));
      this.weg.hidden = false; this.weg.classList.add('is-voll');
      this.gl.hidden = true; this.feld.hidden = true;
      if (this.undo) this.undo.hidden = true;
    }
    sperren() {
      if (this.zu) return;
      this.halt();
      Object.assign(this, { zu: true, frage: null, sel: null, tipp: [] });
      this.zeichne();
      if (this.undo) this.undo.hidden = true;
    }
    /** Eingabe freigeben: submit bekommt Fehler { code, tip, kurz } und das Ergebnis { x } oder { fall } */
    start(entry, submit) {
      this.submit = submit;
      this.undo = knopf(T('s20.akt.zurueck'), () => this.zurueck(), 'gu-undo');
      entry.append(this.undo);
      this.zeichne();
    }
  }

  /* ---------- Fragenfolge: Material oben, darunter eine Frage nach der anderen (probe, fehler, aufstellen) ---------- */
  class Folge {
    constructor(stage, task, fragen, material, loesung) {
      Object.assign(this, { task, fragen, i: 0, zu: false, submit: null, fehler: 0, loesungszeilen: loesung });
      this.material = h('div', { class: 'gu-material' });
      this.log = h('div', { class: 'gu-log' });
      this.meldung = h('p', { class: 'gu-info', role: 'status' });
      this.unten = h('div', { class: 'gu-feld-inhalt' });
      this.el = h('div', { class: 'gu gu-folge' }, this.material, this.log, h('div', { class: 'gu-feld' }, this.meldung, this.unten));
      this.mal = () => this.material.replaceChildren(...material(this));
      stage.append(this.el);
      this.zeichne();
    }
    get offen() { return !this.zu && !!this.submit; }
    get frage() { return this.fragen[this.i]; }
    melde(s, warnung) { this.meldung.replaceChildren(...satz(s)); this.meldung.classList.toggle('is-warnung', !!warnung); }
    zeichne() {
      this.mal();
      const f = this.frage;
      if (!this.offen || !f) return this.unten.replaceChildren();
      const p = h('p', { class: 'gu-frage' }, satz(f.frage));
      if (f.tasten) this.unten.replaceChildren(p, tastatur(f, (r, s) => this.antwort(r, s), t => this.melde(t, true)));
      else this.unten.replaceChildren(p, h('div', { class: 'gu-knoepfe' }, f.zeilenwahl ? knopf(T('s20.fehler.keiner'), () => this.antwort(f.pruefe(0), T('s20.fehler.keiner')), 'gu-option')
        : f.optionen.map(o => knopf(o.label, () => this.antwort(o, o.label), 'gu-option'))));
    }
    antwort(r, eingabe) {
      if (!this.offen) return;
      const f = this.frage;
      if (r.code) {
        if (r.code === 'RECHENFEHLER' && !this.fehler++) { this.zeichne(); this.melde(T('s20.info.nachrechnen'), true); return this.fokus(); }
        this.melde(''); this.zeichne(); this.fokus();
        return this.submit({ code: r.code, tip: f.tip(r.code), kurz: f.frage + ' ' + eingabe });
      }
      if (f.danach) this.log.append(h('div', { class: 'gu-schritt' }, satz(f.danach)));
      this.i++; this.fehler = 0; this.melde('');
      this.zeichne();
      if (this.i >= this.fragen.length) return this.submit({ fertig: true, kurz: String(eingabe) });
      this.fokus();
    }
    fokus() { const e = this.unten.querySelector('.gu-anzeige,.gu-option'); if (e) e.focus({ preventScroll: true }); }
    start(entry, submit) { this.submit = submit; this.zeichne(); }
    loesung() { this.zu = true; this.i = this.fragen.length; this.melde(''); this.zeichne(); this.log.replaceChildren(...this.loesungszeilen(this.task.data)); }
    sperren() { if (this.zu) return; this.zu = true; this.zeichne(); }
  }
  const schrittZeile = s => h('div', { class: 'gu-schritt' }, satz(s));
  const grosseGleichung = d => h('div', { class: 'gu-eq gu-eq-fest', role: 'img', 'aria-label': T('s20.gleichung', { gleichung: d.start }) }, h('span', {}, satz(d.start)));
  const FOLGEN = {
    probe: { gen: genProbe, fragen: fragenProbe, material: d => () => [grosseGleichung(d), h('p', { class: 'gu-zahl', text: 'x = ' + zahl(d.p) })],
      loesung: d => [].concat(...['l', 'r'].map(s => (d.eq[s].some(t => t.x || t.in) ? [seite(d.eq[s]) + ' = ' + werte(d.eq[s], d.p) + ' = ' + zahl(s === 'l' ? d.L : d.R)] : [])), T('s20.probe.' + (d.L === d.R ? 'ja' : 'nein'), { p: zahl(d.p) })).map(schrittZeile),
      lob: d => T('s20.ok.probe.' + (d.L === d.R ? 'ja' : 'nein'), { p: zahl(d.p), l: zahl(d.L), r: zahl(d.R) }) },
    fehler: { gen: genFehler, fragen: fragenFehler, beispiel: (...a) => { for (;;) { const t = genFehler(...a); if (t.data.falsch) return t; } },      // das Beispiel zeigt immer einen Fehler
      // die erste Zeile ist die Aufgabe; jede weitere lässt sich antippen, solange nach dem Fehler gesucht wird
      material: d => f => [h('ol', { class: 'gu-weg is-voll gu-rechnung' }, d.zeilen.map((z, i) => {
        const wahl = i > 0 && f.offen && f.frage && f.frage.zeilenwahl, gefunden = d.falsch === i && i > 0 && (f.i > 0 || f.zu);
        const zelle = wahl ? h('button', { type: 'button', class: 'btn gu-zeilenknopf', 'data-zeile': i, onclick: () => f.antwort(f.frage.pruefe(i), T('s20.fehler.zeile', { nr: i + 1 })) }, satz(z.text)) : h('span', {}, satz(z.text));
        return h('li', { class: gefunden ? 'is-fehler' : '' }, zelle, h('span', { class: 'gu-op' }, satz(z.op)));
      }))],
      loesung: d => [h('p', { class: 'gu-frage', text: T('s20.fehler.loesung' + (d.falsch ? '' : '.keiner')) })].concat(d.falsch ? h('ol', { class: 'gu-weg is-voll' }, d.loesung.map(z => h('li', {}, h('span', {}, satz(z.text)), h('span', { class: 'gu-op' }, satz(z.op))))) : []),
      lob: d => T(d.falsch ? 's20.ok.fehler' : 's20.ok.fehler.keiner', { nr: d.falsch + 1, x: zahl(loese(d.eq).x) }) },
    aufstellen: { gen: genAufstellen, fragen: fragenAufstellen, material: d => () => [h('p', { class: 'gu-geschichte', text: d.text }), h('p', { class: 'gu-gesucht', text: d.gesucht })],
      loesung: d => [d.start].concat(weg(d.eq).slice(1).map(z => z.text)).map(schrittZeile), lob: d => T('s20.ok.aufstellen', { antwort: d.antwort }) }
  };
  const folge = (id, F) => ({
    generate: F.gen,
    example: F.beispiel || F.gen,
    check: (task, ans) => (ans && ans.fertig ? { ok: true } : ans && ans.code ? { ok: false, errorCode: ans.code, tip: ans.tip } : { ok: false }),
    brief: ans => ans.kurz || '',
    label: task => task.data.start,
    praise: task => F.lob(task.data),
    render(stage, task) { cur = new Folge(stage, task, F.fragen(task.data), F.material(task.data), F.loesung); },
    input(entry, task, submit) { const f = cur; f.start(entry, submit); return { lock: () => f.sperren() }; },
    applyHint(hi) { if (cur && hi.stage === 2) cur.loesung(); },
    resultText: sum => (sum.stars === 3 ? T('res.' + id + '.3') : null)
  });

  /* ---------- Waage: Antippen nimmt auf beiden Seiten dasselbe weg, die Waage bleibt im Gleichgewicht ---------- */
  class Waage {
    constructor(stage, task) {
      this.task = task;
      const zaehl = ts => ({ x: ts.filter(t => t.x).reduce((s, t) => s + t.k, 0), n: ts.filter(t => !t.x).reduce((s, t) => s + t.k, 0) });
      this.anfang = { l: zaehl(task.data.eq.l), r: zaehl(task.data.eq.r) };
      this.gl = h('p', { class: 'gu-zahl' });
      this.meldung = h('p', { class: 'gu-info', role: 'status' });
      this.schalen = h('div', { class: 'gu-schalen' });
      this.neu = knopf(T('s20.waage.neu'), () => this.vonVorn(), 'gu-neu');
      stage.append(h('div', { class: 'gu gu-waage' }, this.schalen, this.gl, this.meldung, this.neu));
      this.vonVorn();
    }
    vonVorn() { this.st = { l: Object.assign({}, this.anfang.l), r: Object.assign({}, this.anfang.r) }; this.melde(T('s20.waage.start')); this.zeichne(); }
    melde(s, warnung) { this.meldung.textContent = s; this.meldung.classList.toggle('is-warnung', !!warnung); }
    nimm(art) {
      const { l, r } = this.st;
      if (!l[art] || !r[art]) return this.melde(T('s20.waage.' + (art === 'x' ? 'keinpaket' : 'keinekugel')), true);
      l[art]--; r[art]--;
      this.melde(T('s20.waage.' + (art === 'x' ? 'paket' : 'kugel')));
      this.zeichne();
      const b = this.schalen.querySelector('[data-art="' + art + '"]'); if (b) b.focus({ preventScroll: true });
    }
    zeichne() {
      const { l, r } = this.st, ts = o => seite([o.x ? X(o.x) : null, o.n ? Z(o.n) : null].filter(Boolean));
      this.gl.textContent = ts(l) + ' = ' + ts(r);
      this.neu.disabled = this.st.l.x === this.anfang.l.x && this.st.l.n === this.anfang.l.n;
      const schale = (o, name) => h('div', { class: 'gu-schale' }, h('div', { class: 'gu-last' },
        Array.from({ length: o.x }, () => h('button', { type: 'button', class: 'gu-paket', 'data-art': 'x', 'aria-label': T('s20.waage.paket.label'), onclick: () => this.nimm('x') }, 'x')),
        o.n ? h('button', { type: 'button', class: 'gu-kugeln', 'data-art': 'n', 'aria-label': T('s20.waage.kugeln.label', { n: o.n }), onclick: () => this.nimm('n') }, Array.from({ length: o.n }, () => h('span', { class: 'gu-kugel' }))) : null), h('div', { class: 'gu-teller', 'aria-label': name }));
      this.schalen.replaceChildren(schale(l, T('s20.waage.links')), h('div', { class: 'gu-stuetze', 'aria-hidden': 'true' }), schale(r, T('s20.waage.rechts')));
    }
    /** alles wegnehmen, was auf beiden Seiten liegt */
    vereinfache() { const { l, r } = this.st; for (const a of ['x', 'n']) { const m = Math.min(l[a], r[a]); l[a] -= m; r[a] -= m; } this.melde(T('s20.waage.fertig')); this.zeichne(); }
  }
  const waage = {
    generate: genWaage,
    check(task, ans) {
      const w = Number(ans), f = task.data.falsch.find(([v]) => v === w), code = f ? f[1] : 'RECHENFEHLER';
      return w === task.data.x ? { ok: true } : { ok: false, errorCode: code, tip: T('s20.tip.' + (f ? code : 'WAAGE')) };
    },
    label: task => task.data.start,
    praise: task => T('s20.ok.waage', { x: task.data.x }),
    render(stage, task) { cur = new Waage(stage, task); },
    applyHint(hi) { if (cur && hi.stage === 2) cur.vereinfache(); },
    resultText: sum => (sum.stars === 3 ? T('res.waage.3') : null)
  };

  const modus = id => ({
    generate: (level, lp, rng) => generate(id, level, lp, rng),
    check,
    brief: ans => (ans.code ? ans.kurz : ergebnis(ans)),
    label: task => task.data.start,
    praise: lob,
    render(stage, task) { cur = new Tafel(stage, task, id === 'ueben', task.data.eigen || !(task.level <= 1)); },
    input(entry, task, submit) { const tafel = cur; tafel.start(entry, submit); return { lock: () => tafel.sperren() }; },
    applyHint(hi) { if (cur) { if (hi.stage === 2) cur.loesung(); else cur.tippZeigen(); } },
    resultText: sum => (sum.stars === 3 ? T('res.' + id + '.3') : null)
  });

  /* ---------- Eigene Gleichungen: eingeben, ausprobieren, verteilen ---------- */
  function adresse(zeilen, modeId) {
    const q = new URLSearchParams({ modus: modeId, stufe: '2', profil: 'S', lock: '1',
      vorgabe: LA.preset.encode({ v: 1, app: LA.data.manifest.id, runde: Math.max(3, zeilen.length), app_settings: { gleichungen: zeilen.join(';') } }) });
    return LA.link.base() + '?' + q;
  }
  let entwurf = '3x + 5 = 14\n2(x - 3) = 10\nx/4 + 2 = 5';      // bleibt beim Wechsel zwischen Eingabe und Gleichung stehen
  function frei(box) {
    const start = () => {
      const feld = h('textarea', { class: 'gu-text', rows: '4', spellcheck: 'false', autocapitalize: 'off', 'aria-label': T('s20.eigen.label') });
      const pruef = h('ul', { class: 'gu-pruef', role: 'status' }), teilen = h('div', { class: 'gu-teilen', hidden: true });
      feld.value = entwurf;
      let gut = [], schlecht = 0;
      const knoepfe = [['entdecken', 's20.eigen.entdecken'], ['ueben', 's20.eigen.ueben']].map(([id, k]) => knopf(T(k), () => spiele(gut, id === 'ueben', 0), id === 'ueben' ? 'btn-primary' : ''));
      const link = knopf(T('s20.eigen.link'), () => { teilen.hidden = !teilen.hidden; zeigLink(); }, 'gu-link');
      const wahl = h('select', { 'aria-label': T('s20.eigen.uebung'), onchange: () => zeigLink() }, LA.data.manifest.modes.filter(m => ['entdecken', 'ueben'].includes(m.id)).map(m => h('option', { value: m.id, text: m.title })));
      wahl.value = 'ueben';
      const url = h('input', { type: 'text', readonly: true, class: 'gu-url', 'aria-label': T('s20.eigen.url'), onfocus: e => e.target.select() }), qr = h('div', { class: 'gu-qr' });
      teilen.append(h('div', {}, h('label', { class: 'gu-wahl' }, T('s20.eigen.uebung') + ' ', wahl), url, h('p', { text: T(LA.link.online() ? 's20.eigen.hinweis' : 's20.eigen.offline') })), qr);
      const zeigLink = () => { if (teilen.hidden || !gut.length) return; url.value = adresse(gut.map(z => z.roh), wahl.value); qr.innerHTML = LA.qr.svg(url.value, { label: T('s20.eigen.qr') }); };
      const lesen = () => {
        entwurf = feld.value;
        const alle = String(entwurf).split(/[;\n]/).map(z => z.trim()).filter(Boolean), zeilen = alle.slice(0, MAX_EIGENE).map(roh => Object.assign({ roh }, lies(roh)));
        gut = zeilen.filter(z => z.eq); schlecht = zeilen.length - gut.length;
        pruef.replaceChildren(...zeilen.map(z => h('li', { class: z.eq ? 'is-ok' : 'is-falsch' }, z.eq ? satz(text(z.eq)) : z.roh + ' – ' + T(z.fehler))));
        if (alle.length > MAX_EIGENE) pruef.append(h('li', { class: 'is-falsch', text: T('s20.eigen.zuviel', { n: MAX_EIGENE }) }));
        link.hidden = !LA.link.base().endsWith(LA.data.manifest.file);      // in Aufträgen von Classroom hat die App eine Einmal-Adresse
        for (const b of knoepfe.concat(link)) b.disabled = !gut.length || schlecht > 0;
        if (link.disabled) teilen.hidden = true;
        zeigLink();
      };
      feld.addEventListener('input', lesen);
      box.replaceChildren(h('div', { class: 'gu-eigen' }, h('p', { text: T('s20.eigen.p') }), feld, pruef, h('div', { class: 'gu-knoepfe' }, knoepfe, link), teilen));
      lesen();
    };
    const spiele = (gut, selbst, i) => {
      const task = aufgabe(selbst ? 'ueben' : 'entdecken', gut[i].eq, 'II'), stage = h('div', { class: 'gu-buehne' }), unten = h('div', { class: 'gu-knoepfe' }), antwort = h('p', { class: 'gu-lob', role: 'status', hidden: true });
      box.replaceChildren(h('div', { class: 'gu-eigen is-spiel' }, stage, antwort, unten));
      const tafel = new Tafel(stage, task, selbst, true);
      const zurueck = knopf(T('s20.eigen.zurueck'), () => { tafel.halt(); start(); }, 'gu-liste');
      tafel.start(unten, ans => {
        const r = check(task, ans);
        if (!r.ok) { tafel.melde(r.tip, true); return tafel.zeichne(); }
        tafel.sperren();
        antwort.hidden = false; antwort.textContent = lob(task);
        if (i + 1 < gut.length) { const w = knopf(T('s20.eigen.weiter'), () => spiele(gut, selbst, i + 1), 'btn-primary gu-weiter'); unten.append(w); w.focus({ preventScroll: true }); }
      });
      unten.prepend(zurueck);
    };
    start();
  }

  /* ---------- Erklärungen ---------- */
  const mount = stage => { const w = h('div', { class: 'gu-erk' }); stage.append(w); return { show: s => w.replaceChildren(...(s.lines || []).map(z => h('div', { class: 'gu-zeile' }, satz(z)))) }; };
  const explanations = {
    seitenwechsel: { mount, steps: () => [
      { id: 'start', text: T('erk.sw.1'), lines: ['3x + 5 = 14'] },
      { id: 'beide', text: T('erk.sw.2'), lines: ['3x + 5 = 14', '3x + 5 − 5 = 14 − 5'],
        ask: { q: T('erk.sw.q'), options: [{ label: '3x', ok: true }, { label: '3x + 10' }, { label: '3x − 5' }], yes: T('erk.sw.y'), no: T('erk.sw.n') } },
      { id: 'weg', text: T('erk.sw.3'), lines: ['3x + 5 = 14', '3x = 14 − 5'] },
      { id: 'merke', text: T('erk.sw.4'), lines: ['3x = 14 − 5', '3x = 9'] }] },
    teilen: { mount, steps: () => [
      { id: 'start', text: T('erk.te.1'), lines: ['3x = 12', '3 · x = 12'] },
      { id: 'faktor', text: T('erk.te.2'), lines: ['3x = 12', 'x = 12 : 3', 'x = 4'] },
      { id: 'negativ', text: T('erk.te.3'), lines: ['−3x = 12', 'x = 12 : (−3)', 'x = −4'] },
      { id: 'bruch', text: T('erk.te.5'), lines: ['x/4 = 3', 'x = 3 · 4', 'x = 12'] },
      { id: 'merke', text: T('erk.te.4'), lines: ['3x = 12   | : 3', 'x/4 = 3   | · 4'] }] },
    klammer: { mount, steps: () => [
      { id: 'start', text: T('erk.kl.1'), lines: ['3(x + 2)', '(x + 2) + (x + 2) + (x + 2)'] },
      { id: 'beide', text: T('erk.kl.2'), lines: ['3(x + 2)', '3 · x + 3 · 2', '3x + 6'] },
      { id: 'minus', text: T('erk.kl.3'), lines: ['−2(x − 5)', '−2 · x − 2 · (−5)', '−2x + 10'] },
      { id: 'merke', text: T('erk.kl.4'), lines: ['3(x + 2) = 3x + 6'] }] },
    sonderfall: { mount, steps: () => [
      { id: 'start', text: T('erk.so.1'), lines: ['3x + 5 = 3x + 8', '5 = 8'] },
      { id: 'keine', text: T('erk.so.2'), lines: ['5 = 8', T('s20.fall.keine')] },
      { id: 'alle', text: T('erk.so.3'), lines: ['2(x + 3) = 2x + 6', '6 = 6', T('s20.fall.alle')] },
      { id: 'null', text: T('erk.so.4'), lines: ['4x + 5 = 2x + 5', '2x = 0', 'x = 0'] }] },
    loesung: { mount, steps: () => [
      { id: 'start', text: T('erk.lo.1'), lines: ['3x + 5 = 17'] },
      { id: 'einsetzen', text: T('erk.lo.2'), lines: ['x = 4', '3x + 5 = 3 · 4 + 5', '3 · 4 + 5 = 17'] },
      { id: 'vergleich', text: T('erk.lo.3'), lines: ['17 = 17', 'x = 4 ist eine Lösung'] },
      { id: 'nicht', text: T('erk.lo.4'), lines: ['x = 2', '3 · 2 + 5 = 11', '11 ist nicht 17'] }] },
    aufstellen: { mount, steps: () => [
      { id: 'start', text: T('erk.au.1'), lines: ['x = Kilometer'] },
      { id: 'teile', text: T('erk.au.2'), lines: ['2 € je Kilometer: 2x', '5 € Grundpreis: + 5'] },
      { id: 'gleich', text: T('erk.au.3'), lines: ['2x + 5 = 21'] },
      { id: 'klammer', text: T('erk.au.4'), lines: ['(x + 5) · 3', '3(x + 5) = 21'] }] }
  };

  LA.app = { modes: { waage, probe: folge('probe', FOLGEN.probe), entdecken: modus('entdecken'), ueben: modus('ueben'), fehler: folge('fehler', FOLGEN.fehler), aufstellen: folge('aufstellen', FOLGEN.aufstellen), eigene: { free: frei } }, explanations,
    kern: { text, wechsel, fassen, aufloesen, skala, skalieren, fertig, naechster, anwenden, weg, loese, lies, liste, adresse, gleichartig, frageZu, frageWert, frageFall, fehlschritte, strecke, fragenProbe, fragenFehler, fragenAufstellen, wertBei } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
