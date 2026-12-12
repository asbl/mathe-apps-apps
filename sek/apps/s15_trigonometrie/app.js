/* S15 Trigonometrie (Klasse 10): sin, cos und tan im rechtwinkligen Dreieck.
   Übungsformen: verhaeltnis (welches Verhältnis ist GK:HYP / AK:HYP / GK:AK) · wert (Werte an 30°, 45°, 60°)
   · seite (Seite aus Winkel + einer Seite, auf 1 Nachkommastelle) · winkel (α aus zwei Katheten, auf volle Grad).
   Dreieck immer: rechter Winkel bei C, α bei B, a = Gegenkathete (AC), b = Ankathete (CB), c = Hypotenuse (AB). */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v);
  const h = (...a) => LA.h(...a);
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs || {}) el.setAttribute(k, attrs[k]); return el; };
  const res = (ok, errorCode, extra) => Object.assign(ok ? { ok: true } : (errorCode ? { ok: false, errorCode } : { ok: false }), extra);
  const hint = (stage, key, vars, action) => ({ stage, text: T(key, vars), action: action || {} });
  const fail = (code, key, v, extra) => res(false, code || undefined, Object.assign({ tip: T(key, v) }, extra));
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const rad = w => w * D2R, deg = r => r * R2D;
  const r1 = x => Math.round(x * 10) / 10;                 // auf 1 Nachkommastelle
  const fmt = x => LA.fmt(x);
  const DEZ = x => String(Math.round(x * 10) / 10).replace('.', ',');

  /* ---------- Dreieck: alle Seiten aus Winkel + einer Seite ---------- */
  function seiten(winkel, gegeben, wert) {
    const s = Math.sin(rad(winkel)), c = Math.cos(rad(winkel)), t = Math.tan(rad(winkel));
    if (gegeben === 'c') return { a: wert * s, b: wert * c, c: wert };
    if (gegeben === 'a') return { a: wert, b: wert / t, c: wert / s };
    return { a: wert * t, b: wert, c: wert / c };
  }
  const NAEHER = { a: 'die Gegenkathete', b: 'die Ankathete', c: 'die Hypotenuse' };
  /** welche Winkelfunktion braucht man, um von `gegeben` zu `ziel` zu kommen */
  function funkVonBis(gegeben, ziel) {
    if (gegeben === ziel) return null;
    if (gegeben === 'c') return ziel === 'a' ? 'sin' : 'cos';
    if (gegeben === 'a') return ziel === 'c' ? 'sin' : 'tan';
    return ziel === 'c' ? 'cos' : 'tan';
  }
  const VERHAELTNIS = { sin: 'GK : HYP', cos: 'AK : HYP', tan: 'GK : AK' };

  /* ---------- Darstellung: rechtwinkliges Dreieck ---------- */
  let cur = null;
  function mount(stage) {
    const wrap = h('div', { class: 's15-mat' });
    stage.append(wrap);
    cur = { wrap, stage };
    return cur;
  }
  /** Dreieck zeichnen; label = {a, b, c} als Text (oder '?'), winkel = α in Grad (0 = ausblenden) */
  function dreieck(label, winkel) {
    const W = 220, H = 150, x0 = 30, y0 = 120, bx = 180, ax = 30, ay = 30;   // C=(x0,y0), B=(bx,y0), A=(ax,ay)
    const svg = sv('svg', { class: 's15-tri', viewBox: '0 0 ' + W + ' ' + H, role: 'img',
      'aria-label': 'Rechtwinkliges Dreieck, rechter Winkel bei C, Winkel α bei B' });
    svg.append(sv('polygon', { points: `${x0},${y0} ${bx},${y0} ${ax},${ay}`, class: 's15-flaeche' }));
    svg.append(sv('polyline', { points: `${x0},${y0} ${x0 + 14},${y0} ${x0 + 14},${y0 - 14}`, class: 's15-recht' }));
    if (winkel) {
      const arcR = 24, aB = Math.atan2(y0 - ay, bx - ax);
      svg.append(sv('path', { d: `M ${bx + arcR * Math.cos(Math.PI)},${y0} A ${arcR} ${arcR} 0 0 0 ${bx + arcR * Math.cos(Math.PI - rad(winkel))},${y0 - arcR * Math.sin(rad(winkel))}`, class: 's15-bogen' }));
    }
    const lbl = (x, y, text, cls) => { const t = sv('text', { x, y, class: cls || 's15-lbl' }); t.textContent = text; svg.append(t); };
    lbl((x0 + bx) / 2, y0 + 16, 'b = ' + (label.b || '?'));
    lbl(x0 - 34, (y0 + ay) / 2 + 4, 'a = ' + (label.a || '?'));
    lbl((x0 + bx) / 2 + 30, (y0 + ay) / 2 - 8, 'c = ' + (label.c || '?'));
    if (winkel) lbl(bx - 14, y0 - 10, 'α = ' + winkel + '°', 's15-winkel');
    lbl(x0 - 12, y0 + 14, 'C', 's15-ecke'); lbl(bx + 6, y0 + 4, 'B', 's15-ecke'); lbl(ax - 12, ay - 4, 'A', 's15-ecke');
    return svg;
  }
  const big = text => h('div', { class: 's15-term', text });

  /* =====================================================================================================
     1  Welches Verhältnis? (sin/cos/tan erkennen)
     ===================================================================================================== */
  const verhaeltnis = {
    generate(level, lp, rng) {
      let a, b;
      if (level === 1) { const trip = rng.pick([[3, 4], [5, 12], [6, 8], [8, 15]]); a = trip[0]; b = trip[1]; }
      else { a = rng.int(2, 9); b = rng.int(2, 12); }
      const c = Math.hypot(a, b);
      const paar = rng.pick([['a', 'c'], ['b', 'c'], ['a', 'b']]);       // [Zähler, Nenner]
      const loesung = paar[0] === 'a' && paar[1] === 'c' ? 'sin' : paar[0] === 'b' && paar[1] === 'c' ? 'cos' : 'tan';
      const promptKey = paar[0] === 'a' && paar[1] === 'c' ? 'vh.p' : paar[0] === 'b' ? 'vh.p2' : 'vh.p3';
      const quot = paar[0] + ' : ' + paar[1];
      const v = { a: DEZ(a), b: DEZ(b), c: DEZ(c), gk: DEZ(a), ak: DEZ(b), hyp: DEZ(c),
                  quot, Loesung: T('s15.' + loesung) + ' α', was: VERHAELTNIS[loesung] };
      const choices = ['sin', 'cos', 'tan'].map(f => ({ value: f, label: T('s15.' + f) }));
      return { key: 'vh' + paar.join('') + a + 'x' + b, prompt: T(promptKey, v), data: Object.assign({ paar, loesung }, v),
        answerType: 'choice', choices, solution: loesung,
        hints: [hint(1, 'vh.h1', {}), hint(2, 'vh.h2', v)], meta: { ab: 'II', competence: 'verhaeltnis' } };
    },
    check(task, ans) {
      if (ans === task.solution) return res(true);
      return fail(ans === 'tan' ? 'GK_AK_VERWECHSELT' : 'SIN_COS_VERWECHSELT', 's15.tip.VERHAELTNIS');
    },
    label: task => task.data.quot,
    praise: task => T('vh.ok', task.data),
    render(stage, task) {
      mount(stage);
      const d = task.data;
      cur.wrap.append(dreieck({ a: d.a, b: d.b, c: d.c }, 0), big(d.quot + ' = ?'));
    },
    applyHint(hi, task) { if (hi.stage === 2) cur.wrap.querySelector('.s15-term').textContent = task.data.quot + ' = ' + T('s15.' + task.solution) + ' α'; },
    resultText: resultText('verhaeltnis')
  };

  /* =====================================================================================================
     2  Wert von sin, cos, tan an 30°, 45°, 60°
     ===================================================================================================== */
  const WERTE = { 'sin|30': '1/2', 'cos|30': '√3/2', 'tan|30': '√3/3', 'sin|45': '√2/2', 'cos|45': '√2/2', 'tan|45': '1', 'sin|60': '√3/2', 'cos|60': '1/2', 'tan|60': '√3' };
  const ERKLAER = { 'sin|30': 'sin 30° = 1/2', 'cos|30': 'cos 30° = √3/2', 'tan|30': 'tan 30° = √3/3', 'sin|45': 'sin 45° = cos 45° = √2/2', 'cos|45': 'cos 45° = √2/2', 'tan|45': 'tan 45° = 1', 'sin|60': 'sin 60° = √3/2', 'cos|60': 'cos 60° = 1/2', 'tan|60': 'tan 60° = √3' };
  const wert = {
    generate(level, lp, rng) {
      const key = rng.pick(Object.keys(WERTE)), [f, w] = key.split('|');
      const antwort = WERTE[key];
      const options = [antwort];
      const rest = Object.values(WERTE).filter(x => x !== antwort);
      while (options.length < 4) { const d = rng.pick(rest); if (!options.includes(d)) options.push(d); }
      if (rng.chance(0.5)) options.reverse();
      const v = { funktion: T('s15.' + f), winkel: w, erklaerung: ERKLAER[key] };
      return { key: 'we' + key, prompt: T('we.p', v), data: Object.assign({ f, w, antwort }, v),
        answerType: 'choice', choices: options.map(x => ({ value: x, label: x })), solution: antwort,
        hints: [hint(1, 'we.h1', v), hint(2, 'we.h2', v)], meta: { ab: 'II', competence: 'wert' } };
    },
    check(task, ans) {
      if (ans === task.solution) return res(true);
      const d = task.data;
      return fail('WERT_VERWECHSELT', 's15.tip.WERT_VERWECHSELT',
        { funktion: T('s15.' + d.f), winkel: d.w, antwort: ans, erklaerung: ERKLAER[d.f + '|' + d.w] });
    },
    label: task => task.data.f + ' ' + task.data.w + '°',
    praise: task => T('we.ok', Object.assign({ funktion: T('s15.' + task.data.f), winkel: task.data.w, wert: task.solution }, task.data)),
    render(stage, task) { mount(stage); cur.wrap.append(big(T('s15.' + task.data.f) + ' ' + task.data.w + '° = ?')); },
    resultText: resultText('wert')
  };

  /* =====================================================================================================
     3  Seite berechnen: Winkel + eine Seite -> andere Seite (1 Nachkommastelle)
     ===================================================================================================== */
  const seite = {
    generate(level, lp, rng) {
      const winkel = level === 1 ? rng.pick([30, 45, 60]) : rng.int(20, 70);
      const gegeben = rng.pick(['a', 'b', 'c']);
      const ziel = rng.pick(['a', 'b', 'c'].filter(x => x !== gegeben));
      const wertG = level === 1 ? rng.pick([3, 4, 5, 6, 8, 10, 12]) : rng.int(3, 15);
      const s = seiten(winkel, gegeben, wertG);
      const exakt = s[ziel], ergebnis = r1(exakt);
      const braucht = funkVonBis(gegeben, ziel);                  // 'sin' | 'cos' | 'tan'
      const v = {
        winkel, gegeben, ziel, wertG, wert: fmt(wertG),
        gegebenText: NAEHER[gegeben], zielText: NAEHER[ziel],
        wasBrauchen: T('s15.' + braucht),
        a: DEZ(s.a), b: DEZ(s.b), c: DEZ(s.c),
        ergebnis: DEZ(ergebnis), exakt: DEZ(exakt),
        weg: `${T('s15.' + braucht)} ${winkel}° = ${VERHAELTNIS[braucht]}; ${ziel} ≈ ${DEZ(exakt)} cm`
      };
      return { key: 'se' + winkel + gegeben + ziel + wertG, prompt: T('se.p', v),
        data: Object.assign({}, v, { winkel, gegeben, ziel, wertG, exakt, ergebnis, braucht, s: { a: s.a, b: s.b, c: s.c } }),
        answerType: 'number', solution: ergebnis, maxLen: 6,
        hints: [hint(1, 'se.h1', v), hint(2, 'se.h2', v)], meta: { ab: 'II', competence: 'seite' } };
    },
    check(task, ans) {
      const d = task.data, x = Number(String(ans).replace(',', '.'));   // Dezimalkomma; LA.unfmt würde Punkte als Tausender entfernen
      if (!isFinite(x)) return fail(null, 's15.tip.SEITE', d);
      if (Math.abs(x - d.ergebnis) <= 0.051) return res(true);
      const alts = { a: r1(d.s.a), b: r1(d.s.b), c: r1(d.s.c) };
      if (d.braucht === 'sin' && Math.abs(x - alts.b) <= 0.15) return fail('SIN_COS_VERWECHSELT', 's15.tip.SIN_COS_VERWECHSELT', d);
      if (d.braucht === 'tan' && Math.abs(x - alts.c) <= 0.15) return fail('HYP_VERGESSEN', 's15.tip.HYP_VERGESSEN', Object.assign({ was: T('s15.hyp') }, d));
      if (Math.abs(x - alts[d.ziel === 'a' ? 'b' : d.ziel === 'b' ? 'a' : 'a']) <= 0.15) return fail('GK_AK_VERWECHSELT', 's15.tip.GK_AK_VERWECHSELT', d);
      if (Math.abs(x - d.exakt) <= 0.5) return fail('RUNDUNG_FALSCH', 's15.tip.RUNDUNG_FALSCH', Object.assign({ ergebnis: DEZ(d.ergebnis) }, d));
      return fail(null, 's15.tip.SEITE', d);
    },
    label: task => 'α=' + task.data.winkel + '°, ' + task.data.gegeben + '=' + task.data.wertG,
    praise: task => T('se.ok', task.data),
    render(stage, task) {
      mount(stage);
      const d = task.data, label = { a: DEZ(d.s.a), b: DEZ(d.s.b), c: DEZ(d.s.c) };
      label[d.ziel] = '?';
      label[d.gegeben] = fmt(d.wertG);
      cur.wrap.append(dreieck(label, d.winkel), big(d.gegebenText + ' = ' + fmt(d.wertG) + ' cm'));
    },
    resultText: resultText('seite')
  };

  /* =====================================================================================================
     4  Winkel berechnen: zwei Katheten -> α (volle Grad)
     ===================================================================================================== */
  const winkel = {
    generate(level, lp, rng) {
      let a = level === 1 ? rng.pick([3, 4, 6, 8]) : rng.int(2, 9);
      let b = level === 1 ? rng.pick([3, 4, 6, 8, 12]) : rng.int(2, 12);
      if (a === b) b = level === 1 ? 3 : rng.int(2, 12);
      const degs = deg(Math.atan2(a, b)), ergebnis = Math.round(degs);
      const v = { a: fmt(a), b: fmt(b), quotient: DEZ(a / b), ergebnis, exakt: DEZ(r1(degs)) };
      return { key: 'wi' + a + 'x' + b, prompt: T('wi.p', v), data: Object.assign({ a, b, degs, ergebnis }, v),
        answerType: 'number', solution: ergebnis, maxLen: 3,
        hints: [hint(1, 'wi.h1', v), hint(2, 'wi.h2', v)], meta: { ab: 'II', competence: 'winkel' } };
    },
    check(task, ans) {
      const d = task.data, x = Number(String(ans).replace(',', '.'));
      if (!isFinite(x)) return fail(null, 's15.tip.WINKEL', d);
      if (x === d.ergebnis) return res(true);
      if (Math.abs(x - Math.round(90 - d.degs)) <= 1) return fail('WINKEL_VERWECHSELT', 's15.tip.WINKEL_VERWECHSELT', d);
      if (Math.abs(x - d.degs) <= 0.5) return fail('GRAD_VERGESSEN', 's15.tip.GRAD_VERGESSEN', Object.assign({ ergebnis: d.ergebnis }, d));
      return fail(null, 's15.tip.WINKEL', d);
    },
    label: task => 'a=' + task.data.a + ', b=' + task.data.b,
    praise: task => T('wi.ok', task.data),
    render(stage, task) {
      mount(stage);
      const d = task.data;
      cur.wrap.append(dreieck({ a: fmt(d.a), b: fmt(d.b), c: '?' }, 0), big('a = ' + fmt(d.a) + ' cm, b = ' + fmt(d.b) + ' cm'));
    },
    resultText: resultText('winkel')
  };

  LA.app = { modes: { verhaeltnis, wert, seite, winkel }, seiten, funkVonBis, WERTE };
})(typeof globalThis !== 'undefined' ? globalThis : this);
