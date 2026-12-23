/* S19 Gleichungen umformen – Klasse 7/8. Terme einer linearen Gleichung direkt anfassen: über das Gleichheitszeichen
   ziehen, gleichartige Terme aufeinander ziehen, Faktoren auf die Klammer ziehen, beide Seiten teilen oder malnehmen.
   Alles geht auch durch Antippen und mit der Tastatur.
   Modi: entdecken (die App rechnet jeden Schritt aus) · ueben (das Kind wählt die Rechnung und gibt das Ergebnis ein) ·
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
    return { art: 'skala', a: q.t, op: q.op, n: q.n };
  }
  const anwenden = (eq, z) => (z.art === 'wechsel' ? wechsel(eq, z.a.id) : z.art === 'fassen' ? fassen(eq, z.a.id, z.b.id) : z.art === 'klammer' ? aufloesen(eq, z.a.id) : skalieren(eq, z.op, z.n));
  const geordnet = (eq, z) => { const ts = eq[wo(eq, z.a.id)]; return [z.a, z.b].sort((a, b) => ts.indexOf(a) - ts.indexOf(b)); };
  const summeText = (eq, z) => { const p = geordnet(eq, z); return allein(p[0]) + ' ' + mitZeichen(p[1]); };
  const opText = z => (z.art === 'wechsel' ? mitZeichen(gegen(z.a)) : z.art === 'skala' ? z.op + NB + klammer(z.n) : T('s19.weg.' + z.art));
  const ergebnis = e => (e.fall ? T('s19.fall.' + e.fall) : 'x = ' + zahl(e.x));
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
    if (seiten.length !== 2 || !seiten[0] || !seiten[1]) return { fehler: 's19.lies.gleich' };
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
    if (!l || !r) return { fehler: 's19.lies.form' };
    const eq = { l, r }, e = loese(eq);
    if (!l.concat(r).some(t => t.x || t.in)) return { fehler: 's19.lies.ohnex' };
    if (fertig(eq)) return { fehler: 's19.lies.fertig' };
    if (!e.fall && !Number.isInteger(e.x)) return { fehler: 's19.lies.bruch' };
    return { eq };
  }
  const MAX_EIGENE = 10;
  const liste = s => String(s || '').split(/[;\n]/).map(z => z.trim()).filter(Boolean).slice(0, MAX_EIGENE);

  /* ---------- Entscheidungen im Modus „ueben“ ----------
     Eine Frage: { frage, optionen: [{ label, code }] } oder { frage, tasten, pruefe(eingabe) → { ok } | { code } | null }.
     code fehlt genau bei der richtigen Antwort; tip(code) liefert den Hinweis zum Fehler. */
  const mischbar = () => { const out = []; return { out, nimm: (wert, label, code) => { if (!out.some(o => o.wert === wert || o.label === label)) out.push({ wert, label, code }); } }; };
  const tipp = v => code => T('s19.tip.' + code, v);

  function frageWechsel(eq, z) {
    const t = z.a, plus = t.k > 0 ? t : gegen(t), v = { term: mitZeichen(t), op: mitZeichen(gegen(t)) };
    return { frage: T('s19.frage.wechsel', v), tip: tipp(v), optionen: [plus, gegen(plus)].map(u => ({ label: mitZeichen(u), code: u.k === t.k ? 'VORZEICHEN_SEITENWECHSEL' : null })) };
  }
  function frageFassen(eq, z, tippen) {
    const [a, b] = geordnet(eq, z), x = a.x, D = den(a) * den(b), p = a.k * den(b), q = b.k * den(a), summe = summeText(eq, z);
    const zeig = k => (k === 0 ? '0' : x ? allein(bruch(0, k, D)) : zahl(k)), basis = { frage: T('s19.frage.fassen', { summe }), tip: tipp({ summe }) };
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
    return { frage: T('s19.frage.klammer', v), tip: tipp(v), optionen: m.out, mischen: true };
  }
  /** Welche Rechnung macht x (oder die Klammer) frei? pruefe liefert zusätzlich op und n für den Schritt. */
  function frageRechnung(eq, tippen) {
    const q = skala(eq), t = q.t, k = t.k, istBruch = den(t) > 1, ziel = t.in ? '(' + seite(t.in) + ')' : 'x', op = q.op + NB + klammer(q.n);
    const v = { term: allein(t), ziel, op, n: klammer(q.n), betrag: Math.abs(k),
      grund: istBruch ? T('s19.grund.bruch', { term: allein(t), oben: allein({ k, x: true }), d: t.d }) : T('s19.grund.mal', { term: allein(t), n: zahl(k), ziel }) };
    const pruefe = s => {
      const m = /^([+−·:])(−?)(\d+)$/.exec(s);
      if (!m) return null;
      const o = m[1], n = (m[2] ? -1 : 1) * Number(m[3]);
      if (istBruch ? o === '·' && Math.abs(n) === t.d : (o === ':' && n === k) || (k === -1 && o === '·' && n === -1)) return { ok: true, op: o, n };
      if (o === '+' || o === '−') return { code: 'STRICH_STATT_PUNKT' };
      if (o !== q.op) return { code: istBruch ? 'TEILEN_STATT_MAL' : 'MAL_STATT_TEILEN' };
      return { code: !istBruch && n === -k ? 'VORZEICHEN_TEILEN' : 'RECHENFEHLER' };
    };
    const basis = { frage: T(istBruch ? 's19.frage.nenner' : 's19.frage.faktor', v), tip: c => T('s19.tip.' + (c === 'RECHENFEHLER' ? 'ZAHL' : c), v), pruefe, rechnung: true };
    if (tippen) return Object.assign(basis, { tasten: ['+', '−', '·', ':'] });
    const m = mischbar(), dazu = s => { const r = pruefe(s); m.nimm(s, s[0] + NB + klammer(Number(s.slice(1).replace('−', '-'))), r.code || null); };
    [q.op + zahl(q.n), k < 0 && !istBruch ? ':' + -k : null, k < 0 ? '+' + (istBruch ? t.d : -k) : '−' + q.n, (istBruch ? ':' : '·') + zahl(q.n)].filter(Boolean)
      .forEach(s => { if (!(k === -1 && s === '·−1')) dazu(s); });
    return Object.assign(basis, { optionen: m.out.map(o => Object.assign(o, { eingabe: o.wert })), mischen: true });
  }
  function frageWert(eq, z) {
    const c = skala(eq).c, w = z.op === ':' ? c / z.n : c * z.n, rechnung = zahl(c) + ' ' + z.op + ' ' + klammer(z.n);
    return { frage: T('s19.frage.fassen', { summe: rechnung }), tip: tipp({ summe: rechnung, n: klammer(z.n), betrag: Math.abs(z.n), term: rechnung }), tasten: ['−'], wert: w, pruefe: s => {
      if (!/^−?\d+$/.test(s)) return null;
      const e = Number(s.replace('−', '-'));
      return e === w ? { ok: true } : { code: e === -w ? 'VORZEICHEN_ERGEBNIS' : 'RECHENFEHLER' };
    } };
  }
  function frageFall(eq) {
    const e = fertig(eq).fall, v = { gleichung: text(eq) };
    return { frage: T('s19.frage.fall', v), fall: true, tip: () => T('s19.tip.SONDERFALL.' + e, v),
      optionen: ['keine', 'alle'].map(f => ({ label: T('s19.fall.' + f), code: f === e ? null : 'SONDERFALL' })).concat({ label: 'x = 0', code: 'SONDERFALL' }) };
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
    return { key: start, prompt: T('s19.p.' + id), data: Object.assign({ eq, start, probe: e.fall ? '' : werte(eq.l, e.x) + ' = ' + werte(eq.r, e.x) }, e), answerType: 'component', solution: e,
      hints: [hint(1, 's19.h1'), hint(2, 's19.h2', { ergebnis: ergebnis(e) })], meta: { ab, competence: 'umformen' } };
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
  const lob = task => (task.data.fall ? T('s19.ok.' + task.data.fall) : T('s19.ok', { x: zahl(task.data.x), probe: task.data.probe }));

  /* ---------- Oberfläche ---------- */
  let cur = null;
  const knopf = (label, fn, cls) => h('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), onclick: fn }, satz(label));
  const TASTE = { '-': '−', '*': '·', '/': ':', X: 'x' };
  const PAUSE = 1500;                               // so lange steht die Rechnung auf beiden Seiten; Antippen kürzt ab

  class Tafel {
    constructor(stage, task, selbst, tippen) {
      Object.assign(this, { task, selbst, tippen, eq: task.data.eq, zeilen: [], frueher: [], sel: null, tipp: [], frage: null, info: '', warnung: false, neu: null, submit: null, zu: false, zwischen: null });
      this.weg = h('ol', { class: 'gu-weg', 'aria-label': T('s19.weg'), tabindex: '0' });
      this.gl = h('div', { class: 'gu-eq', role: 'group' });
      this.meldung = h('p', { class: 'gu-info', role: 'status' });
      this.unten = h('div', { class: 'gu-feld-inhalt' });
      this.feld = h('div', { class: 'gu-feld' }, this.meldung, this.unten);
      this.el = h('div', { class: 'gu', onclick: () => { if (this.zwischen) this.zwischen.weiter(); } }, this.weg, this.gl, this.feld);
      stage.append(this.el);
      this.zeichne();
    }
    get offen() { return !this.zu && !!this.submit && !this.zwischen; }
    melde(s, warnung) { this.info = s; this.warnung = !!warnung; }

    zeichne() {
      const f = this.offen && this.selbst && !this.frage && fertig(this.eq);
      if (f && f.fall) this.frage = frageFall(this.eq);
      this.weg.replaceChildren(...this.zeilen.map(z => this.zeile(z)));
      this.weg.hidden = !this.zeilen.length;
      this.weg.scrollTop = this.weg.scrollHeight;
      this.gl.setAttribute('aria-label', T('s19.gleichung', { gleichung: text(this.eq) }));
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
      if (vorn) { const f = teil(vorn, ' gu-faktor'); f.setAttribute('aria-label', T('s19.faktor', { n: vorn, term: kl })); this.ziehbar(f, t, f); box.append(f); }
      this.ziehbar(B, t, box);
      box.append(B);
      return box;
    }

    /* Was gerade unter der Gleichung steht: Frage (ueben), Auswahl zum angetippten Term oder ein kurzer Hinweis. */
    bedienung() {
      if (!this.offen) return [];
      const f = this.frage, p = s => h('p', { class: 'gu-frage' }, satz(s));
      if (f) {
        const zurueck = f.fall ? null : knopf(T('s19.akt.abbrechen'), () => this.abbrechen(), 'gu-ab');
        if (f.tasten) return [p(f.frage), this.tastatur(f), zurueck];
        return [p(f.frage), h('div', { class: 'gu-knoepfe' }, f.optionen.map(o => knopf(o.label, () => this.antwort(o.eingabe ? f.pruefe(o.eingabe) : o, o.label), 'gu-option'))), zurueck].filter(Boolean);
      }
      if (this.sel != null) {
        const t = finde(this.eq, this.sel), q = skala(this.eq), meins = q && q.t === t, k = [];
        if (t.in) k.push(knopf(T('s19.akt.klammer'), () => this.schritt({ art: 'klammer', a: t })));
        if (this.selbst) {                            // ohne Wink: der Knopf ist immer da und nennt die Rechnung nicht
          if ((t.x || t.in) && (t.k !== 1 || den(t) > 1)) k.push(knopf(T(t.in ? 's19.akt.faktorweg' : 's19.akt.xallein'), () => this.freistellen(t, meins)));
        } else if (meins) k.unshift(knopf(T(q.op === ':' ? 's19.akt.teilen' : 's19.akt.mal', { n: klammer(q.n) }), () => this.schritt({ art: 'skala', a: t, op: q.op, n: q.n }), 'btn-primary'));
        for (const u of this.eq[wo(this.eq, t.id)]) if (gleichartig(t, u)) k.push(knopf(T('s19.akt.fassen', { term: mitZeichen(u) }), () => this.schritt({ art: 'fassen', a: t, b: u })));
        k.push(knopf(T('s19.akt.wechsel'), () => this.schritt({ art: 'wechsel', a: t })));
        return [p(T('s19.wahl', { term: allein(t) })), h('div', { class: 'gu-knoepfe' }, k)];
      }
      if (this.selbst) return [p(T('s19.idle.selbst'))];
      const q = skala(this.eq), kl = this.eq.l.concat(this.eq.r).some(t => t.in);
      return [p(kl ? T('s19.idle.klammer') : q ? T('s19.idle.skala', { term: allein(q.t) }) : T(paar(this.eq, 'l') || paar(this.eq, 'r') ? 's19.idle.gleich' : 's19.idle'))];
    }
    /** Kleine Tastatur für Rechnungen und Ergebnisse; nimmt auch Tasten der echten Tastatur an. */
    tastatur(f) {
      let s = '';
      const zeig = h('div', { class: 'gu-anzeige', tabindex: '0', role: 'textbox', 'aria-readonly': 'true', 'aria-label': T(f.rechnung ? 's19.eingabe.rechnung' : 's19.eingabe.wert') });
      const male = () => { zeig.textContent = s ? (f.rechnung ? s.replace(/^(.)(−?)(\d*)$/, (_, o, m, n) => o + NB + (m ? '(−' + n + (n ? ')' : '') : n)) : s) : NB; };
      const druck = c => {
        if (c === '⌫') s = s.slice(0, -1);
        else if (/\d/.test(c)) { if (s.replace(/\D/g, '').length < 4 && !s.includes('x') && (!f.rechnung || s)) s += c; }
        else if (c === 'x') { if (!s.includes('x')) s += c; }
        else if (f.rechnung) s = s && /^[·:]$/.test(s) && c === '−' ? s + c : c;      // zweites Minus: Vorzeichen der Zahl
        else s = s.startsWith('−') ? s.slice(1) : '−' + s;
        male();
      };
      const los = () => { const r = f.pruefe(s); if (r) return this.antwort(r, s); this.melde(T(f.rechnung ? 's19.eingabe.fehlt.rechnung' : 's19.eingabe.fehlt.wert'), true); this.meldung.textContent = this.info; this.meldung.classList.add('is-warnung'); };
      const taste = (c, cls, label) => h('button', { type: 'button', class: 'btn gu-taste' + (cls || ''), 'data-taste': c, 'aria-label': label || null, text: c, onclick: () => druck(c) });
      const ok = h('button', { type: 'button', class: 'btn btn-primary gu-ok', onclick: los, text: T('s19.eingabe.ok') });
      const box = h('div', { class: 'gu-tastatur' }, h('div', { class: 'gu-zeile-ein' }, zeig, taste('⌫', '', T('s19.eingabe.loeschen')), ok),
        h('div', { class: 'gu-tasten' + (f.rechnung ? ' is-rechnung' : '') }, f.tasten.map(c => taste(c, ' is-extra', T('s19.taste.' + ({ '+': 'plus', '−': 'minus', '·': 'mal', ':': 'geteilt', x: 'x' })[c]))), '1234567890'.split('').map(c => taste(c))));
      box.addEventListener('keydown', e => {
        const c = TASTE[e.key] || e.key;
        if (e.key === 'Enter' && e.target === zeig) { e.preventDefault(); los(); }
        else if (e.key === 'Backspace') { e.preventDefault(); druck('⌫'); }
        else if (/^\d$/.test(c) || f.tasten.includes(c)) { e.preventDefault(); druck(c); }
      });
      male();
      return box;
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
      this.melde(T(t.in && this.eq[wo(this.eq, t.id)].length === 1 ? 's19.info.nichtglatt' : 's19.info.nichtallein', { term: allein(t), n: klammer(t.k) }), true);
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
          this.melde(T('s19.info.nachrechnen'), true);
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
      this.melde(T('s19.info.beide', { op: opText(z) }));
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
      this.melde(z.art === 'fassen' ? T('s19.info.fassen', { summe: summeText(alt, z), wert: da ? allein(da) : '0' }) : z.art === 'klammer' ? T('s19.info.klammer') : T('s19.info.beide', { op: opText(z) }));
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
        this.melde(t.in || z.ungleich.in ? T('s19.info.erstklammer') : T('s19.info.ungleich', { a: allein(t), b: allein(z.ungleich) }), true);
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
      this.melde(T('s19.naechst.' + (z.art === 'skala' && z.op === '·' ? 'mal' : z.art), { term: allein(z.a), n: klammer(z.n || 1), summe: z.b ? summeText(this.eq, z) : '' }));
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
      this.undo = knopf(T('s19.akt.zurueck'), () => this.zurueck(), 'gu-undo');
      entry.append(this.undo);
      this.zeichne();
    }
  }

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
      const feld = h('textarea', { class: 'gu-text', rows: '4', spellcheck: 'false', autocapitalize: 'off', 'aria-label': T('s19.eigen.label') });
      const pruef = h('ul', { class: 'gu-pruef', role: 'status' }), teilen = h('div', { class: 'gu-teilen', hidden: true });
      feld.value = entwurf;
      let gut = [], schlecht = 0;
      const knoepfe = [['entdecken', 's19.eigen.entdecken'], ['ueben', 's19.eigen.ueben']].map(([id, k]) => knopf(T(k), () => spiele(gut, id === 'ueben', 0), id === 'ueben' ? 'btn-primary' : ''));
      const link = knopf(T('s19.eigen.link'), () => { teilen.hidden = !teilen.hidden; zeigLink(); }, 'gu-link');
      const wahl = h('select', { 'aria-label': T('s19.eigen.uebung'), onchange: () => zeigLink() }, LA.data.manifest.modes.filter(m => !m.free).map(m => h('option', { value: m.id, text: m.title })));
      wahl.value = 'ueben';
      const url = h('input', { type: 'text', readonly: true, class: 'gu-url', 'aria-label': T('s19.eigen.url'), onfocus: e => e.target.select() }), qr = h('div', { class: 'gu-qr' });
      teilen.append(h('div', {}, h('label', { class: 'gu-wahl' }, T('s19.eigen.uebung') + ' ', wahl), url, h('p', { text: T(LA.link.online() ? 's19.eigen.hinweis' : 's19.eigen.offline') })), qr);
      const zeigLink = () => { if (teilen.hidden || !gut.length) return; url.value = adresse(gut.map(z => z.roh), wahl.value); qr.innerHTML = LA.qr.svg(url.value, { label: T('s19.eigen.qr') }); };
      const lesen = () => {
        entwurf = feld.value;
        const alle = String(entwurf).split(/[;\n]/).map(z => z.trim()).filter(Boolean), zeilen = alle.slice(0, MAX_EIGENE).map(roh => Object.assign({ roh }, lies(roh)));
        gut = zeilen.filter(z => z.eq); schlecht = zeilen.length - gut.length;
        pruef.replaceChildren(...zeilen.map(z => h('li', { class: z.eq ? 'is-ok' : 'is-falsch' }, z.eq ? satz(text(z.eq)) : z.roh + ' – ' + T(z.fehler))));
        if (alle.length > MAX_EIGENE) pruef.append(h('li', { class: 'is-falsch', text: T('s19.eigen.zuviel', { n: MAX_EIGENE }) }));
        for (const b of knoepfe.concat(link)) b.disabled = !gut.length || schlecht > 0;
        if (link.disabled) teilen.hidden = true;
        zeigLink();
      };
      feld.addEventListener('input', lesen);
      box.replaceChildren(h('div', { class: 'gu-eigen' }, h('p', { text: T('s19.eigen.p') }), feld, pruef, h('div', { class: 'gu-knoepfe' }, knoepfe, link), teilen));
      lesen();
    };
    const spiele = (gut, selbst, i) => {
      const task = aufgabe(selbst ? 'ueben' : 'entdecken', gut[i].eq, 'II'), stage = h('div', { class: 'gu-buehne' }), unten = h('div', { class: 'gu-knoepfe' }), antwort = h('p', { class: 'gu-lob', role: 'status', hidden: true });
      box.replaceChildren(h('div', { class: 'gu-eigen is-spiel' }, stage, antwort, unten));
      const tafel = new Tafel(stage, task, selbst, true);
      const zurueck = knopf(T('s19.eigen.zurueck'), () => { tafel.halt(); start(); }, 'gu-liste');
      tafel.start(unten, ans => {
        const r = check(task, ans);
        if (!r.ok) { tafel.melde(r.tip, true); return tafel.zeichne(); }
        tafel.sperren();
        antwort.hidden = false; antwort.textContent = lob(task);
        if (i + 1 < gut.length) { const w = knopf(T('s19.eigen.weiter'), () => spiele(gut, selbst, i + 1), 'btn-primary gu-weiter'); unten.append(w); w.focus({ preventScroll: true }); }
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
      { id: 'keine', text: T('erk.so.2'), lines: ['5 = 8', T('s19.fall.keine')] },
      { id: 'alle', text: T('erk.so.3'), lines: ['2(x + 3) = 2x + 6', '6 = 6', T('s19.fall.alle')] },
      { id: 'null', text: T('erk.so.4'), lines: ['4x + 5 = 2x + 5', '2x = 0', 'x = 0'] }] }
  };

  LA.app = { modes: { entdecken: modus('entdecken'), ueben: modus('ueben'), eigene: { free: frei } }, explanations,
    kern: { text, wechsel, fassen, aufloesen, skala, skalieren, fertig, naechster, anwenden, weg, loese, lies, liste, adresse, gleichartig, frageZu, frageWert, frageFall } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
