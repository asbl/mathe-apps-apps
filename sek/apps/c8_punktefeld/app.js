/* C8 Punktefeld: Zerlegen und Ergänzen – Malaufgaben Einer · Zehner-Einer am Punktefeld.
   Übungsformen: zerlegen (Linie ziehen, Teilprodukte addieren) · ergaenzen (Feld zur Zehnerzahl ergänzen,
   Überschuss abziehen) · waehlen (Rechenweg frei wählen, nur das Ergebnis wird eingetippt).
   Das Feld ist das Material: die Linie und der rechte Rand lassen sich ziehen (Maus, Finger, Pfeiltasten)
   oder mit Knöpfen verschieben. Die Rechenzeilen lesen immer den aktuellen Zustand des Feldes. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v);
  const h = (...a) => LA.h(...a);
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs || {}) if (attrs[k] != null) el.setAttribute(k, attrs[k]); return el; };
  const res = (ok, errorCode, extra) => Object.assign(ok ? { ok: true } : (errorCode ? { ok: false, errorCode } : { ok: false }), extra);
  const hint = (stage, key, vars, action) => ({ stage, text: T(key, vars), action: action || {} });
  /** Fehlschlag mit kurzer, konkreter Rückmeldung schon beim ersten Mal (check.tip): key oder 'c8.tip.<code>' */
  const fail = (code, v, key, extra) => res(false, code || undefined, Object.assign({ tip: T(key || 'c8.tip.' + code, v) }, extra));
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);

  /* ---------- Aufgaben ---------- */
  const RANGE = { 1: [12, 19], 2: [21, 49], 3: [51, 99] };
  const ceil10 = n => Math.ceil(n / 10) * 10;
  const factor = (lp, rng) => rng.int(3, lp === 'F' ? 6 : 9);
  /** Alle Größen einer Aufgabe a · n: Zehner/Einer (Zerlegen) und Nachbar-Zehnerzahl (Ergänzen) */
  function vars(a, n) {
    const t = n - n % 10, e = n % 10, m = ceil10(n), k = m - n;
    return { a, n, p: a * n, t, e, pt: a * t, pe: a * e, m, k, pm: a * m, pk: a * k, sp: k === 1 ? T('c8.spalte') : T('c8.spalten') };
  }
  /** Zerlegen: Einer nicht 0; im Profil F höchstens 6 Einer */
  function genZerlegen(level, lp, rng) {
    const [lo, hi] = RANGE[level] || RANGE[1];
    for (;;) { const n = rng.int(lo, hi); if (n % 10 === 0 || (lp === 'F' && n % 10 > 6)) continue; return vars(factor(lp, rng), n); }
  }
  /** Ergänzen: Einer 8 oder 9 – eine oder zwei Spalten zu viel */
  function genErgaenzen(level, lp, rng) {
    const [lo, hi] = RANGE[level] || RANGE[1];
    for (;;) { const n = rng.int(lo, hi); if (n % 10 < 8) continue; return vars(factor(lp, rng), n); }
  }
  /** Wählen: Einer 1, 2 (Zerlegen ist geschickt) oder 8, 9 (Ergänzen ist geschickt) */
  function genWaehlen(level, lp, rng) {
    const [lo, hi] = RANGE[level] || RANGE[2];
    for (;;) {
      const n = rng.int(lo, hi), e = n % 10;
      if (![1, 2, 8, 9].includes(e)) continue;
      return Object.assign(vars(factor(lp, rng), n), { best: e <= 2 ? 'zerlegen' : 'ergaenzen' });
    }
  }

  /* ---------- Feld ---------- */
  // Spaltenraster wie im Heft: kleine Lücke nach je 5, größere nach je 10 Spalten.
  const S = 10, R = 3.3, G5 = 2.5, G10 = 4.5, PADL = 16, PADT = 16, PADB = 6;
  const colX = c => PADL + c * S + Math.floor(c / 5) * G5 + Math.floor(c / 10) * G10;              // linke Kante der Spalte c
  const bound = b => (b <= 0 ? colX(0) - G5 / 2 : (colX(b - 1) + S + colX(b)) / 2);                 // Grenze vor Spalte b

  let cur = null;
  /** Arbeitsbereich: Feld, Knöpfe, Rechenzeilen. tools: { cut, ext } – welche Griffe es gibt;
      tools.view: nur zeigen (Erklärung) – keine Griffe, kein Ziehen, die laufende Aufgabe (cur) bleibt unberührt */
  function mount(stage, task, tools) {
    const d = task.data, maxCols = tools.ext ? d.m : d.n;
    const wrap = h('div', { class: 'pf-mat' }), left = h('div', { class: 'pf-left' });
    stage.append(wrap);
    const st = { cut: 0, ext: 0 };
    const W = colX(maxCols) + PADL / 2, H = PADT + d.a * S + PADB;
    const svg = sv('svg', tools.view ? { class: 'pf-field is-view', viewBox: '0 0 ' + W + ' ' + H, role: 'img', style: '--pf-cols:' + maxCols }
      : { class: 'pf-field', viewBox: '0 0 ' + W + ' ' + H, role: 'slider', tabindex: '0', 'aria-valuemin': '0', style: '--pf-cols:' + maxCols });
    const dots = [];
    svg.append(Object.assign(sv('text', { x: PADL / 2 - 1, y: PADT + d.a * S / 2 + 3, class: 'pf-side' }), { textContent: String(d.a) }));
    for (let c = 0; c < maxCols; c++) for (let r = 0; r < d.a; r++) {
      const dot = sv('circle', { cx: colX(c) + S / 2, cy: PADT + r * S + S / 2, r: R });
      dots.push([c, dot, r]); svg.append(dot);
    }
    const labels = sv('g', { class: 'pf-labels' }), line = sv('line', { class: 'pf-cutline', y1: PADT - 4, y2: H - 2 }),
      knob = sv('circle', { class: 'pf-knob', r: 5, cy: PADT - 6 }), extLine = sv('line', { class: 'pf-extline', y1: PADT - 2, y2: H - 2 }),
      extKnob = sv('rect', { class: 'pf-knob pf-extknob', width: 8, height: 12, rx: 2, y: PADT + d.a * S / 2 - 6 });
    svg.append(labels, line, knob, extLine, extKnob);
    const rows = [0, 1, 2].map(() => h('span', { class: 'pf-term' })), targets = [0, 1, 2].map(() => h('span', { class: 'pf-slot' }));
    const calc = tools.calc ? h('div', { class: 'pf-calc' }, rows.map((row, i) => h('div', { class: 'pf-row' + (i === 2 ? ' pf-total' : '') }, row, targets[i]))) : null;
    const note = h('p', { class: 'pf-note', 'aria-live': 'polite' });
    const bar = h('div', { class: 'pf-tools' });
    const btn = (label, aria, fn) => h('button', { type: 'button', class: 'btn pf-btn', text: label, 'aria-label': aria, onclick: fn });
    if (tools.cut) bar.append(h('span', { class: 'pf-group' }, h('span', { class: 'pf-glabel', text: T('pf.cut') }),
      [['− 10', -10], ['− 1', -1], ['+ 1', 1], ['+ 10', 10]].map(([l, dx]) => btn(l, T('pf.cut') + ' ' + l, () => setCut(st.cut ? st.cut + dx : (dx > 0 ? dx : 0))))));
    if (tools.ext) bar.append(h('span', { class: 'pf-group' }, h('span', { class: 'pf-glabel', text: T('pf.ext') }),
      [['− 1', -1], ['+ 1', 1]].map(([l, dx]) => btn(l, T('pf.ext') + ' ' + l, () => setExt(st.ext + dx)))));
    left.append(svg, bar);
    wrap.append(left);
    if (calc) wrap.append(calc);
    wrap.append(note);

    const text = (x, y, s, cls) => { const el = sv('text', { x, y, class: cls || '' }); el.textContent = s; return el; };
    const mid = (b0, b1) => (bound(b0) + bound(b1)) / 2;
    function draw() {
      const x = st.cut, y = d.n - x, k = st.ext, m = d.n + k;
      for (const [c, dot, r] of dots) {
        let cls = 'pf-dot';
        if (c >= d.n) cls = c < m ? 'pf-dot pf-more' : 'pf-dot pf-ghost';
        else if (x) cls += c < x ? ' pf-l' : ' pf-r';
        const mk = me.mark && me.mark(c, r);                                     // Erklärung: einzelne Punkte hervorheben
        cls += mk ? ' pf-' + mk : '';
        const was = (dot.getAttribute('class') || '').replace(' pf-new', '');
        dot.setAttribute('class', cls + (me.pulse && was !== cls ? ' pf-new' : ''));   // Erklärung: Geändertes kurz pulsen lassen
      }
      labels.replaceChildren();
      if (x) { labels.append(text(mid(0, x), PADT - 5, String(x)), text(mid(x, d.n), PADT - 5, String(y))); }
      else labels.append(text(mid(0, d.n), PADT - 5, String(d.n)));
      if (k) labels.append(text(mid(d.n, m), PADT - 5, '+' + k, 'pf-moretext'));
      line.style.display = knob.style.display = x ? '' : 'none';
      if (x) { line.setAttribute('x1', bound(x)); line.setAttribute('x2', bound(x)); knob.setAttribute('cx', bound(x)); }
      extLine.style.display = extKnob.style.display = tools.ext ? '' : 'none';
      if (tools.ext) { const bx = bound(m); extLine.setAttribute('x1', bx); extLine.setAttribute('x2', bx); extKnob.setAttribute('x', bx - 4); }
      const state = (x ? T('c8.aria.cut', { x, y }) : '') + (k ? T('c8.aria.ext', { k, m }) : '');
      svg.setAttribute('aria-label', T('c8.aria', { a: d.a, n: d.n, state }));
      if (!tools.view) {
        svg.setAttribute('aria-valuenow', String(tools.cut && !k ? x : k));
        svg.setAttribute('aria-valuemax', String(tools.cut && !k ? d.n - 1 : d.m - d.n));
      }
      if (calc) {
        const q = '?';
        if (tools.mode === 'zerlegen') {
          rows[0].textContent = d.a + ' · ' + (x || q) + ' ='; rows[1].textContent = d.a + ' · ' + (x ? y : q) + ' =';
          rows[2].textContent = d.a + ' · ' + d.n + ' =';
        } else {
          rows[0].textContent = d.a + ' · ' + (k ? m : q) + ' ='; rows[1].textContent = T('pf.more') + ': ' + d.a + ' · ' + (k || q) + ' =';
          rows[2].textContent = d.a + ' · ' + d.n + ' =';
        }
      }
      if (!tools.view) LA.app.field = { cut: x, ext: k, x, y: x ? y : 0, m };
    }
    function setCut(v) { if (me.locked) return; st.cut = Math.max(0, Math.min(d.n - 1, v)); if (st.cut) st.ext = 0; note.textContent = ''; draw(); }
    function setExt(v) { if (me.locked) return; st.ext = Math.max(0, Math.min(maxCols - d.n, v)); if (st.ext) st.cut = 0; note.textContent = ''; draw(); }
    const me = { wrap, st, draw, bar, note, targets, rows, task, setCut, setExt, locked: false, mark: null };
    if (tools.view) { bar.hidden = true; draw(); return me; }
    // Ziehen: die Position wird auf die nächste Spaltengrenze gerundet.
    const toView = e => { const r = svg.getBoundingClientRect(); return (e.clientX - r.left) * (W / r.width); };
    const nearest = (vx, from, to) => { let best = from; for (let b = from; b <= to; b++) if (Math.abs(bound(b) - vx) < Math.abs(bound(best) - vx)) best = b; return best; };
    let drag = null;
    const apply = e => { const vx = toView(e); if (drag === 'cut') setCut(nearest(vx, 1, d.n - 1)); else setExt(nearest(vx, d.n, maxCols) - d.n); };
    svg.addEventListener('pointerdown', e => {
      if (me.locked) return;
      const vx = toView(e);
      drag = !tools.cut ? 'ext' : !tools.ext ? 'cut' : (vx > bound(d.n) - S * 0.6 ? 'ext' : 'cut');
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
      apply(e); e.preventDefault();
    });
    svg.addEventListener('pointermove', e => { if (drag) apply(e); });
    const stop = () => { drag = null; };
    svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
    svg.addEventListener('keydown', e => {
      const dx = { ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 }[e.key];
      if (!dx) return;
      e.preventDefault();
      if (tools.cut && !(tools.ext && st.ext)) setCut((st.cut || (dx > 0 ? 0 : 1)) + dx); else setExt(st.ext + dx);
    });
    cur = me;
    draw();
    return cur;
  }
  /** Drei Lücken mit Ziffernblock, an die Rechenzeilen gesetzt */
  function cellInput(entry, submit) {
    const tpl = [['_'], ['_'], ['_']]; tpl.maxLen = 4;
    const api = LA.inputs.slots(entry, 3, rows => submit(rows.map(r => r[0])), null, tpl), box = entry.querySelector('.slots');
    [...box.querySelectorAll('.slot')].forEach((s, i) => cur.targets[i].replaceChildren(s));
    box.hidden = true;
    const sol = api.solution;
    api.solution = t => sol([t.solution.v]);
    api.mark = k => { cur.wrap.classList.remove('fb-ok', 'fb-again'); if (k) cur.wrap.classList.add('fb-' + k); };
    return api;
  }
  const lock = () => { cur.locked = true; cur.bar.hidden = true; cur.draw(); };
  function show(a, task) {
    if (a.cut != null) { cur.locked = false; cur.setCut(a.cut); }
    if (a.ext != null) { cur.locked = false; cur.setExt(a.ext); }
    if (a.show) lock();
    // Im Beispiel („So geht es“) gibt es keine Eingabe: die Lösung steht in den Feldern der Rechnung
    const v = task && task.solution && task.solution.v;
    if (a.show && v) cur.targets.forEach((el, i) => { if (!el.firstChild && v[i] != null) el.append(h('span', { class: 'pf-filled', text: String(v[i]) })); });
  }

  /* =====================================================================================================
     1  Zerlegen (AB I): Linie ziehen, beide Teile multiplizieren, zusammenzählen
     ===================================================================================================== */
  const zerlegen = {
    generate(level, lp, rng) {
      const v = genZerlegen(level, lp, rng);
      return { key: 'ze' + v.a + 'x' + v.n, prompt: T('ze.p', v), data: v, answerType: 'component', solution: { v: [v.pt, v.pe, v.p], x: v.t },
        hints: [hint(1, 'ze.h1', v, { cut: v.t }), hint(2, 'ze.h2', v, { cut: v.t, show: true })], meta: { ab: 'I', competence: 'zerlegen' } };
    },
    check(task, ans) {
      const d = task.data, [p1, p2, sum] = (ans && ans.v) || [], x = ans && ans.x;
      if (!(x > 0 && x < d.n)) return res(false);
      const y = d.n - x, okP = p1 === d.a * x && p2 === d.a * y;
      if (okP && sum === d.p) return { ok: true, praise: T(x % 10 === 0 ? 'ze.ok.zehn' : 'ze.ok', { a: d.a, n: d.n, x, y, px: p1, py: p2, p: d.p }) };
      const v = { a: d.a, x, y, p1, p2 };
      if (sum === d.a * x + y || sum === x + d.a * y || p1 === x || p2 === y) return fail('TEILPRODUKT_FEHLT', v);
      return okP ? fail(null, v, 'c8.tip.SUMME') : fail('TEILPRODUKT_FALSCH', v);
    },
    brief: ans => (ans && ans.v ? 'Linie ' + ans.x + ': ' + ans.v[0] + ' + ' + ans.v[1] + ' = ' + ans.v[2] : String(ans)),
    solve: task => task.solution,
    label: task => task.data.a + ' · ' + task.data.n + ' zerlegen',
    praise: task => T('ze.ok.zehn', Object.assign({ x: task.data.t, y: task.data.e }, task.data)),
    render(stage, task) { mount(stage, task, { cut: true, calc: true, mode: 'zerlegen' }); },
    input(entry, task, submit) {
      return cellInput(entry, vals => {
        if (!cur.st.cut) { cur.note.textContent = T('pf.note.cut'); return; }      // Hinweis statt „falsch“: erst zerlegen
        submit({ v: vals, x: cur.st.cut });
      });
    },
    applyHint(hi, task) { show(hi.action || {}, task); },
    afterOk: lock,
    resultText: resultText('zerlegen')
  };

  /* =====================================================================================================
     2  Ergänzen (AB I): Feld bis zur Zehnerzahl ergänzen, den Überschuss (Spalten · Reihen) abziehen
     ===================================================================================================== */
  const ergaenzen = {
    generate(level, lp, rng) {
      const v = genErgaenzen(level, lp, rng);
      return { key: 'er' + v.a + 'x' + v.n, prompt: T('er.p', v), data: v, answerType: 'component', solution: { v: [v.pm, v.pk, v.p], e: v.k },
        hints: [hint(1, 'er.h1', v, { ext: v.k }), hint(2, 'er.h2', v, { ext: v.k, show: true })], meta: { ab: 'I', competence: 'ergaenzen' } };
    },
    check(task, ans) {
      const d = task.data, [pm, pk, r] = (ans && ans.v) || [], e = ans && ans.e;
      if (!(e > 0)) return res(false);
      const m = d.n + e, okP = pm === d.a * m && pk === d.a * e;
      if (okP && r === d.p) return { ok: true, praise: T('er.ok', { a: d.a, n: d.n, m, k: e, pm, pk, p: d.p }) };
      const v = { a: d.a, m, k: e, pm, pk, sp: T(e === 1 ? 'c8.spalte' : 'c8.spalten') };
      if (r === d.a * m - e || pk === e) return fail('NUR_SPALTEN_ABGEZOGEN', v);
      if (r === d.a * m + d.a * e) return fail('PLUS_STATT_MINUS', v);
      return okP ? fail(null, v, 'c8.tip.SUMME_E') : fail('TEILPRODUKT_FALSCH', v, 'c8.tip.TEILE_E');
    },
    brief: ans => (ans && ans.v ? '+' + ans.e + ' Spalten: ' + ans.v[0] + ' − ' + ans.v[1] + ' = ' + ans.v[2] : String(ans)),
    solve: task => task.solution,
    label: task => task.data.a + ' · ' + task.data.n + ' ergänzen',
    praise: task => T('er.ok', task.data),
    render(stage, task) { mount(stage, task, { ext: true, calc: true, mode: 'ergaenzen' }); },
    input(entry, task, submit) {
      return cellInput(entry, vals => {
        if (!cur.st.ext) { cur.note.textContent = T('pf.note.ext'); return; }
        submit({ v: vals, e: cur.st.ext });
      });
    },
    applyHint(hi, task) { show(hi.action || {}, task); },
    afterOk: lock,
    resultText: resultText('ergaenzen')
  };

  /* =====================================================================================================
     3  Zerlegen oder ergänzen? (AB II): beide Griffe, nur das Ergebnis; der gewählte Weg wird beobachtet
     ===================================================================================================== */
  const WAY = st => (st.cut ? 'zerlegen' : st.ext ? 'ergaenzen' : 'kopf');
  const waehlen = {
    generate(level, lp, rng) {
      const v = genWaehlen(level, lp, rng), tip = T('wa.tip.' + v.best, v);
      return { key: 'wa' + v.a + 'x' + v.n, prompt: T('wa.p', v), data: v, answerType: 'number', solution: v.p, maxLen: 4,
        hints: [hint(1, 'wa.h1', { tip }, v.best === 'zerlegen' ? { cut: v.t } : { ext: v.k }),
          hint(2, 'wa.h2.' + v.best, v, v.best === 'zerlegen' ? { cut: v.t, show: true } : { ext: v.k, show: true })],
        meta: { ab: 'II', competence: 'waehlen' } };
    },
    collect: ans => (ans && typeof ans === 'object' ? ans : { n: Number(ans), cut: cur ? cur.st.cut : 0, ext: cur ? cur.st.ext : 0 }),
    check(task, ans) {
      const d = task.data, a = typeof ans === 'object' ? ans : { n: Number(ans), cut: 0, ext: 0 }, way = WAY(a);
      const obs = [{ zerlegen: 'WEG_ZERLEGT', ergaenzen: 'WEG_ERGAENZT', kopf: 'WEG_OHNE_FELD' }[way]];
      if (a.n === d.p) return { ok: true, obs, praise: T('wa.ok.' + way, d) };
      if (a.n === d.pm - d.k) return fail('NUR_SPALTEN_ABGEZOGEN', d, null, { obs });
      if (a.n === d.pm + d.pk) return fail('PLUS_STATT_MINUS', d, null, { obs });
      if (a.n === d.pt + d.e) return fail('TEILPRODUKT_FEHLT', d, null, { obs });
      return res(false, undefined, { obs });
    },
    brief: ans => (ans && typeof ans === 'object' ? ans.n + ' (' + (ans.cut ? 'zerlegt bei ' + ans.cut : ans.ext ? 'ergänzt um ' + ans.ext : 'ohne Feld') + ')' : String(ans)),
    solve: task => ({ n: task.solution, cut: task.data.best === 'zerlegen' ? task.data.t : 0, ext: task.data.best === 'ergaenzen' ? task.data.k : 0 }),
    label: task => task.data.a + ' · ' + task.data.n + ' frei',
    praise: task => T('wa.ok.' + task.data.best, task.data),
    render(stage, task) { mount(stage, task, { cut: true, ext: true, calc: false }); },
    applyHint(hi, task) { show(hi.action || {}, task); },
    afterOk: lock,
    resultText: resultText('waehlen')
  };

  /* =====================================================================================================
     Erklärungen (core/erweiterungen/erklaerung.js): dasselbe Feld, nur zum Zeigen, Schritt für Schritt.
     Beispiel 9 · 18 wie im Selbstdiagnosebogen (Klasse 5, Nr. 2). Ein Schritt: { id?, text, cut, ext, rows, mark }
       rows  sichtbare Rechenzeilen mit Ergebnis (Werte oder null = noch offen); mark(c, r, d) → 'pick' | 'gone' | null
     ===================================================================================================== */
  const EX = Object.assign(vars(9, 18), { pk_rest: 9 * 2 - 2 });   // übrig bleibende Punkte, wenn nur {k} statt {k} Spalten abgezogen wird
  /** Erklärung als Feld + Rechnung; jeder Schritt stellt seinen Zustand vollständig her (auch beim Zurückblättern). */
  function explainMount(mode, tools) {
    return (stage, ctx) => {
      const me = mount(stage, { data: EX }, Object.assign({ calc: true, mode, view: true }, tools));
      me.wrap.classList.add('pf-explain');
      let shown = 0, started = false;
      return {
        show(step) {
          me.mark = step.mark ? (c, r) => step.mark(c, r, EX) : null;
          me.st.cut = step.cut || 0; me.st.ext = step.ext || 0;
          me.pulse = started;
          me.draw();
          const vals = step.rows || [];
          me.rows.forEach((row, i) => { row.parentNode.hidden = i >= vals.length; row.parentNode.classList.toggle('pf-new', started && i >= shown && i < vals.length); });
          me.targets.forEach((el, i) => el.replaceChildren(vals[i] != null ? h('span', { class: 'pf-filled', text: String(vals[i]) }) : h('span', { class: 'pf-open', text: '?' })));
          shown = vals.length; started = true;
        }
      };
    };
  }
  const T9 = k => T(k, EX);
  const ergaenzenSteps = () => {
    const extra = (c, r, d) => c >= d.n && c < d.m;
    return [
      { id: 'start', text: T9('erk.er.1') },
      { id: 'nachbar', text: T9('erk.er.2'), ext: EX.k, rows: [EX.pm] },
      { id: 'zuviel', text: T9('erk.er.3'), ext: EX.k, rows: [EX.pm] },
      { id: 'falle', text: T9('erk.er.4'), ask: { q: T9('erk.er.q4'), options: [{ label: '0' }, { label: String(EX.pk_rest), ok: true }, { label: String(EX.pk) }], yes: T9('erk.er.y4'), no: T9('erk.er.n4') }, ext: EX.k, rows: [EX.pm], mark: (c, r, d) => (extra(c, r, d) && r === 0 ? 'gone' : null) },
      { id: 'spalten', text: T9('erk.er.5'), ext: EX.k, rows: [EX.pm, EX.pk], mark: (c, r, d) => (extra(c, r, d) ? 'gone' : null) },
      { id: 'minus', text: T9('erk.er.6'), ext: EX.k, rows: [EX.pm, EX.pk, EX.p], mark: (c, r, d) => (extra(c, r, d) ? 'gone' : null) },
      { id: 'merke', text: T9('erk.er.7'), ext: EX.k, rows: [EX.pm, EX.pk, EX.p], mark: (c, r, d) => (extra(c, r, d) ? 'gone' : null) }
    ];
  };
  const zerlegenSteps = () => {
    const right = (c, r, d) => c >= d.t && c < d.n;
    return [
      { id: 'start', text: T9('erk.ze.1') },
      { id: 'linie', text: T9('erk.ze.2'), cut: EX.t },
      { id: 'links', text: T9('erk.ze.3'), cut: EX.t, rows: [EX.pt] },
      { id: 'falle', text: T9('erk.ze.4'), ask: { q: T9('erk.ze.q4'), options: [{ label: '1' }, { label: String(EX.a), ok: true }, { label: String(EX.t) }], yes: T9('erk.ze.y4'), no: T9('erk.ze.n4') }, cut: EX.t, rows: [EX.pt], mark: (c, r, d) => (right(c, r, d) && r === 0 ? 'pick' : null) },
      { id: 'rechts', text: T9('erk.ze.5'), cut: EX.t, rows: [EX.pt, EX.pe], mark: (c, r, d) => (right(c, r, d) ? 'pick' : null) },
      { id: 'summe', text: T9('erk.ze.6'), cut: EX.t, rows: [EX.pt, EX.pe, EX.p] },
      { id: 'merke', text: T9('erk.ze.7'), cut: EX.t, rows: [EX.pt, EX.pe, EX.p] }
    ];
  };
  const explanations = {
    zerlegen: { steps: zerlegenSteps, mount: explainMount('zerlegen', { cut: true }) },
    ergaenzen: { steps: ergaenzenSteps, mount: explainMount('ergaenzen', { ext: true }) }
  };

  LA.app = { modes: { zerlegen, ergaenzen, waehlen }, explanations, vars, genZerlegen, genErgaenzen, genWaehlen, bound, colX };
})(typeof globalThis !== 'undefined' ? globalThis : this);
