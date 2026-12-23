/* S22 Punkt und Gerade im Raum (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben
   (Analytische Geometrie, Prüfungsteil A).
   Modi: gerade (Gleichung aufstellen) · probe (Punktprobe: r je Koordinate, dann entscheiden) · punkt (Punkt zu r, Schnitt mit
   Koordinatenebene, Punkt mit gegebener Koordinate) · lot (Lotfußpunkt) · aufgabe (Gleichung, Punktprobe, Spurpunkt).
   Material: drehbare 3D-Ansicht (Ziehen oder Pfeiltasten). Eingabe: Lücken mit LA.MathTasten, ganze Zahlen, Dezimalzahlen, Brüche. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a);
  const ACHSEN = ['x', 'y', 'z'], EBENEN = ['yz', 'xz', 'xy'];
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);

  /* ---------- Vektoren und Zahlen ---------- */
  const { plus, minus, mal, skalar, gleich, null3, parallel, num, gleichung } = LA.raum, pkt = LA.raum.punkt;      // Engine-Komponente raum
  const kl = n => (n < 0 ? '(' + num(n) + ')' : num(n));
  const vek = a => '(' + a.map(num).join('; ') + ')';                       // nur für Texte (Hilfe, Lehrkraftansicht)
  const gText = (d, n) => (n || 'g') + ': x = ' + vek(d.A) + ' + r · ' + vek(d.u);
  const lies = s => LA.inputs.luecken.lies(s);

  /* ---------- Darstellung ---------- */
  let cur = null;

  /** Material: Kopf (Gleichungen, Punkte als Text), 3D-Ansicht, Platz für Notizen */
  function mount(stage, d, kopf, szene, pruefung) {
    const wrap = h('div', { class: 's22-mat' });
    stage.append(wrap);
    cur = { wrap, d, loesung: false, kopf: h('div', { class: 's22-kopf' }, kopf), notiz: h('div', { class: 's22-notiz' }) };
    const c = cur;
    cur.raum = LA.raum.ansicht(() => szene(c), T('raum'));
    wrap.append(cur.kopf, ...(pruefung ? [] : [cur.raum.box]), cur.notiz);      // Prüfung: Das drehbare Bild würde die Punktprobe verraten
  }
  const loese = () => { cur.loesung = true; cur.raum.zeichne(); };
  const punktText = (n, p) => h('span', { class: 's22-pt', text: pkt(n, p) });

  /* ---------- Eingabe: Lücken mit gemeinsamer Tastatur (LA.inputs.luecken) ---------- */
  const luecke = name => h('button', { type: 'button', class: 'slot s22-luecke', 'aria-label': name });
  const rahmen = (box, api) => Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); } });

  function eGerade(entry, d, submit) {
    const f = ['A', 'u'].flatMap(n => ACHSEN.map(a => luecke(T('feld.' + n, { a })))), box = h('div', { class: 'slots s22-ein' }, gleichung('g', f.slice(0, 3), f.slice(3)));
    entry.append(box);
    const api = rahmen(box, LA.inputs.luecken(entry, f, submit));
    return Object.assign(api, { solution: () => api.setze([...d.A, ...d.u].map(num)) });
  }
  function ePunkt(name) {
    return (entry, d, submit) => {
      const f = ACHSEN.map(a => luecke(T('feld.p', { a, n: name }))), box = h('div', { class: 'slots s22-ein' }, h('div', { class: 's22-koord' }, h('span', { text: name + '(' }), f[0], h('span', { text: '|' }), f[1], h('span', { text: '|' }), f[2], h('span', { text: ')' })));
      entry.append(box);
      const api = rahmen(box, LA.inputs.luecken(entry, f, submit));
      return Object.assign(api, { solution: () => api.setze(d.Q.map(num)) });
    };
  }
  function eProbe(entry, d, submit) {
    const f = ACHSEN.map(a => luecke(T('feld.r', { a })));
    let urteil = null;
    const knopf = w => h('button', { type: 'button', class: 'btn s22-urteil', 'aria-pressed': 'false', text: T('urteil.' + w, { P: d.name }), onclick: () => setzeUrteil(w) });
    const ja = knopf('ja'), nein = knopf('nein'), wahl = h('div', { class: 's22-wahl' }, ja, nein);
    function setzeUrteil(w) { urteil = w; wahl.classList.remove('s22-nudge'); for (const [b, x] of [[ja, 'ja'], [nein, 'nein']]) { b.classList.toggle('is-sel', w === x); b.setAttribute('aria-pressed', String(w === x)); } }
    const box = h('div', { class: 'slots s22-ein s22-probe' }, h('div', { class: 's22-zeilen' }, ACHSEN.map((a, i) => h('div', { class: 's22-zeile' }, h('span', { class: 's22-koordname', text: a + ':' }), h('span', { class: 's22-r', text: 'r =' }), f[i]))), wahl);
    entry.append(box);
    const api = rahmen(box, LA.inputs.luecken(entry, f, r => submit({ r, urteil }), { bereit: () => { if (!urteil) wahl.classList.add('s22-nudge'); return !!urteil; } })), lock = api.lock;
    return Object.assign(api, { solution: () => { api.setze(d.r.map(num)); setzeUrteil(d.auf ? 'ja' : 'nein'); }, lock: () => { lock(); ja.disabled = nein.disabled = true; } });
  }

  /* ---------- Prüfungen ---------- */
  function pruefeGerade(d, ans) {
    const w = ans.map(lies);
    if (w.some(isNaN)) return fail('SYNTAX');
    const A = w.slice(0, 3), u = w.slice(3), B = plus(d.A, d.u);
    if (null3(u)) return fail('NULLVEKTOR');
    const aufG = parallel(minus(A, d.A), d.u);
    if (aufG && parallel(u, d.u)) return { ok: true };
    if (d.art === 'zwei') {
      if (gleich(u, B) || gleich(u, d.A)) return fail('ORTSVEKTOR');
      if (gleich(u, plus(d.A, B))) return fail('SUMME');
    }
    if (d.art !== 'zwei' && gleich(u, d.A)) return fail('ORTSVEKTOR', 'ORTSVEKTOR_PAR');
    if (gleich(A, d.u) && parallel(u, d.A)) return fail('VERTAUSCHT');
    if (!parallel(u, d.u)) return u.every((x, i) => near(Math.abs(x), Math.abs(d.u[i]))) ? fail('VORZEICHEN') : fail('RICHTUNG');
    return fail('STUETZ');
  }
  function pruefeProbe(d, ans) {
    const r = ans.r.map(lies);
    if (r.some(isNaN)) return fail('SYNTAX');
    const falsch = r.map((x, i) => !near(x, d.r[i]));
    if (falsch.includes(true)) {
      if (r.every((x, i) => !falsch[i] || near(x, -d.r[i]))) return fail('VORZEICHEN', 'VORZEICHEN_R');
      if (r.every((x, i) => !falsch[i] || near(x, d.P[i] - d.A[i]))) return fail('NICHT_GETEILT');
      return fail('ZEILE');
    }
    if ((ans.urteil === 'ja') === d.auf) return { ok: true };
    return fail('URTEIL', d.auf ? 'URTEIL_JA' : 'URTEIL_NEIN');
  }
  /** Q eindeutig bestimmt; je nach Art der Aufgabe passende Hinweise */
  function pruefePunkt(d, ans) {
    const q = ans.map(lies);
    if (q.some(isNaN)) return fail('SYNTAX');
    if (gleich(q, d.Q)) return { ok: true };
    const aufG = parallel(minus(q, d.A), d.u);
    if (d.art === 'lot') {
      if (gleich(q, d.P)) return fail('AUSGANGSPUNKT');
      return aufG ? fail('NICHT_SENKRECHT') : fail('NICHT_AUF_G');
    }
    if (gleich(q, minus(d.Q, d.A))) return fail('STUETZ_FEHLT');
    if (d.art === 'r') return gleich(q, minus(d.A, minus(d.Q, d.A))) ? fail('VORZEICHEN', 'VORZEICHEN_P') : aufG ? fail('PARAMETER') : fail('NICHT_AUF_G');
    if (!near(q[d.k], d.wert)) return aufG ? fail('KOORDINATE') : fail('WRONG');
    return fail('NICHT_AUF_G');
  }

  /* ---------- Aufgaben ---------- */
  const ohneNull = (rng, m) => { let x = 0; while (!x) x = rng.int(-m, m); return x; };
  const drei = f => [f(), f(), f()];
  const klein = (p, m) => p.every(x => Math.abs(x) <= m);
  const ggt = (a, b) => (b ? ggt(b, a % b) : Math.abs(a));
  const einfach = u => u.reduce(ggt, 0) === 1;
  function wuerfle(bau) { for (let i = 0; i < 5000; i++) { const d = bau(); if (d) return d; } throw new Error('S22: keine Aufgabe gefunden'); }
  const richtung = (rng, m) => { let u; do u = drei(() => ohneNull(rng, m)); while (!einfach(u)); return u; };
  const verschieden = (...v) => new Set(v.map(a => a.join())).size === v.length;

  function dGerade(level, rng) {
    return wuerfle(() => {
      const art = level === 1 ? 'zwei' : rng.pick(['achse', 'parallel']), A = drei(() => rng.int(-4, 5));
      let u, h0 = null, k = null;
      if (art === 'achse') { k = rng.int(0, 2); u = [0, 0, 0]; u[k] = 1; } else u = drei(() => rng.int(-5, 5));
      const B = plus(A, u);
      if (null3(u) || null3(A) || !klein(B, 7) || parallel(A, u) || !verschieden(A, u, B, plus(A, B), mal(-1, u))) return null;
      if (art !== 'achse' && !einfach(u)) return null;
      if (art === 'parallel') { h0 = drei(() => rng.int(-4, 5)); if (parallel(minus(h0, A), u) || gleich(h0, A)) return null; }
      return { art, A, u, B, h: h0, k };
    });
  }
  function dProbe(level, rng, A0, u0) {
    return wuerfle(() => {
      const halb = level === 2, u = u0 || (halb ? mal(2, richtung(rng, 2)) : richtung(rng, 4)), A = A0 || drei(() => rng.int(-4, 5));
      const r0 = halb ? rng.pick([-1.5, -0.5, 0.5, 1.5]) : rng.pick([-3, -2, -1, 2, 3]), auf = rng.chance(0.5), r = [r0, r0, r0];
      if (!auf) r[rng.int(0, 2)] += rng.pick([-1, 1]);
      const P = A.map((a, i) => a + r[i] * u[i]);
      return klein(P, 9) && !r.includes(0) ? { A, u, P, r, auf, name: 'P' } : null;
    });
  }
  function dPunkt(level, rng) {
    return wuerfle(() => {
      const art = level === 1 ? 'r' : rng.pick(['ebene', 'ebene', 'koord']), u = richtung(rng, 4), r = rng.pick([-3, -2, 2, 3]), k = rng.int(0, 2), A = drei(() => rng.int(-5, 6));
      if (art === 'ebene') A[k] = -r * u[k];
      const Q = plus(A, mal(r, u));
      return klein(Q, 9) && klein(A, 9) && !null3(A) && !null3(Q) ? { art, A, u, r, k, Q, wert: art === 'ebene' ? 0 : Q[k] } : null;
    });
  }
  function dLot(level, rng) {
    return wuerfle(() => {
      const u = richtung(rng, 3), A = drei(() => rng.int(-4, 5)), r = rng.pick([-2, -1, 1, 2]), Q = plus(A, mal(r, u)), n = drei(() => rng.int(-4, 4));
      if (null3(n) || skalar(n, u) !== 0) return null;
      const P = plus(Q, n);
      return klein(P, 7) && klein(Q, 7) ? { art: 'lot', A, u, r, Q, P } : null;
    });
  }

  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });
  const zeileText = (d, i) => ACHSEN[i] + ': ' + num(d.P[i]) + ' = ' + num(d.A[i]) + ' + r · ' + kl(d.u[i]);
  const key = d => [d.art, d.A, d.u, d.P, d.Q].join('_');
  /** Modus mit einer Eingabe */
  function modus(id, ab, o) {
    return {
      generate(level, lp, rng) { return this.bau(o.daten(level, rng)); },
      bau(d) {
        const v = o.werte(d);
        return { key: id + key(d), prompt: T(o.frage(d), v), data: Object.assign({}, d, { v }), answerType: id, solution: o.loesung(d),
          hints: [hinweis(1, o.h1(d), v), hinweis(2, id + '.h2', v, { show: true })], meta: { ab, competence: id } };
      },
      check(task, ans) { const c = o.pruefe(task.data, ans); return c.ok ? { ok: true, praise: T(id + '.ok', task.data.v) } : c; },
      brief: a => (a.r ? a.r.join(' | ') + ', ' + a.urteil : [].concat(a).join(' | ')),
      label: task => T(o.frage(task.data), task.data.v) + (id === 'gerade' ? '' : ' ' + gText(task.data)),
      praise: task => T(id + '.ok', task.data.v),
      render(stage, task, ctx) { const pr = !!(ctx && ctx.pruefung); mount(stage, task.data, o.kopf(task.data), o.szene, pr); if (o.extra && !pr) o.extra(task.data); },
      input(entry, task, submit) { return o.eingabe(entry, task.data, submit); },
      applyHint(hi, task) { if (hi.stage === 2) loese(); else if (o.zeigH1) o.zeigH1(task.data); },
      afterOk: loese,
      resultText: resultText(id)
    };
  }
  const G = d => ({ A: d.A, u: d.u, name: 'g' });

  const gerade = modus('gerade', 'I', {
    daten: dGerade, frage: d => 'gerade.p.' + d.art, h1: d => 'gerade.h1.' + d.art, pruefe: pruefeGerade, loesung: d => [...d.A, ...d.u].map(num), eingabe: eGerade,
    werte: d => ({ A: pkt('A', d.A), B: pkt('B', d.B), achse: ACHSEN[d.k == null ? 0 : d.k], u: vek(d.u), g: gText(d) }),
    kopf: d => [punktText('A', d.A), d.art === 'zwei' ? punktText('B', d.B) : null, d.h ? gleichung('h', d.h, d.u, 's') : null].filter(Boolean),
    szene: c => ({ punkte: [{ p: c.d.A, name: 'A' }].concat(c.d.art === 'zwei' ? [{ p: c.d.B, name: 'B' }] : []), geraden: (c.d.h ? [{ A: c.d.h, u: c.d.u, name: 'h', cls: 'is-zweit' }] : []).concat(c.loesung ? [G(c.d)] : []) })
  });
  const probeZeilen = d => cur.notiz.replaceChildren(...[0, 1, 2].map(i => h('span', { text: zeileText(d, i) })));
  const probe = modus('probe', 'I', {
    daten: dProbe, frage: () => 'probe.p', h1: () => 'probe.h1', pruefe: pruefeProbe, loesung: d => ({ r: d.r.map(num), urteil: d.auf ? 'ja' : 'nein' }), eingabe: eProbe,
    werte: d => ({ P: pkt('P', d.P), r1: num(d.r[0]), r2: num(d.r[1]), r3: num(d.r[2]), urteil: T(d.auf ? 'urteil.lang.ja' : 'urteil.lang.nein', { P: 'P' }) }),
    kopf: d => [gleichung('g', d.A, d.u), punktText('P', d.P)], zeigH1: probeZeilen,
    szene: c => ({ punkte: [{ p: c.d.P, name: 'P', cls: 'is-p' }], geraden: [G(c.d)] })
  });
  const punkt = modus('punkt', 'II', {
    daten: dPunkt, frage: d => 'punkt.p.' + d.art + (d.durch ? '.durch' : d.zuH ? '.zuh' : ''), h1: d => 'punkt.h1.' + d.art, pruefe: pruefePunkt, loesung: d => d.Q.map(num), eingabe: ePunkt('Q'),
    werte: d => ({ r: num(d.r), ebene: EBENEN[d.k], achse: ACHSEN[d.k], wert: num(d.wert), gl: num(d.A[d.k]) + ' + r · ' + kl(d.u[d.k]) + ' = ' + num(d.wert), Q: pkt('Q', d.Q) }),
    kopf: d => (d.durch ? [punktText('A', d.A), punktText('B', plus(d.A, d.u))] : d.zuH ? [punktText('A', d.A), gleichung('h', d.zuH, d.u, 's')] : [gleichung('g', d.A, d.u)]),      // durch/zuH: Prüfung, g ist erst aufzustellen
    szene: c => ({ punkte: [{ p: c.d.A, name: 'A' }].concat(c.loesung ? [{ p: c.d.Q, name: 'Q', cls: 'is-q' }] : []), geraden: [G(c.d)] })
  });
  /** Regler für r: Punkt X läuft auf g, die Strecke PX und ihre Länge laufen mit */
  function regler(d) {
    const c = cur, aus = h('output', { class: 's22-laenge' }), reg = h('input', { type: 'range', min: '-4', max: '4', step: '0.5', value: '0', 'aria-label': T('regler') });
    c.r = 0;
    const setze = () => { c.r = Number(reg.value); const X = plus(d.A, mal(c.r, d.u)), l = Math.hypot(...minus(X, d.P)); aus.textContent = T('laenge', { r: num(c.r), l: String(Math.round(l * 100) / 100).replace('.', ',') }); c.raum.zeichne(); };
    reg.addEventListener('input', setze);
    c.notiz.append(h('div', { class: 's22-regler' }, reg, aus));
    setze();
  }
  const lot = modus('lot', 'II', {
    daten: dLot, frage: () => 'lot.p', h1: () => 'lot.h1', pruefe: pruefePunkt, loesung: d => d.Q.map(num), eingabe: ePunkt('F'),
    werte: d => ({ P: pkt('P', d.P), r: num(d.r), F: pkt('F', d.Q), u: vek(d.u), n: vek(minus(d.Q, d.P)) }),
    kopf: d => [gleichung('g', d.A, d.u), punktText('P', d.P)], extra: regler,
    szene: c => {
      const X = c.loesung ? c.d.Q : plus(c.d.A, mal(c.r || 0, c.d.u));
      return { punkte: [{ p: c.d.P, name: 'P', cls: 'is-p' }, { p: X, name: c.loesung ? 'F' : 'X', cls: 'is-q' }], geraden: [G(c.d)], strecken: [{ a: c.d.P, b: X, cls: 'raum-strecke' }] };
    }
  });

  /* ---------- Ganze Aufgabe: Gleichung → Punktprobe → Schnitt mit der xy-Ebene. Falsche Schritte zählen als Fehlversuch. ---------- */
  function dAufgabe(level, rng) {
    return wuerfle(() => {
      const u = level === 2 ? mal(2, richtung(rng, 2)) : richtung(rng, 4), r1 = rng.pick([-3, -2, 2, 3]), A = [rng.int(-4, 5), rng.int(-4, 5), -r1 * u[2]], B = plus(A, u), S = plus(A, mal(r1, u));
      if (!klein(B, 9) || !klein(S, 9) || !klein(A, 9) || !verschieden(A, u, B, plus(A, B), mal(-1, u)) || parallel(A, u)) return null;
      let p;
      try { p = dProbe(level, rng, A, u); } catch (e) { return null; }
      const C = p.P;
      return verschieden(A, B, C, S) ? { art: 'zwei', A, u, B, probe: Object.assign(p, { name: 'C' }), punkt: { art: 'ebene', A, u, r: r1, k: 2, Q: S, wert: 0 } } : null;
    });
  }
  const SCHRITTE = [
    { id: 'gerade', pruefe: (d, w) => pruefeGerade(d, w), ein: (e, d, s) => eGerade(e, d, s), loes: d => [...d.A, ...d.u].map(num), h1: 'gerade.h1.zwei' },
    { id: 'probe', pruefe: (d, w) => pruefeProbe(d.probe, w), ein: (e, d, s) => eProbe(e, d.probe, s), loes: d => ({ r: d.probe.r.map(num), urteil: d.probe.auf ? 'ja' : 'nein' }), h1: 'probe.h1' },
    { id: 'punkt', pruefe: (d, w) => pruefePunkt(d.punkt, w), ein: (e, d, s) => ePunkt('S')(e, d.punkt, s), loes: d => d.punkt.Q.map(num), h1: 'punkt.h1.ebene' }
  ];
  const zeigG = d => cur.kopf.replaceChildren(gleichung('g', d.A, d.u), punktText('C', d.probe.P));
  const aufgabe = {
    generate(level, lp, rng) {
      const d = dAufgabe(level, rng), p = d.probe, q = d.punkt;
      const v = { A: pkt('A', d.A), B: pkt('B', d.B), C: pkt('C', p.P), S: pkt('S', q.Q), g: gText(d), u: vek(d.u), P: 'C', ebene: 'xy', achse: 'z', wert: '0', r: num(q.r), r1: num(p.r[0]), r2: num(p.r[1]), r3: num(p.r[2]),
        gl: num(d.A[2]) + ' + r · ' + kl(d.u[2]) + ' = 0', urteil: T(p.auf ? 'urteil.lang.ja' : 'urteil.lang.nein', { P: 'C' }) };
      return { key: 'aufg' + key(d) + p.P, prompt: T('aufgabe.gerade', v), data: Object.assign(d, { v }), answerType: 'schritte', solution: SCHRITTE.map(s => s.loes(d)),
        hints: [hinweis(1, 'gerade.h1.zwei', v), hinweis(2, 'aufgabe.h2', v, { show: true })], meta: { ab: 'II', competence: 'aufgabe' } };
    },
    check(task, ans) { const c = SCHRITTE[ans.n].pruefe(task.data, ans.wert); return c.ok ? { ok: true, praise: T('aufgabe.ok', task.data.v) } : c; },
    brief: a => (a.wert.r ? a.wert.r.join(' | ') + ', ' + a.wert.urteil : a.wert.join(' | ')), label: task => [task.data.v.A, task.data.v.B, task.data.v.C].join(', '), praise: task => T('aufgabe.ok', task.data.v),
    render(stage, task) {
      const d = task.data;
      mount(stage, d, [punktText('A', d.A), punktText('B', d.B), punktText('C', d.probe.P)], c => ({
        punkte: [{ p: d.A, name: 'A' }, { p: d.B, name: 'B' }, { p: d.probe.P, name: 'C', cls: 'is-p' }].concat(c.loesung ? [{ p: d.punkt.Q, name: 'S', cls: 'is-q' }] : []), geraden: c.loesung || c.n ? [G(d)] : [] }));
    },
    input(entry, task, submit) {
      const d = task.data, v = d.v, feld = h('div', { class: 's22-feld' });
      let n = 0, api = null;
      entry.append(feld);
      function zeige() {
        feld.replaceChildren(h('p', { class: 's22-schritt', text: T('schritt', { n: n + 1, von: SCHRITTE.length }) }));
        LA.shell.promptEl.textContent = T('aufgabe.' + SCHRITTE[n].id, v);
        cur.n = n; cur.notiz.replaceChildren();
        if (n) { zeigG(d); task.hints[0] = hinweis(1, SCHRITTE[n].h1, v); }
        cur.raum.zeichne();
        api = SCHRITTE[n].ein(feld, d, wert => {
          if (!SCHRITTE[n].pruefe(d, wert).ok || n === SCHRITTE.length - 1) return submit({ n, wert });
          n++;
          LA.shell.coach.say(T('aufgabe.weiter.' + n, v), { state: 'ok', kind: 'ok' });
          zeige();
        });
      }
      zeige();
      return { mark: k => api.mark(k), retry: () => api.retry(), lock: () => api.lock(), solution: () => { if (n < 2) { n = 2; zeige(); } api.solution(); } };
    },
    applyHint(hi, task) { if (hi.stage === 2) { zeigG(task.data); loese(); } else if (cur.n === 1) probeZeilen(task.data.probe); },
    afterOk: loese,
    resultText: resultText('aufgabe')
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE, Teilaufgaben an derselben Geraden (Format siehe S19) ---------- */
  const teilA = (modus, stufe, be, task) => ({ modus, stufe, be, task });
  const pruefung = {
    1: [
      rng => { const q = dPunkt(2, rng), d = dProbe(1, rng, q.A, q.u); return [teilA('probe', 1, 3, probe.bau(d)), teilA('punkt', 2, 2, punkt.bau(q))]; },
      rng => { const d = dAufgabe(1, rng); return [teilA('gerade', 1, 2, gerade.bau({ art: 'zwei', A: d.A, u: d.u, B: d.B, h: null, k: null })), teilA('punkt', 2, 3, punkt.bau(Object.assign({ durch: true }, d.punkt)))]; }
    ],
    2: [
      rng => wuerfle(() => {
        const q = dPunkt(2, rng), h0 = drei(() => rng.int(-4, 5));
        if (q.art !== 'koord' || parallel(minus(h0, q.A), q.u) || parallel(q.A, q.u) || !verschieden(q.A, q.u, plus(q.A, q.u))) return null;
        return [teilA('gerade', 2, 2, gerade.bau({ art: 'parallel', A: q.A, u: q.u, B: plus(q.A, q.u), h: h0, k: null })), teilA('punkt', 2, 3, punkt.bau(Object.assign({ zuH: h0 }, q)))];
      }),
      rng => { const d = dLot(2, rng), r = rng.pick([-1, 2, 3].filter(x => x !== d.r)); return [teilA('punkt', 1, 2, punkt.bau({ art: 'r', A: d.A, u: d.u, r, k: 0, Q: plus(d.A, mal(r, d.u)), wert: 0 })), teilA('lot', 2, 3, lot.bau(d))]; }
    ]
  };

  /* ---------- Erklärung ---------- */
  LA.app = {
    modes: { gerade, probe, punkt, lot, aufgabe }, pruefung,
    explanations: {
      gerade: {
        steps: () => ['punkte', 'richtung', 'parameter', 'probe', 'ebene'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const A = [1, 2, 2], u = [2, 1, -1], B = plus(A, u), P = plus(A, mal(-1, u)), S = plus(A, mal(2, u)), vorher = cur;
          let i = 0;
          mount(stage, {}, [punktText('A', A), punktText('B', B)], () => ({
            punkte: [{ p: A, name: 'A' }, { p: B, name: 'B' }].concat(i === 3 ? [{ p: P, name: 'P', cls: 'is-p' }] : i === 4 ? [{ p: S, name: 'S', cls: 'is-q' }] : []),
            geraden: i >= 2 ? [{ A, u, name: 'g' }] : [], strecken: i === 1 ? [{ a: A, b: B, cls: 'raum-strecke' }] : [] }));
          const eigen = cur; cur = vorher;               // die laufende Aufgabe behält ihr Material
          return { show(step, n) { i = n; eigen.kopf.replaceChildren(...(n >= 2 ? [gleichung('g', A, u)] : [punktText('A', A), punktText('B', B)])); eigen.raum.zeichne(); } };
        }
      }
    },
    _test: { lies, num }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
