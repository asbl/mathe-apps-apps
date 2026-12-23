/* S15 Trigonometrie (Klasse 10): sin, cos und tan im rechtwinkligen Dreieck.
   Übungsformen: verhaeltnis (welches Verhältnis ist GK:HYP / AK:HYP / GK:AK) · wert (Werte an 30°, 45°, 60°)
   · seite (Seite aus Winkel + einer Seite, auf 1 Nachkommastelle) · winkel (α aus zwei Katheten, auf volle Grad).
   Dreieck immer: rechter Winkel bei C, α bei A, a = Gegenkathete (BC), b = Ankathete (AC), c = Hypotenuse (AB). */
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
  const nah = (x, y) => Math.abs(x - y) <= 0.06;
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
  const BRUCH = { sin: ['a', 'c'], cos: ['b', 'c'], tan: ['a', 'b'] };                     // [Zähler, Nenner]
  const FUNK = { sin: w => Math.sin(rad(w)), cos: w => Math.cos(rad(w)), tan: w => Math.tan(rad(w)) };

  /* ---------- Darstellung: rechtwinkliges Dreieck ---------- */
  let cur = null;
  function mount(stage) {
    const wrap = h('div', { class: 's15-mat' });
    stage.append(wrap);
    cur = { wrap, stage };
    return cur;
  }
  /** Dreieck zeichnen, α bei A im richtigen Größenverhältnis (sehr spitze Winkel etwas geöffnet, damit die Schrift passt).
      label = {a, b, c} als Text (fehlt der Eintrag, steht nur der Seitenname da), winkel = Beschriftung von α */
  function dreieck(label, grad, winkel) {
    const w = rad(Math.min(68, Math.max(22, grad))), k = Math.min(190 / Math.cos(w), 135 / Math.sin(w));
    const b = k * Math.cos(w), a = k * Math.sin(w), ax = 30, y0 = 165, cx = ax + b, by = y0 - a, R = 34;
    const svg = sv('svg', { class: 's15-tri', viewBox: '0 0 320 200', role: 'img', 'aria-label': T('s15.bild') });
    const g = sv('g', { transform: 'translate(' + (190 - b) / 2 + ' 0)' });
    svg.append(g);
    g.append(sv('polygon', { points: `${ax},${y0} ${cx},${y0} ${cx},${by}`, class: 's15-flaeche' }));
    g.append(sv('polyline', { points: `${cx - 14},${y0} ${cx - 14},${y0 - 14} ${cx},${y0 - 14}`, class: 's15-recht' }));
    g.append(sv('path', { d: `M ${ax + R},${y0} A ${R} ${R} 0 0 0 ${ax + R * Math.cos(w)},${y0 - R * Math.sin(w)}`, class: 's15-bogen' }));
    const lbl = (x, y, text, cls, anker) => { const el = sv('text', { x, y, class: cls, 'text-anchor': anker || 'middle' }); el.textContent = text; g.append(el); };
    const name = s => s + (label[s] ? ' = ' + label[s] : '');
    lbl(ax + b / 2, y0 + 20, name('b'), 's15-lbl');
    lbl(cx + 8, y0 - a / 2 + 5, name('a'), 's15-lbl', 'start');
    lbl(ax + b / 2 - 8, y0 - a / 2 - 8, name('c'), 's15-lbl', 'end');
    const ab = 9 / Math.sin(w / 2) > 24 ? 46 : 21;                                          // flacher Winkel: α hinter den Bogen
    lbl(ax + ab * Math.cos(w / 2), y0 - ab * Math.sin(w / 2) + 5, 'α', 's15-winkel');
    lbl(ax - 12, y0 + 12, 'A', 's15-ecke'); lbl(cx + 10, y0 + 14, 'C', 's15-ecke'); lbl(cx + 8, by - 2, 'B', 's15-ecke');
    if (winkel) lbl(ax - 24, 22, 'α = ' + winkel, 's15-winkel', 'start');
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
      const quot = paar[0] + '\u00a0:\u00a0' + paar[1];
      const v = { za: a, zb: b, a: DEZ(a), b: DEZ(b), c: DEZ(c), gk: DEZ(a), ak: DEZ(b), hyp: DEZ(c),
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
      cur.wrap.append(dreieck({ a: d.a, b: d.b, c: d.c }, deg(Math.atan2(d.za, d.zb))), big(d.quot + ' = ?'));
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
      const v = { funktion: f, winkel: w, erklaerung: ERKLAER[key] };
      return { key: 'we' + key, prompt: T('we.p', v), data: Object.assign({ f, w, antwort }, v),
        answerType: 'choice', choices: rng.shuffle(options).map(x => ({ value: x, label: x })), solution: antwort,
        hints: [hint(1, 'we.h1', v), hint(2, 'we.h2', v)], meta: { ab: 'II', competence: 'wert' } };
    },
    check(task, ans) {
      if (ans === task.solution) return res(true);
      const d = task.data;
      return fail('WERT_VERWECHSELT', 's15.tip.WERT_VERWECHSELT',
        { funktion: d.f, winkel: d.w, antwort: ans, erklaerung: ERKLAER[d.f + '|' + d.w] });
    },
    label: task => task.data.f + ' ' + task.data.w + '°',
    praise: task => T('we.ok', Object.assign({ wert: task.solution }, task.data)),
    render(stage, task) { mount(stage); cur.wrap.append(big(task.data.f + ' ' + task.data.w + '° = ?')); },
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
      const [zaehler, nenner] = BRUCH[braucht];
      const rechnung = `${ziel} = ${fmt(wertG)} ${ziel === zaehler ? '·' : ':'} ${braucht} ${winkel}°`;
      const v = {
        winkel, gegeben, ziel, wertG, wert: fmt(wertG),
        gegebenText: NAEHER[gegeben], zielText: NAEHER[ziel],
        wasBrauchen: T('s15.' + braucht),
        a: DEZ(s.a), b: DEZ(s.b), c: DEZ(s.c),
        ergebnis: DEZ(ergebnis), exakt: DEZ(exakt),
        weg: `${braucht} ${winkel}° = ${zaehler} : ${nenner}, also ${rechnung}`
      };
      return { key: 'se' + winkel + gegeben + ziel + wertG, prompt: T('se.p', v),
        data: Object.assign({}, v, { winkel, gegeben, ziel, wertG, exakt, ergebnis, braucht, s: { a: s.a, b: s.b, c: s.c } }),
        answerType: 'number', solution: ergebnis, comma: true, maxLen: 6,
        hints: [hint(1, 'se.h1', v), hint(2, 'se.h2', v)], meta: { ab: 'II', competence: 'seite' } };
    },
    check(task, ans) {
      const d = task.data, x = Number(String(ans).replace(',', '.'));   // Dezimalkomma; LA.unfmt würde Punkte als Tausender entfernen
      if (!isFinite(x)) return fail(null, 's15.tip.SEITE', d);
      if (Math.abs(x - d.ergebnis) <= 0.051) return res(true);
      // Ergebnis mit der falschen Winkelfunktion (gleiche Rechenart wie im richtigen Weg)
      const mal = d.ziel === BRUCH[d.braucht][0], mit = f => (mal ? d.wertG * FUNK[f](d.winkel) : d.wertG / FUNK[f](d.winkel));
      if (d.braucht !== 'tan' && nah(x, mit(d.braucht === 'sin' ? 'cos' : 'sin'))) return fail('SIN_COS_VERWECHSELT', 's15.tip.SIN_COS_VERWECHSELT', d);
      if (d.braucht === 'tan' && nah(x, d.wertG * d.wertG / d.exakt)) return fail('GK_AK_VERWECHSELT', 's15.tip.GK_AK_VERWECHSELT', d);
      if (d.braucht === 'tan' && ['sin', 'cos'].some(f => nah(x, d.wertG * FUNK[f](d.winkel)) || nah(x, d.wertG / FUNK[f](d.winkel)))) return fail('HYP_VERGESSEN', 's15.tip.HYP_VERGESSEN', d);
      if (Math.abs(x - d.exakt) <= 0.5) return fail('RUNDUNG_FALSCH', 's15.tip.RUNDUNG_FALSCH', Object.assign({ ergebnis: DEZ(d.ergebnis) }, d));
      return fail(null, 's15.tip.SEITE', d);
    },
    label: task => 'α=' + task.data.winkel + '°, ' + task.data.gegeben + '=' + task.data.wertG,
    praise: task => T('se.ok', task.data),
    render(stage, task) {
      mount(stage);
      const d = task.data, label = { [d.ziel]: '?', [d.gegeben]: fmt(d.wertG) + ' cm' };        // dritte Seite ohne Länge: sonst ginge es ohne Winkelfunktion
      cur.wrap.append(dreieck(label, d.winkel, d.winkel + '°'), big(d.ziel + ' = ?'));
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
      const v = { a: fmt(a), b: fmt(b), quotient: fmt(a) + ' : ' + fmt(b), ergebnis, exakt: DEZ(r1(degs)) };
      return { key: 'wi' + a + 'x' + b, prompt: T('wi.p', v), data: Object.assign({ a, b, degs, ergebnis }, v),
        answerType: 'number', solution: ergebnis, maxLen: 3,
        hints: [hint(1, 'wi.h1', v), hint(2, 'wi.h2', v)], meta: { ab: 'II', competence: 'winkel' } };
    },
    check(task, ans) {
      const d = task.data, x = Number(String(ans).replace(',', '.'));
      if (!isFinite(x)) return fail(null, 's15.tip.WINKEL', d);
      if (x === d.ergebnis) return res(true);
      if (Math.abs(x - Math.round(90 - d.degs)) <= 1) return fail('WINKEL_VERWECHSELT', 's15.tip.WINKEL_VERWECHSELT', d);
      if (x === Math.round(rad(d.degs))) return fail('GRAD_VERGESSEN', 's15.tip.GRAD_VERGESSEN', Object.assign({ ergebnis: d.ergebnis }, d));
      if (Math.abs(x - d.degs) <= 1.5) return fail('RUNDUNG_FALSCH', 's15.tip.RUNDUNG_GRAD', d);
      return fail(null, 's15.tip.WINKEL', d);
    },
    label: task => 'a=' + task.data.a + ', b=' + task.data.b,
    praise: task => T('wi.ok', task.data),
    render(stage, task) {
      mount(stage);
      const d = task.data;
      cur.wrap.append(dreieck({ a: fmt(d.a) + ' cm', b: fmt(d.b) + ' cm' }, d.degs), big('α = ?'));
    },
    resultText: resultText('winkel')
  };

  LA.app = { modes: { verhaeltnis, wert, seite, winkel }, seiten, funkVonBis, WERTE };
})(typeof globalThis !== 'undefined' ? globalThis : this);
