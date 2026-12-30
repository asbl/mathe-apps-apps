/* S30 Lineare Funktionen (Klasse 7–9).
   Modi: ablesen (Graph → Gleichung) · zeichnen (Gleichung → zwei Punkte antippen) · punkte (Tabelle oder zwei Punkte → Gleichung)
   · wert (Werte, Stellen, Nullstellen) · sache (Alltag) · erzeugen (selbst eine passende Gerade angeben, viele Lösungen).
   Steigungen sind Brüche p/q (q > 0). Module: plot, mathtasten. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const lies = s => LA.inputs.luecken.lies(s);
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);
  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });
  const zahl = x => String(x).replace('-', '−');

  /* ---------- Brüche und Terme ---------- */
  const ggt = (a, b) => (b ? ggt(b, a % b) : Math.abs(a));
  const bruch = (p, q) => { const s = (q < 0 ? -1 : 1) * (ggt(p, q) || 1); return [p / s, q / s]; };
  const wert = m => m[0] / m[1];
  const br = (p, q) => { const [a, b] = bruch(p, q || 1); return zahl(a) + (b === 1 ? '' : '/' + b); };
  const mtext = m => br(m[0], m[1]);
  /** „3x − 2“, „−x“, „1/2·x + 1“, „4“ */
  function term(m, b) {
    const [p, q] = m;
    const x = p === 0 ? '' : q !== 1 ? mtext(m) + '·x' : p === 1 ? 'x' : p === -1 ? '−x' : zahl(p) + 'x';
    if (!x) return zahl(b);
    return b === 0 ? x : x + (b < 0 ? ' − ' : ' + ') + Math.abs(b);
  }
  /** wie term, aber mit dem Absolutglied zuerst: „4 − 2x“ */
  function termUm(m, b) {
    if (!b || !m[0]) return term(m, b);
    const x = term([Math.abs(m[0]), m[1]], 0);
    return zahl(b) + (m[0] < 0 ? ' − ' : ' + ') + x;
  }
  const gl = (m, b) => 'y = ' + term(m, b);
  const punkt = p => '(' + zahl(p[0]) + ' | ' + zahl(p[1]) + ')';

  /* ---------- Zeichnen ---------- */
  const R = 5, UNIT = 40, PAD = 14;
  const X = x => PAD + (x + R) * UNIT, Y = y => PAD + (R - y) * UNIT;
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); return el; };
  /** Steigungsdreieck ab (0 | b): q nach rechts (oder links, wenn rechts kein Platz ist), p nach oben oder unten */
  function dreieck(m, b) {
    const [p, q] = m;
    const rechts = Math.abs(b + p) <= R;
    const x1 = rechts ? q : -q, y1 = rechts ? b + p : b - p;
    const out = sv('g', { class: 's30-dreieck' });
    out.append(sv('path', { d: `M${X(0)},${Y(b)} L${X(x1)},${Y(b)} L${X(x1)},${Y(y1)}` }));
    const tx = (x, y, s, cls) => { const t = sv('text', { x, y, class: cls }); t.textContent = s; out.append(t); };
    tx(X(x1 / 2), Y(b) + (y1 > b ? 22 : -8), (rechts ? '' : '−') + q, 'is-dx');
    tx(X(x1) + (rechts ? 8 : -8), Y((b + y1) / 2) + 6, zahl(y1 - b), rechts ? 'is-dy' : 'is-dy is-links');
    return out;
  }
  /** o: { linien: [{ m, b, cls }], punkte: [[x, y]], dreieck: { m, b } } */
  function koord(o) {
    const fns = (o.linien || []).map(l => ({ f: x => wert(l.m) * x + l.b, color: l.farbe || '#1565c0', width: 3.2, dash: l.dash }));
    const svg = LA.Plot.svg({ x: [-R, R], y: [-R, R], unit: UNIT, step: 1, fns, points: (o.punkte || []).map(p => ({ x: p[0], y: p[1], color: '#b32635' })), title: T('graph') });
    if (o.dreieck) svg.append(dreieck(o.dreieck.m, o.dreieck.b));
    return svg;
  }

  let cur = null;
  /** Material: Kopf (Text), Koordinatensystem und eine Zeile darunter */
  function mount(stage, kopf, bild) {
    const wrap = h('div', { class: 's30-mat' }), box = h('div', { class: 's30-graph' });
    if (kopf) wrap.append(h('div', { class: 's30-kopf' }, kopf));
    wrap.append(box);
    stage.append(wrap);
    const api = { wrap, box, zeige(o) { if (!o) { box.replaceChildren(); return null; } const svg = koord(o); box.replaceChildren(svg); return svg; } };
    if (bild) api.zeige(bild);
    cur = api;
    return api;
  }

  /* ---------- Eingaben ---------- */
  const luecke = name => h('button', { type: 'button', class: 'slot s30-luecke', 'aria-label': name });
  const txt = s => h('span', { text: s });
  function eingabe(entry, felder, zeile, submit, loesung) {
    const box = h('div', { class: 'slots s30-ein' }, h('div', { class: 's30-zeile' }, zeile));
    entry.append(box);
    const api = LA.inputs.luecken(entry, felder, submit);
    return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: () => api.setze(loesung) });
  }
  /** y = ▢ · x + ▢ */
  function eMB(entry, submit, loesung) {
    const f = [luecke(T('feld.m')), luecke(T('feld.b'))];
    return eingabe(entry, f, [txt('y ='), f[0], txt('· x +'), f[1]], submit, loesung);
  }
  function eEine(entry, vorn, nach, name, submit, loesung) {
    const f = [luecke(name)];
    return eingabe(entry, f, [txt(vorn), f[0], nach ? txt(nach) : null], w => submit(w[0]), [loesung]);
  }

  /* ---------- gemeinsame Prüfung für m und b ---------- */
  function fehlerMB(m, b, mw, bw, extra) {
    const mm = wert(m);
    if (near(mw, mm) && near(bw, b)) return null;
    if (near(mw, b) && near(bw, mm)) return 'VERTAUSCHT';
    for (const [code, passt] of extra || []) if (passt) return code;
    if (near(mw, mm)) return near(bw, -b) ? 'VORZEICHEN_B' : mm && near(bw, -b / mm) ? 'XACHSE' : 'B_FALSCH';
    if (near(bw, b)) {
      if (near(mw, -mm)) return 'VORZEICHEN';
      if (mm && near(mw, 1 / mm)) return 'KEHRWERT';
      if (m[1] !== 1 && near(mw, m[0])) return 'NUR_DY';
      return 'STEIGUNG';
    }
    return 'WRONG';
  }
  function pruefeMB(data, ans) {
    const w = [].concat(ans).map(lies);
    if (w.length !== 2 || w.some(isNaN)) return fail('SYNTAX');
    const code = fehlerMB(data.m, data.b, w[0], w[1], data.extra && data.extra(w[0], w[1]));
    return code ? fail(code) : { ok: true };
  }

  /* ---------- Steigungen ---------- */
  const STEIGUNG = {
    1: [[-3, 1], [-2, 1], [-1, 1], [1, 1], [2, 1], [3, 1]],
    2: [[1, 2], [-1, 2], [3, 2], [-3, 2], [1, 3], [-1, 3], [2, 3], [-2, 3]],
    3: [[1, 4], [-1, 4], [3, 4], [-3, 4], [4, 3], [-4, 3], [5, 2], [-5, 2], [2, 5], [-2, 5]]
  };

  /* Gerüst eines Modus: bau(data) macht aus den Daten eine Aufgabe */
  function modus(id, def) {
    return Object.assign({
      generate(level, lp, rng) { return this.bau(this.daten(level, rng)); },
      check(task, ans) { const c = this.pruefe(task.data, ans); return c.ok ? { ok: true, praise: this.praise(task) } : c; },
      brief: ans => (Array.isArray(ans) ? ans.map(x => (Array.isArray(x) ? punkt(x) : x)).join(' | ') : String(ans)),
      label: task => task.prompt,
      praise: task => T(id + '.ok', task.data.v),
      resultText: resultText(id)
    }, def);
  }
  const aufgabeVon = (id, ab, data, o) => Object.assign({ key: id + JSON.stringify([data.art, data.m, data.b, data.P, data.Q, data.n]), prompt: o.prompt, data, answerType: id, meta: { ab, competence: id } }, o);

  /* ---------- 1 ablesen ---------- */
  const zeigeDreieck = d => cur.zeige({ linien: [{ m: d.m, b: d.b }], punkte: [[0, d.b]], dreieck: { m: d.m, b: d.b } });
  const ablesen = modus('ablesen', {
    daten: (level, rng) => ({ art: 'ablesen', m: rng.pick(STEIGUNG[level]), b: rng.int(-3, 3) }),
    bau(d) {
      const v = { gl: gl(d.m, d.b), m: mtext(d.m), b: zahl(d.b), dx: d.m[1], dy: zahl(d.m[0]) };
      return aufgabeVon('ablesen', 'I', Object.assign(d, { v }), { prompt: T('ablesen.p'), solution: [mtext(d.m), zahl(d.b)],
        hints: [hinweis(1, 'ablesen.h1'), hinweis(2, 'ablesen.h2', v, { show: true })] });
    },
    pruefe: pruefeMB,
    render(stage, task) { mount(stage, null, { linien: [task.data] }); },
    input(entry, task, submit) { return eMB(entry, submit, task.solution); },
    applyHint(hi, task) { if (hi.stage === 2) zeigeDreieck(task.data); },
    afterOk(task) { zeigeDreieck(task.data); }
  });

  /* ---------- 2 zeichnen: zwei Punkte antippen ---------- */
  function pruefeZeichnung(d, ans) {
    if (!Array.isArray(ans) || ans.length !== 2) return fail('SYNTAX');
    const [[x1, y1], [x2, y2]] = ans;
    if (x1 === x2) return fail('SENKRECHT');
    const mw = (y2 - y1) / (x2 - x1), code = fehlerMB(d.m, d.b, mw, y1 - mw * x1);
    return code ? fail(code, 'z.' + code) : { ok: true };
  }
  /** zwei Gitterpunkte der Geraden im Ausschnitt */
  function zweiPunkte(m, b) {
    const [p, q] = m, x = Math.abs(b + p) <= R ? q : -q;
    return [[0, b], [x, b + p * (x / q)]];
  }
  const zeichnen = modus('zeichnen', {
    daten(level, rng) {
      const m = level === 3 ? rng.pick([[0, 1], ...STEIGUNG[1], ...STEIGUNG[2]]) : rng.pick(STEIGUNG[level]);
      return { art: 'zeichnen' + level, um: level === 3, m, b: rng.int(-3, 3) };
    },
    bau(d) {
      const v = { gl: 'y = ' + (d.um ? termUm(d.m, d.b) : term(d.m, d.b)), m: mtext(d.m), b: zahl(d.b), dx: d.m[1], dy: zahl(d.m[0]) };
      return aufgabeVon('zeichnen', 'II', Object.assign(d, { v }), { prompt: T('zeichnen.p', v), solution: zweiPunkte(d.m, d.b),
        hints: [hinweis(1, 'zeichnen.h1'), hinweis(2, 'zeichnen.h2', v, { show: true })] });
    },
    pruefe: pruefeZeichnung,
    render(stage) { mount(stage, null, {}); },
    input(entry, task, submit) {
      const mat = cur;
      let pts = [], zu = false;
      const info = h('p', { class: 's30-info', 'aria-live': 'polite' });
      const neu = h('button', { type: 'button', class: 'btn s30-neu', text: T('zeichnen.neu'), onclick: () => { if (zu) return; pts = []; male(); } });
      const ok = h('button', { type: 'button', class: 'btn btn-go s30-pruefen', text: T('zeichnen.pruefen'), onclick: () => { if (!zu && pts.length === 2) submit(pts.map(p => p.slice())); } });
      const box = h('div', { class: 's30-zeichnen' }, info, h('div', { class: 's30-knoepfe' }, neu, ok));
      entry.append(box);
      if (LA.shell.numpad) { LA.shell.numpad.destroy(); LA.shell.numpad = null; }
      function male() {
        const linien = pts.length === 2 && pts[0][0] !== pts[1][0] ? [{ m: bruch(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]), b: (pts[0][1] * pts[1][0] - pts[1][1] * pts[0][0]) / (pts[1][0] - pts[0][0]) }] : [];
        const svg = mat.zeige({ linien, punkte: pts });
        svg.classList.add('s30-tippbar');
        svg.addEventListener('click', tipp);
        info.textContent = pts.length ? pts.map(punkt).join('  ') : T('zeichnen.leer');
        ok.disabled = zu || pts.length !== 2;
        neu.disabled = zu || !pts.length;
      }
      function tipp(e) {
        if (zu) return;
        const svg = e.currentTarget, s = svg.createSVGPoint();
        s.x = e.clientX; s.y = e.clientY;
        const q = s.matrixTransform(svg.getScreenCTM().inverse()), raster = v => Math.max(-R, Math.min(R, Math.round(v)));
        setze([raster((q.x - PAD) / UNIT - R), raster(R - (q.y - PAD) / UNIT)]);
      }
      /** Punkt antippen: vorhandenen entfernen, sonst setzen; der dritte ersetzt den nächstgelegenen */
      function setze(p) {
        const i = pts.findIndex(a => a[0] === p[0] && a[1] === p[1]);
        if (i >= 0) pts.splice(i, 1);
        else if (pts.length < 2) pts.push(p);
        else { const ab = a => Math.hypot(a[0] - p[0], a[1] - p[1]); pts[ab(pts[0]) <= ab(pts[1]) ? 0 : 1] = p; }
        male();
      }
      male();
      mat.setze = setze;
      return { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, retry() {},
        lock() { zu = true; ok.disabled = neu.disabled = true; }, solution: tk => { pts = tk.solution.map(p => p.slice()); male(); } };
    },
    applyHint(hi, task) { if (hi.stage === 2) zeigeDreieck(task.data); },
    afterOk(task) { zeigeDreieck(task.data); }
  });

  /* ---------- 3 punkte: Wertetabelle oder zwei Punkte → Gleichung ---------- */
  function extraPunkte(d) {
    return (mw, bw) => {
      if (!d.P) return [];
      const dy = d.Q[1] - d.P[1], dx = d.Q[0] - d.P[0];
      return [['Y_ALS_B', d.P[0] !== 0 && near(mw, wert(d.m)) && (near(bw, d.P[1]) || near(bw, d.Q[1]))], ['NUR_DY', Math.abs(dx) !== 1 && near(mw, dy)]];
    };
  }
  const tabelle = d => h('table', { class: 's30-tab' },
    h('tr', {}, h('th', { text: 'x' }), [0, 1, 2, 3].map(x => h('td', { text: zahl(x) }))),
    h('tr', {}, h('th', { text: 'y' }), [0, 1, 2, 3].map(x => h('td', { text: zahl(wert(d.m) * x + d.b) }))));
  const bildPunkte = d => (d.P ? { linien: [d], punkte: [d.P, d.Q] } : { linien: [d], punkte: [[0, d.b]] });
  const punkte = modus('punkte', {
    daten(level, rng) {
      if (level === 1) return { art: 'tab', m: rng.pick([...STEIGUNG[1], [4, 1], [-4, 1]]), b: rng.int(-4, 5) };
      const m = rng.pick(STEIGUNG[level === 2 ? 1 : 2]), b = rng.int(-3, 3), q = m[1];
      let a, c;
      do { a = rng.int(-4, 4); c = rng.int(-4, 4); } while (a >= c || a % q || c % q || Math.abs(wert(m) * a + b) > R || Math.abs(wert(m) * c + b) > R);
      return { art: 'pkt', m, b, P: [a, wert(m) * a + b], Q: [c, wert(m) * c + b] };
    },
    bau(d) {
      const v = { gl: gl(d.m, d.b), m: mtext(d.m), b: zahl(d.b) };
      if (d.P) Object.assign(v, { P: punkt(d.P), Q: punkt(d.Q), dy: zahl(d.Q[1] - d.P[1]), dx: zahl(d.Q[0] - d.P[0]), x: zahl(d.P[0]), y: zahl(d.P[1]) });
      return aufgabeVon('punkte', 'II', Object.assign(d, { v }), { prompt: T('punkte.p.' + d.art, v), solution: [mtext(d.m), zahl(d.b)],
        hints: [hinweis(1, 'punkte.h1.' + d.art), hinweis(2, 'punkte.h2.' + d.art, v, { show: true })] });
    },
    pruefe: (d, ans) => pruefeMB(Object.assign({}, d, { extra: extraPunkte(d) }), ans),
    render(stage, task) {
      const d = task.data;
      mount(stage, d.P ? [h('span', { text: 'P ' + d.v.P }), h('span', { text: 'Q ' + d.v.Q })] : tabelle(d));
    },
    input(entry, task, submit) { return eMB(entry, submit, task.solution); },
    applyHint(hi, task) { if (hi.stage === 2) cur.zeige(bildPunkte(task.data)); },
    afterOk(task) { cur.zeige(bildPunkte(task.data)); }
  });

  /* ---------- 4 wert: y zu x, x zu y, Nullstelle ---------- */
  const antwortWert = d => (d.art === 'y' ? [wert(d.m) * d.n + d.b, 1] : d.art === 'x' ? [d.n, 1] : bruch(-d.b * d.m[1], d.m[0]));
  function pruefeWert(d, ans) {
    const w = lies(ans), m = wert(d.m), soll = wert(antwortWert(d));
    if (isNaN(w)) return fail('SYNTAX');
    if (near(w, soll)) return { ok: true };
    if (d.art === 'y') return near(w, m * d.n) ? fail('B_VERGESSEN') : near(w, d.b * d.n + m) ? fail('VERTAUSCHT', 'w.VERTAUSCHT') : fail('WRONG', 'w.y');
    if (d.art === 'x') {
      const y = m * d.n + d.b;
      return near(w, m * y + d.b) ? fail('EINGESETZT') : near(w, y - d.b) ? fail('NICHT_GETEILT') : near(w, (y + d.b) / m) ? fail('VORZEICHEN', 'w.VORZEICHEN') : fail('WRONG', 'w.x');
    }
    return near(w, d.b) ? fail('YACHSE') : near(w, -soll) ? fail('VORZEICHEN', 'w.VORZEICHEN') : near(w, -d.b * m) ? fail('MAL_STATT_DURCH') : near(w, -d.b) ? fail('NICHT_GETEILT') : fail('WRONG', 'w.null');
  }
  const wertModus = modus('wert', {
    daten(level, rng) {
      if (level === 1) return { art: 'y', m: rng.pick([[-4, 1], [-3, 1], [-2, 1], [2, 1], [3, 1], [4, 1], [5, 1]]), b: rng.int(-6, 9), n: rng.pick([-4, -3, -2, 2, 3, 4, 5]) };
      if (level === 2) return { art: 'x', m: rng.pick([[-4, 1], [-3, 1], [-2, 1], [2, 1], [3, 1], [4, 1], [5, 1]]), b: rng.pick([-7, -5, -4, -3, -1, 1, 3, 4, 5, 7]), n: rng.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]) };
      const m = rng.pick([...STEIGUNG[1].filter(x => Math.abs(x[0]) > 1), ...STEIGUNG[2]]);
      return { art: 'null', m, b: rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]) };
    },
    bau(d) {
      const s = antwortWert(d), y = d.n !== undefined ? wert(d.m) * d.n + d.b : 0;
      const v = { gl: gl(d.m, d.b), m: mtext(d.m), b: zahl(d.b), x: zahl(d.n === undefined ? 0 : d.n), y: zahl(y), l: br(s[0], s[1]), rest: zahl(d.art === 'null' ? -d.b : y - d.b) };
      return aufgabeVon('wert', d.art === 'y' ? 'I' : 'II', Object.assign(d, { v }), { prompt: T('wert.p.' + d.art, v), solution: br(s[0], s[1]),
        hints: [hinweis(1, 'wert.h1.' + d.art, v), hinweis(2, 'wert.h2.' + d.art, v, { show: true })] });
    },
    pruefe: pruefeWert,
    brief: String,
    praise: task => T('wert.ok.' + task.data.art, task.data.v),
    render(stage, task) { mount(stage, h('span', { class: 's30-gl', text: task.data.v.gl })); },
    input(entry, task, submit) {
      const d = task.data;
      return d.art === 'y' ? eEine(entry, 'y =', '', 'y', submit, task.solution) : eEine(entry, 'x =', '', 'x', submit, task.solution);
    },
    applyHint() {},
    afterOk(task) { const d = task.data, x = wert(antwortWert(d)); if (d.art === 'null' && Math.abs(x) <= R && Math.abs(d.b) <= R) cur.zeige({ linien: [d], punkte: [[x, 0], [0, d.b]] }); }
  });

  /* ---------- 5 sache: Alltag ---------- */
  const SACHEN = {
    taxi: { b: [3, 4, 5], m: [2, 3], x: [4, 6, 8, 10, 12] },
    rad: { b: [2, 4, 5, 6], m: [2, 3, 4], x: [2, 3, 4, 5, 7] },
    sparen: { b: [20, 30, 45, 60], m: [5, 8, 10, 15], x: [4, 6, 8, 10, 12] },
    kerze: { b: [18, 20, 24, 30], m: [-2, -3], x: [2, 3, 4, 5] },
    tank: { b: [80, 90, 120, 150], m: [-5, -6, -10], x: [3, 4, 6, 8] }
  };
  const TARIFE = ['taxi', 'rad', 'sparen'];
  function sacheSoll(d) { return d.art === 'wert' ? d.m[0] * d.n + d.b : d.art === 'zeit' ? d.n : d.art === 'gleich' ? d.n : null; }
  function pruefeSache(d, ans) {
    const m = d.m[0];
    if (d.art === 'auf') {
      const w = [].concat(ans).map(lies);
      if (w.length !== 2 || w.some(isNaN)) return fail('SYNTAX');
      if (near(w[0], m) && near(w[1], d.b)) return { ok: true };
      if (near(w[0], d.b) && near(w[1], m)) return fail('VERTAUSCHT', 's.VERTAUSCHT');
      if (near(w[0], -m) && near(w[1], d.b)) return fail('VORZEICHEN', 's.VORZEICHEN');
      return fail('WRONG', 's.auf');
    }
    const w = lies(ans), soll = sacheSoll(d);
    if (isNaN(w)) return fail('SYNTAX');
    if (near(w, soll)) return { ok: true };
    if (d.art === 'wert') return near(w, m * d.n) ? fail('B_VERGESSEN', 's.B_VERGESSEN') : near(w, d.b * d.n + m) ? fail('VERTAUSCHT', 's.VERTAUSCHT') : fail('WRONG', 's.wert');
    if (d.art === 'zeit') {
      const y = m * d.n + d.b;
      return near(w, y / m) ? fail('B_VERGESSEN', 's.ABZIEHEN') : near(w, y - d.b) || near(w, d.b - y) ? fail('NICHT_GETEILT') : fail('WRONG', 's.zeit');
    }
    const diff = d.b2 - d.b;
    return near(w, diff) ? fail('NICHT_GETEILT', 's.DIFF') : near(w, diff / (m + d.m2)) ? fail('ADDIERT') : near(w, m * d.n + d.b) ? fail('PREIS_STATT_MENGE') : fail('WRONG', 's.gleich');
  }
  const sache = modus('sache', {
    daten(level, rng) {
      const ding = rng.pick(level === 3 ? TARIFE : Object.keys(SACHEN)), s = SACHEN[ding];
      const d = { ding, m: [rng.pick(s.m), 1], b: rng.pick(s.b) };
      if (level === 1) return Object.assign(d, { art: 'auf' });
      if (level === 2) return Object.assign(d, { art: rng.pick(['wert', 'zeit']), n: rng.pick(s.x.filter(x => d.m[0] * x + d.b > 0)) });
      // zweiter Tarif: höherer Grundbetrag, kleinerer Preis je Einheit, gleich bei n
      const n = rng.pick(s.x), m2 = rng.int(1, d.m[0] - 1);
      return Object.assign(d, { art: 'gleich', n, m2, b2: d.b + (d.m[0] - m2) * n });
    },
    bau(d) {
      const v = { b: d.b, m: Math.abs(d.m[0]), n: d.n, y: d.n === undefined ? 0 : d.m[0] * d.n + d.b, term: term(d.m, d.b), m2: d.m2, b2: d.b2, diff: d.b2 - d.b, dm: d.m2 ? d.m[0] - d.m2 : 0, rest: d.n === undefined ? 0 : d.m[0] * d.n };
      const solution = d.art === 'auf' ? [zahl(d.m[0]), zahl(d.b)] : zahl(sacheSoll(d));
      return aufgabeVon('sache', 'II', Object.assign(d, { v }), { prompt: T('sache.' + d.ding + '.' + d.art, v), solution,
        hints: [hinweis(1, 'sache.h1.' + d.art, v), hinweis(2, 'sache.h2.' + d.art, v, { show: true })] });
    },
    pruefe: pruefeSache,
    key: null,
    praise: task => T('sache.ok.' + task.data.art, task.data.v),
    render(stage, task) { const d = task.data; mount(stage, h('span', { class: 's30-frage', text: T('sache.' + d.ding + '.xy') })); },
    input(entry, task, submit) {
      const d = task.data;
      if (d.art === 'auf') return eMB(entry, submit, task.solution);
      return eEine(entry, d.art === 'wert' ? 'y =' : 'x =', '', d.art === 'wert' ? 'y' : 'x', submit, task.solution);
    },
    applyHint() {},
    afterOk() {}
  });
  sache.bau = (bau => function (d) { const t = bau.call(this, d); t.key += d.ding + d.m2; return t; })(sache.bau);

  /* ---------- 6 erzeugen: eine passende Gerade selbst angeben (viele richtige Antworten) ---------- */
  /** Bedingungen als [Fehlercode, erfüllt(m, b)] */
  function bedingungen(d) {
    const r = d.steigt ? 1 : -1, richtung = ['RICHTUNG', m => m * r > 0];
    if (d.art === 'achse') return [richtung, ['ACHSE', (m, b) => near(b, d.b)]];
    if (d.art === 'durch') return [richtung, ['PUNKT', (m, b) => near(m * d.P[0] + b, d.P[1])]];
    const m0 = wert(d.m);
    if (d.art === 'parallel') return [['NICHT_PARALLEL', m => near(m, m0)], ['IDENTISCH', (m, b) => !near(b, d.b)], ['LAGE', (m, b) => (d.oben ? b > d.b : b < d.b)]];
    if (d.art === 'kreuz') return [richtung, ['ACHSE', (m, b) => near(b, d.b)]];
    return [richtung, ['ACHSE', (m, b) => near(b, 0)], ['FLACHER', m => Math.abs(m) > Math.abs(m0)]];
  }
  function pruefeErzeugen(d, ans) {
    const w = [].concat(ans).map(lies);
    if (w.length !== 2 || w.some(isNaN)) return fail('SYNTAX');
    const offen = bedingungen(d).find(([, ok]) => !ok(w[0], w[1]));
    return offen ? fail(offen[0], 'e.' + offen[0]) : { ok: true };
  }
  /** eine Beispiellösung als [Steigung als Bruch, b] */
  function beispiel(d) {
    const r = d.steigt ? 1 : -1;
    if (d.art === 'achse') return [[r, 1], d.b];
    if (d.art === 'durch') return [[r, 1], d.P[1] - r * d.P[0]];
    if (d.art === 'parallel') return [d.m, d.b + (d.oben ? 2 : -2)];
    if (d.art === 'kreuz') return [[r, 1], d.b];
    return [[r * (Math.abs(d.m[0]) + d.m[1]), d.m[1]], 0];
  }
  /** die Gerade der Antwort mit den Vorgaben zeichnen, so weit sie in den Ausschnitt passt */
  function bildErzeugen(d, m, b) {
    const linien = d.m ? [{ m: d.m, b: d.b, farbe: '#6b7378', dash: true }] : [];
    if (m !== undefined && isFinite(m) && isFinite(b)) linien.push({ m: [m, 1], b });
    const punkte = d.P ? [d.P] : d.art === 'achse' ? [[0, d.b]] : [];
    return { linien, punkte };
  }
  const erzeugen = modus('erzeugen', {
    daten(level, rng) {
      const steigt = rng.chance(0.5);
      if (level === 1) return { art: 'achse', steigt, b: rng.int(-4, 4) };
      if (level === 2) return { art: 'durch', steigt, P: [rng.pick([-3, -2, -1, 1, 2, 3]), rng.int(-4, 4)] };
      const art = rng.pick(['parallel', 'kreuz', 'steiler']), m = rng.pick([...STEIGUNG[1], ...STEIGUNG[2]]), b = rng.pick([-2, -1, 1, 2]);
      if (art === 'parallel') return { art, m, b, oben: rng.chance(0.5) };
      return { art, m, b, steigt: art === 'kreuz' ? m[0] < 0 : steigt };
    },
    bau(d) {
      const bsp = beispiel(d);
      const v = { b: zahl(d.b === undefined ? 0 : d.b), was: T(d.steigt ? 'w.steigt' : 'w.faellt'), P: d.P ? punkt(d.P) : '', g: d.m ? gl(d.m, d.b) : '', m: d.m ? mtext(d.m) : '', seite: T(d.oben ? 'w.oben' : 'w.unten'), bsp: gl(bsp[0], bsp[1]),
        x: d.P ? zahl(d.P[0]) : '', y: d.P ? zahl(d.P[1]) : '' };
      const t = aufgabeVon('erzeugen', 'III', Object.assign(d, { v }), { prompt: T('erzeugen.p.' + d.art, v), solution: [mtext(bsp[0]), zahl(bsp[1])],
        hints: [hinweis(1, 'erzeugen.h1.' + d.art, v), hinweis(2, 'erzeugen.h2.' + d.art, v, { show: true })] });
      t.key += [d.steigt, d.oben].join('');
      return t;
    },
    pruefe: pruefeErzeugen,
    render(stage, task) { mount(stage, task.data.m ? h('span', { class: 's30-gl', text: 'g: ' + task.data.v.g }) : null, bildErzeugen(task.data)); },
    input(entry, task, submit) {
      const d = task.data, mat = cur;
      const zeichne = w => mat.zeige(bildErzeugen(d, lies(w[0]), lies(w[1])));
      const api = eMB(entry, w => { zeichne(w); submit(w); }, task.solution), sol = api.solution;
      api.solution = () => { sol(); zeichne(task.solution); };
      return api;
    },
    applyHint() {},
    afterOk() {}
  });

  /* ---------- Erklärung ---------- */
  const BSP = [{ m: [2, 1], b: 1 }, { m: [2, 1], b: 1 }, { m: [-1, 2], b: 2 }, { m: [-1, 2], b: 2 }];
  const bildErk = i => {
    const l = BSP[i];
    return i === 0 ? { linien: [l], punkte: [[0, l.b]] } : i === 3 ? { linien: [l], punkte: zweiPunkte(l.m, l.b) } : { linien: [l], punkte: [[0, l.b]], dreieck: l };
  };

  LA.app = {
    modes: { ablesen, zeichnen, punkte, wert: wertModus, sache, erzeugen },
    explanations: {
      geraden: {
        steps: () => ['achse', 'steigung', 'fallen', 'zeichnen'].map((id, i) => Object.assign({ id, text: T('erk.' + id) }, i === 1 ? { ask: { q: T('erk.q'), options: [{ label: '3', ok: true }, { label: '1/3' }, { label: '4' }], yes: T('erk.yes'), no: T('erk.no') } } : {})),
        mount(stage) {
          const box = h('div', { class: 's30-graph s30-erk' }), kopf = h('div', { class: 's30-kopf' });
          stage.append(h('div', { class: 's30-mat' }, kopf, box));
          return { show(step, i) { kopf.textContent = gl(BSP[i].m, BSP[i].b); box.replaceChildren(koord(bildErk(i))); } };
        }
      }
    },
    _test: { term, termUm, br, wert, zweiPunkte, antwortWert, bedingungen, beispiel, sacheSoll }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
