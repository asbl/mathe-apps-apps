/* S19 Tangenten (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben (Analysis, Prüfungsteil A).
   Modi: ableiten (f′ als Term) · steigung (f′(x₀)) · tangente (y = m·x + b) · parallel (zweite Stelle mit gleicher
   Steigung, Punkt auf dem Graphen ziehen, dann Koordinaten angeben) · aufgabe (alle vier Schritte an einer Funktion).
   Module: plot (Graph), algebra (Termvergleich), mathtasten/mathfield (Eingabe). Texte in texts.json. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a);
  const BLAU = '#1565c0', ROT = '#b32635', GRUEN = '#2e7d32', M = '−';
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);

  /* ---------- Funktionen: { k: [a₀, a₁, a₂, a₃] } ganzrational oder { e: a, r, c } für a·e^(r·x) + c ---------- */
  const wert = (f, x) => (f.k ? f.k.reduce((s, a, i) => s + a * x ** i, 0) : f.e * Math.exp(f.r * x) + f.c);
  const ableitung = f => (f.k ? { k: f.k.slice(1).map((a, i) => a * (i + 1)) } : { e: f.e * f.r, r: f.r, c: 0 });
  /** Zahl als LaTeX: Bruch mit Nenner bis 8, sonst Dezimalzahl */
  function zahlTex(n) {
    const v = n < 0 ? '-' : '', a = Math.abs(n);
    for (let q = 1; q <= 8; q++) if (near(a * q, Math.round(a * q))) return q === 1 ? v + Math.round(a) : v + '\\frac{' + Math.round(a * q) + '}{' + q + '}';
    return v + String(Math.round(a * 1e6) / 1e6).replace('.', '{,}');
  }
  /** Summe aus [Koeffizient, Rest] als LaTeX; ein Faktor 1 vor einer Variablen entfällt */
  function summeTex(teile) {
    let s = '';
    for (const [a, rest] of teile) {
      if (near(a, 0)) continue;
      const z = zahlTex(Math.abs(a));
      s += (a < 0 ? '-' : s ? '+' : '') + (rest && z === '1' ? '' : z) + rest;
    }
    return s || '0';
  }
  const pot = i => (i === 0 ? '' : i === 1 ? 'x' : 'x^{' + i + '}');
  const eTex = r => 'e^{' + summeTex([[r, 'x']]) + '}';
  const tex = f => (f.k ? summeTex(f.k.map((a, i) => [a, pot(i)]).reverse()) : summeTex([[f.e, eTex(f.r)], [f.c, '']]));
  const geradeTex = (m, b) => summeTex([[m, 'x'], [b, '']]);
  const num = n => String(Math.round(n * 1e6) / 1e6).replace('.', ',').replace('-', M);
  const punkt = (n, x, y) => n + '(' + num(x) + '\u00a0|\u00a0' + num(y) + ')';
  /** Formel als lesbarer Text (Lehrkraftansicht, Vorlesen) */
  const klartext = s => s.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '$1/$2').replace(/\{,\}/g, ',').replace(/\^\{([^}]*)\}/g, (_, e) => (e === '2' ? '²' : e === '3' ? '³' : '^(' + e + ')')).replace(/-/g, M);

  /* ---------- Aufgabenvorrat: alle Funktionen, bei denen Steigung, y-Wert und Achsenabschnitt „schön“ sind ---------- */
  const ganz = n => near(n, Math.round(n));
  function mitPunkt(f, x) {
    const y = wert(f, x), m = wert(ableitung(f), x), b = y - m * x;
    return ganz(y) && ganz(m) && ganz(b) && m !== 0 && Math.abs(y) <= 12 && Math.abs(m) <= 12 && Math.abs(b) <= 60 ? { f, x, y: Math.round(y), m: Math.round(m), b: Math.round(b) } : null;
  }
  const vorrat = {};
  function aufgaben(stufe) {
    if (vorrat[stufe]) return vorrat[stufe];
    const out = [], nimm = (f, xs) => { for (const x of xs) { const p = mitPunkt(f, x); if (p && x !== 0 && p.y !== p.m && p.b !== 0) out.push(p); } };
    if (stufe === 1) for (const a of [1, 2, -1, 0.5]) for (let b = -6; b <= 6; b++) for (let c = -3; c <= 5; c++) if (b) nimm({ k: [c, b, a] }, [-3, -2, -1, 1, 2, 3, 4]);
    if (stufe === 2) for (const a of [1, -1, 2]) for (let b = -6; b <= 6; b++) for (const c of [-4, -3, 0, 3, 5]) for (const d of [-2, 1, 2, 4]) if (b) nimm({ k: [d, c, b, a] }, [-2, -1, 1, 2, 3]);
    if (stufe === 3) for (const a of [1 / 4, 1 / 8, 1 / 3, 1 / 2, -1 / 4]) for (const b of [-3 / 2, -3 / 4, -3 / 8, -1, 3 / 4, 3 / 2, -2]) for (const d of [-1, 0, 2, 3]) nimm({ k: [d, 0, b, a] }, [-4, -3, -2, 2, 3, 4, 6]);
    if (stufe === 4) for (const e of [1, 2, 3, 4, -1, -2, 6]) for (const r of [-2, -1, 2, 3, 0.5]) for (const c of [-3, -1, 1, 2, 5]) if (ganz(e * r) && e + c !== e * r && e + c !== 0) out.push({ f: { e, r, c }, x: 0, y: e + c, m: e * r, b: e + c });
    return (vorrat[stufe] = out);
  }
  /** Kubische Funktionen mit zweiter Stelle x2 gleicher Steigung: f′(x) = m hat die Lösungen x und x2 = −2b/(3a) − x */
  function doppelt(stufe) {
    const key = 'd' + stufe;
    return vorrat[key] || (vorrat[key] = aufgaben(stufe).map(p => {
      const [, , b, a] = p.f.k, x2 = -2 * b / (3 * a) - p.x, y2 = wert(p.f, x2);
      return Object.assign({ x2: Math.round(x2), y2: Math.round(y2), schoen: ganz(x2) && ganz(y2) && !near(x2, p.x) && Math.abs(x2) <= 6 && Math.abs(y2) <= 12 && !near(y2, p.m) }, p);
    }).filter(p => p.schoen));
  }

  /* ---------- Darstellung ---------- */
  let cur = null;
  function formel(name, latex, cls) {
    const el = h('div', { class: 's19-formel' + (cls ? ' ' + cls : ''), role: 'img', 'aria-label': name + ' = ' + klartext(latex) });
    LA.mathfield.renderStatic(el, name.replace('′', "'") + '=' + latex);
    return el;
  }
  const schoen = roh => { for (const s of [1, 2, 5, 10, 20, 50]) if (s >= roh) return s; return 100; };
  /** Koordinatensystem passend zur Funktion und den Stellen xs; liefert { svg, nachX(clientX), setze(extra) } */
  function graph(d, xs, extra) {
    const x0 = Math.min(0, ...xs) - 2, x1 = Math.max(0, ...xs) + 2, ys = [0];
    for (let x = Math.min(...xs) - 1; x <= Math.max(...xs) + 1.001; x += 0.25) ys.push(wert(d.f, x));
    const y0 = Math.max(-25, Math.floor(Math.min(...ys)) - 1), y1 = Math.min(25, Math.ceil(Math.max(...ys)) + 1);
    const unit = 360 / (x1 - x0), uy = 300 / (y1 - y0);
    const zeichne = (fns, points) => LA.Plot.svg({ x: [x0, x1], y: [y0, y1], unit, uy, ystep: schoen((y1 - y0) / 9), title: T('graph'),
      fns: [{ f: x => wert(d.f, x), color: BLAU, label: 'f' }, ...fns], points });
    const box = h('div', { class: 's19-graph' });
    const setze = (fns, points) => box.replaceChildren(zeichne(fns || [], points || []));
    setze(...(extra || []));
    /** Bildschirmposition → x-Wert (das Koordinatensystem liegt mittig im viewBox) */
    const nachX = clientX => {
      const svg = box.firstChild, r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = Math.min(r.width / vb.width, r.height / vb.height);
      return (x0 + x1) / 2 + (clientX - (r.left + r.width / 2)) / k / unit;
    };
    return { box, setze, nachX, x0, x1, y0, y1 };
  }
  const tangente = (m, x, y, color, label, dash) => ({ f: z => y + m * (z - x), color, label, dash, width: 2 });
  const gesetzt = d => [[], [{ x: d.x, y: d.y, color: ROT, label: 'P' }]];
  const mitT = d => [[tangente(d.m, d.x, d.y, ROT, 't')], [{ x: d.x, y: d.y, color: ROT, label: 'P' }]];

  function mount(stage, task, opts) {
    const d = task.data, wrap = h('div', { class: 's19-mat' });
    stage.append(wrap);
    cur = { wrap, d, notiz: h('div', { class: 's19-notiz' }) };
    wrap.append(formel('f(x)', tex(d.f)));
    if (opts.abl) wrap.append(formel('f′(x)', tex(ableitung(d.f)), 'is-zweit'));
    if (opts.graph) { cur.g = graph(d, opts.xs || [d.x], opts.graph); wrap.append(cur.g.box); }
    wrap.append(cur.notiz);
    return cur;
  }
  const notiere = (name, latex) => cur.notiz.append(formel(name, latex, 'is-zweit'));

  /** Punkt Q auf dem Graphen ziehen (Finger, Maus oder Pfeiltasten); die Tangente in Q und ihre Steigung laufen mit */
  function ziehbar(d) {
    const G = cur.g, steig = h('output', { class: 's19-steigung', 'aria-live': 'off' }), abl = ableitung(d.f);
    let x = G.x0 + 1 === d.x ? G.x1 - 1 : G.x0 + 1, aktiv = false;
    if (near(x, d.x2)) x += 0.5;
    const setze = z => {
      x = Math.max(G.x0, Math.min(G.x1, Math.round(z * 2) / 2));
      const y = wert(d.f, x), m = wert(abl, x);
      G.setze([tangente(d.m, d.x, d.y, ROT, 't', true), tangente(m, x, y, GRUEN)], [{ x: d.x, y: d.y, color: ROT, label: 'P' }, { x, y, color: GRUEN, label: 'Q' }]);
      steig.textContent = T('steigung.q', { x: num(x), m: num(Math.round(m * 100) / 100) });
      G.box.setAttribute('aria-valuenow', String(x)); G.box.setAttribute('aria-valuetext', steig.textContent);
    };
    for (const [k, v] of Object.entries({ role: 'slider', tabindex: '0', 'aria-label': T('zieh'), 'aria-valuemin': G.x0, 'aria-valuemax': G.x1 })) G.box.setAttribute(k, v);
    G.box.classList.add('is-zug');
    G.box.addEventListener('pointerdown', e => { aktiv = true; G.box.setPointerCapture(e.pointerId); setze(G.nachX(e.clientX)); });
    G.box.addEventListener('pointermove', e => { if (aktiv) setze(G.nachX(e.clientX)); });
    for (const n of ['pointerup', 'pointercancel']) G.box.addEventListener(n, () => { aktiv = false; });
    G.box.addEventListener('keydown', e => { const s = { ArrowLeft: -0.5, ArrowRight: 0.5 }[e.key]; if (s) { setze(x + s); e.preventDefault(); } });
    cur.notiz.before(steig);
    setze(x);
  }

  /* ---------- Prüfungen (auch einzeln für den Modus „aufgabe“) ---------- */
  /** Zahl aus einer Lücke: „-3“, „0,5“, „\frac12“ */
  function zahl(s) {
    const t = LA.mathfield.canon(s), b = /^(-?)\\frac\{(-?\d+)\}\{(\d+)\}$/.exec(t || '');
    if (b) return (b[1] ? -1 : 1) * b[2] / b[3];
    return /^-?\d+(,\d+)?$/.test(t || '') ? Number(t.replace(',', '.')) : NaN;
  }
  function pruefeAbleitung(d, ans) {
    const A = LA.algebra, gleich = f => A.equivalent(ans, tex(f)), f = d.f;
    if (A.diagnose(ans)) return fail('SYNTAX');
    if (gleich(ableitung(f))) return { ok: true };
    if (gleich(f)) return fail('FUNKTION');
    if (f.k) {
      const richtig = ableitung(f).k;
      if (f.k[0] && gleich({ k: [richtig[0] + f.k[0], ...richtig.slice(1)] })) return fail('KONSTANTE');
      if (gleich({ k: f.k.slice(1) })) return fail('FAKTOR');                                        // nur Exponent verringert
      if (gleich({ k: f.k.map((a, i) => a * i) }) || gleich({ k: f.k.map((a, i) => (i > 1 ? a * i : 0)).map((a, i) => (i === 0 ? f.k[1] : a)) })) return fail('EXPONENT');      // Exponent nicht verringert
      return fail('WRONG', 'WRONG_ABL');
    }
    if (gleich({ e: f.e * f.r, r: f.r, c: f.c })) return fail('KONSTANTE');
    if (gleich({ e: f.e, r: f.r, c: 0 }) || gleich({ e: f.e, r: f.r, c: f.c })) return fail('INNERE');
    return fail('WRONG', 'WRONG_ABL');
  }
  function pruefeSteigung(d, ans) {
    const m = zahl(String(ans).replace(/^m *= */, ''));
    if (isNaN(m)) return fail('SYNTAX');
    if (near(m, d.m)) return { ok: true };
    if (near(m, d.y)) return fail('FUNKTIONSWERT');
    if (near(m, -d.m)) return fail('VORZEICHEN');
    return fail('WRONG', 'WRONG_M');
  }
  function pruefeTangente(d, ans) {
    const m = zahl(ans.m), b = zahl(ans.b);
    if (isNaN(m) || isNaN(b)) return fail('SYNTAX');
    if (near(m, d.m) && near(b, d.b)) return { ok: true };
    if (near(m, d.y)) return fail('FUNKTIONSWERT');
    if (!near(m, d.m)) return fail('WRONG', 'WRONG_M');
    if (d.x !== 0 && near(b, d.y)) return fail('B_IST_Y');
    if (near(b, -d.b) || near(b, d.y + d.m * d.x)) return fail('VORZEICHEN', 'VORZEICHEN_B');
    return fail('WRONG', 'WRONG_B');
  }
  function pruefeFlaeche(d, ans) {
    const a = zahl(String(ans).replace(/^A *= */, '').replace('.', ',')), soll = d.b * d.b / (2 * Math.abs(d.m));
    if (isNaN(a)) return fail('SYNTAX');
    if (near(a, soll)) return { ok: true };
    return near(a, 2 * soll) ? fail('HALB_VERGESSEN') : fail('WRONG', 'WRONG_FLAECHE');
  }
  function pruefePunkt(d, ans) {
    const x = zahl(ans.x), y = zahl(ans.y);
    if (isNaN(x) || isNaN(y)) return fail('SYNTAX');
    if (near(x, d.x2) && near(y, d.y2)) return { ok: true };
    if (near(x, d.x)) return fail('AUSGANGSPUNKT');
    if (near(x, d.x2)) return near(y, d.m) ? fail('Y_IST_STEIGUNG') : fail('Y_FALSCH');
    return fail('WRONG', 'WRONG_X2');
  }

  /* ---------- Eingaben ---------- */
  const eAufgabe = d => !d.f.k;
  const EIN = {
    ableitung: (e, d, s) => LA.inputs.mathfield(e, s, Object.assign({ label: T('feld.abl') }, eAufgabe(d) ? { ohne: ['gleich'], dazu: ['ehoch'] } : {})),
    steigung: (e, d, s) => LA.inputs.loesungen(e, s, { variable: 'm' }),
    tangente: (e, d, s) => LA.inputs.mathfield(e, s, { label: T('feld.t'), satz: 'zahl', ohne: ['pm'], vorlage: 'y=\\placeholder[m]{}\\cdot x+\\placeholder[b]{}' }),
    flaeche: (e, d, s) => LA.inputs.loesungen(e, s, { variable: 'A' }),
    punkt: (e, d, s) => LA.inputs.mathfield(e, s, { label: T('feld.q'), satz: 'zahl', ohne: ['pm'], vorlage: 'Q(\\placeholder[x]{}\\mid\\placeholder[y]{})' })
  };
  const LOESUNG = {
    ableitung: d => tex(ableitung(d.f)), steigung: d => d.m, tangente: d => ({ m: String(d.m), b: String(d.b) }), punkt: d => ({ x: String(d.x2), y: String(d.y2) }),
    flaeche: d => inhalt(d)
  };
  const PRUEF = { ableitung: pruefeAbleitung, steigung: pruefeSteigung, tangente: pruefeTangente, punkt: pruefePunkt, flaeche: pruefeFlaeche };
  function eingabe(art) {
    return (entry, task, submit) => {
      const api = EIN[art](entry, task.data, submit), sol = api.solution;
      api.solution = tk => sol(LOESUNG[art](tk.data));
      return api;
    };
  }
  const kurz = a => (a && typeof a === 'object' ? (a.art ? kurz(a.wert) : Object.entries(a).map(([k, v]) => k + ' = ' + v).join('; ')) : klartext(String(a)));

  const werte = d => {
    const abl = tex(ableitung(d.f)), p = { f: klartext(tex(d.f)), abl: klartext(abl), x: num(d.x), y: num(d.y), m: num(d.m), b: num(d.b), P: punkt('P', d.x, d.y), t: 'y = ' + klartext(geradeTex(d.m, d.b)),
      xk: d.x < 0 ? '(' + num(d.x) + ')' : num(d.x), mk: num(d.m), yb: num(d.y) };
    p.A = num(inhalt(d)); p.x0 = num(-d.b / d.m);
    if (d.x2 != null) Object.assign(p, { x2: num(d.x2), y2: num(d.y2), Q: punkt('Q', d.x2, d.y2) });
    return p;
  };
  const key = d => tex(d.f) + '@' + d.x;
  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });

  /** Trainingsmodus mit einer Eingabe */
  function modus(id, art, ab, waehle, ansicht, zeigLoesung) {
    return {
      generate(level, lp, rng) { return this.bau(rng.pick(waehle(level))); },
      /** Aufgabe zu einer vorgegebenen Funktion (auch für LA.app.pruefung) */
      bau(vorlage) {
        const d = Object.assign({}, vorlage), v = werte(d), e = eAufgabe(d) ? '.e' : '';
        return { key: id + key(d), prompt: T(id + '.p', v), data: d, answerType: art, solution: LOESUNG[art](d),
          hints: [hinweis(1, id + '.h1' + (id === 'ableiten' ? e : ''), v), hinweis(2, id + '.h2', v, { show: true })], meta: { ab, competence: id } };
      },
      check(task, ans) { const c = PRUEF[art](task.data, ans); return c.ok ? { ok: true, praise: T(id + '.ok', werte(task.data)) } : c; },
      brief: kurz,
      label: task => 'f(x) = ' + klartext(tex(task.data.f)) + (id === 'ableiten' ? '' : ', ' + punkt('P', task.data.x, task.data.y)),
      praise: task => T(id + '.ok', werte(task.data)),
      render(stage, task, ctx) { ansicht(stage, task, !!(ctx && ctx.pruefung)); },
      input: eingabe(art),
      applyHint(hi, task) { if (hi.stage === 2 && cur) zeigLoesung(task.data); },
      afterOk(task) { if (cur) zeigLoesung(task.data); },
      resultText: resultText(id)
    };
  }
  const zeigQ = d => cur.g.setze([tangente(d.m, d.x, d.y, ROT, 't', true), tangente(d.m, d.x2, d.y2, GRUEN)], [{ x: d.x, y: d.y, color: ROT, label: 'P' }, { x: d.x2, y: d.y2, color: GRUEN, label: 'Q' }]);

  const ableiten = modus('ableiten', 'ableitung', 'I', aufgaben, (s, t) => mount(s, t, {}), d => { if (!cur.notiz.firstChild) notiere('f′(x)', tex(ableitung(d.f))); });
  const steigung = modus('steigung', 'steigung', 'I', aufgaben, (s, t) => mount(s, t, { graph: gesetzt(t.data) }), d => cur.g.setze(...mitT(d)));
  const tang = modus('tangente', 'tangente', 'II', aufgaben, (s, t) => mount(s, t, { graph: gesetzt(t.data) }), d => cur.g.setze(...mitT(d)));
  const parallel = modus('parallel', 'punkt', 'II', doppelt, (s, t, pruefung) => {
    mount(s, t, { abl: !pruefung, graph: pruefung ? gesetzt(t.data) : mitT(t.data), xs: [t.data.x, t.data.x2] });      // in der Prüfung ohne f′, t und ziehbaren Punkt
    if (!pruefung) ziehbar(t.data);
  },
    d => { zeigQ(d); const o = cur.wrap.querySelector('.s19-steigung'); if (o) o.hidden = true; cur.g.box.style.pointerEvents = 'none'; });

  /* ---------- Dreieck aus Tangente und Koordinatenachsen (nur in LA.app.pruefung) ---------- */
  const inhalt = d => d.b * d.b / (2 * Math.abs(d.m));
  const flaeche = modus('flaeche', 'flaeche', 'III', null, (s, t) => mount(s, t, { graph: gesetzt(t.data) }), d => cur.g.setze(...mitT(d)));

  /* ---------- Ganze Aufgabe: vier Schritte an einer Funktion. Falsche Schritte zählen als Fehlversuch der Aufgabe. ---------- */
  const SCHRITTE = [['ableitung', 'ableiten'], ['steigung', 'steigung'], ['tangente', 'tangente'], ['punkt', 'parallel']];
  function notiereBis(d, n) {
    cur.notiz.replaceChildren();
    if (n > 0) notiere('f′(x)', tex(ableitung(d.f)));
    if (n > 1) notiere("f′(" + num(d.x) + ')', zahlTex(d.m));
    if (n > 2) notiere('t(x)', geradeTex(d.m, d.b));
    if (n > 3) { zeigQ(d); const o = cur.wrap.querySelector('.s19-steigung'); if (o) o.hidden = true; cur.g.box.style.pointerEvents = 'none'; }
    else if (n === 3) ziehbar(d);
    else if (n === 2) cur.g.setze(...gesetzt(d));
  }
  const aufgabe = {
    generate(level, lp, rng) {
      const d = Object.assign({}, rng.pick(doppelt(level))), v = werte(d);
      return { key: 'aufgabe' + key(d), prompt: T('aufgabe.p', v), data: d, answerType: 'schritte', solution: SCHRITTE.map(([art]) => ({ art, wert: LOESUNG[art](d) })),
        hints: [hinweis(1, 'ableiten.h1', v), hinweis(2, 'aufgabe.h2', v, { show: true })], meta: { ab: 'II', competence: 'aufgabe' } };
    },
    check(task, ans) {
      const c = PRUEF[ans.art](task.data, ans.wert);
      return c.ok ? { ok: true, praise: T('aufgabe.ok', werte(task.data)) } : c;
    },
    brief: kurz,
    label: task => 'f(x) = ' + klartext(tex(task.data.f)) + ', ' + punkt('P', task.data.x, task.data.y),
    praise: task => T('aufgabe.ok', werte(task.data)),
    render(stage, task) { mount(stage, task, { graph: gesetzt(task.data), xs: [task.data.x, task.data.x2] }); },
    input(entry, task, submit) {
      const d = task.data, v = werte(d), feld = h('div', { class: 's19-feld' });
      let n = 0, api = null;
      entry.append(feld);
      function zeige() {
        const [art, modusId] = SCHRITTE[n];
        if (LA.shell.numpad) { LA.shell.numpad.destroy(); LA.shell.numpad = null; }
        feld.replaceChildren(h('p', { class: 's19-schritt', text: T('schritt', { n: n + 1, von: SCHRITTE.length }) }));
        LA.shell.promptEl.textContent = T('aufgabe.' + art, v);
        task.hints[0] = hinweis(1, modusId + '.h1', v);
        api = EIN[art](feld, d, wert => {
          const c = PRUEF[art](d, wert);
          if (!c.ok || n === SCHRITTE.length - 1) return submit({ art, wert });
          n++;
          if (n === SCHRITTE.length - 1) LA.shell.coach.quiet();      // im letzten Schritt gehört der Platz dem Graphen
          else LA.shell.coach.say(T('aufgabe.weiter.' + art, v), { state: 'ok', kind: 'ok' });
          notiereBis(d, n);
          zeige();
        });
      }
      zeige();
      return {
        mark: k => api.mark(k), retry: () => api.retry(), lock: () => api.lock(),
        solution: () => { n = SCHRITTE.length - 1; zeige(); api.solution(LOESUNG.punkt(d)); }
      };
    },
    applyHint(hi, task) { if (hi.stage === 2 && cur) notiereBis(task.data, 4); },
    afterOk(task) { notiereBis(task.data, 4); },
    resultText: resultText('aufgabe')
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE, Teilaufgaben an derselben Funktion ----------
     pruefung[niveau] = [(rng) → [{ modus, stufe, be, task }, …], …]; keine Teilaufgabe zeigt die Lösung einer anderen */
  const teilA = (modus, stufe, be, d) => ({ modus, stufe, be, task: { ableiten, steigung, tangente: tang, parallel, flaeche }[modus].bau(d) });
  const pruefung = {
    1: [
      rng => { const s = rng.int(2, 3), d = rng.pick(aufgaben(s)); return [teilA('ableiten', s, 2, d), teilA('tangente', s, 3, d)]; },
      rng => { const d = rng.pick(aufgaben(4)); return [teilA('ableiten', 4, 2, d), teilA('tangente', 4, 3, d)]; }
    ],
    2: [
      rng => { const s = rng.int(2, 3), d = rng.pick(doppelt(s)); return [teilA('steigung', s, 2, d), teilA('parallel', s, 3, d)]; },
      rng => { const d = rng.pick(aufgaben(2).filter(x => ganz(2 * inhalt(x)) && inhalt(x) <= 60)); return [teilA('tangente', 2, 2, d), teilA('flaeche', 2, 3, d)]; }
    ]
  };

  /* ---------- Erklärung ---------- */
  const BSP = { f: { k: [2, 0, -1.5, 0.25] }, x: 6, y: 2, m: 9, b: -52, x2: -2, y2: -6 };
  LA.app = {
    modes: { ableiten, steigung, tangente: tang, parallel, aufgabe },
    pruefmodi: { flaeche }, pruefung,
    explanations: {
      tangente: {
        steps: () => ['start', 'steigung', 'ansatz', 'einsetzen', 'parallel'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const wrap = h('div', { class: 's19-mat' }), G = graph(BSP, [BSP.x, BSP.x2], gesetzt(BSP)), notiz = h('div', { class: 's19-notiz' });
          wrap.append(formel('f(x)', tex(BSP.f)), G.box, notiz);
          stage.append(wrap);
          const zeilen = [['f′(x)', tex(ableitung(BSP.f))], ['f′(6)', '9'], ['t(x)', '9x+b'], ['b', '2-9\\cdot 6=-52']];
          return { show(step, i) {
            notiz.replaceChildren(...zeilen.slice(0, [0, 2, 3, 4, 1][i]).map(z => formel(z[0], z[1], 'is-zweit')));
            const P = { x: 6, y: 2, color: ROT, label: 'P' };
            if (i === 4) G.setze([tangente(9, 6, 2, ROT, 't', true), tangente(9, -2, -6, GRUEN)], [P, { x: -2, y: -6, color: GRUEN, label: 'Q' }]);
            else G.setze(i ? [tangente(9, 6, 2, ROT, 't')] : [], [P]);
          } };
        }
      }
    },
    _test: { wert, ableitung, tex, aufgaben, doppelt, zahl }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
