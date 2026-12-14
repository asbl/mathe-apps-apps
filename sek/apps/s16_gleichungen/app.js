/* S16 Gleichungen lösen (Klasse 9/10) – Prototyp für das Modul „algebra“ (Compute Engine, vendoriert).
   Atomare Übungseinheiten:
   - umformen: eine einzelne Umformung wählen (mit CE auf Äquivalenz geprüft, genau eine richtige Option)
   - schrittfolge: mehrschrittige Umformungskette (jede Stufe eine Wahl), zum Schluss x eingeben
   - linear: lineare Gleichung lösen (Textfeld-Eingabe, CE-Prüfung)
   - quadratisch: quadratische Gleichung lösen (zwei Lösungen)
   - aequivalent: äquivalente Gleichung erkennen (Choice)
   Erklärungen: LA.app.explanations („umformen“) laut Manifest „erklaerungen“. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v);
  const h = (...a) => LA.h(...a);
  const res = (ok, errorCode, extra) => Object.assign(ok ? { ok: true } : (errorCode ? { ok: false, errorCode } : { ok: false }), extra);
  const hint = (stage, key, vars, action) => ({ stage, text: T(key, vars), action: action || {} });
  const fail = (code, key, v, extra) => res(false, code || undefined, Object.assign({}, key ? { tip: T(key, v) } : {}, extra));
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);
  const MINUS = '−';
  const A = () => LA.algebra;

  /* ---------- Anzeige ---------- */
  const sup = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
  function termHtml(coef, v, pow) {
    let s = '';
    const c = Math.abs(coef);
    if (v) {
      if (c !== 1 || pow === 0) s += c;
      s += v + (pow > 1 ? '<sup>' + (sup[pow] || pow) + '</sup>' : '');
    } else s += c;
    return s;
  }
  function fracHtml(p, q) { return '<span class="frac"><span>' + p + '</span><span>' + q + '</span></span>'; }
  function eqHtml(lhs, rhs) { return '<span class="eq-l">' + lhs + '</span> <span class="eq-op">=</span> <span class="eq-r">' + rhs + '</span>'; }
  /** LaTeX-Gleichung als Anzeige-HTML (für die Kette/Erklärung) */
  function eqDisplay(latex) {
    const [l, r] = String(latex).split('=');
    return eqHtml(prettySide(l), prettySide(r));
  }
  function prettySide(s) {
    return String(s)
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, (_, p, q) => fracHtml(p, q))
      .replace(/\^(\d)/g, (_, n) => '<sup>' + (sup[n] || n) + '</sup>')
      .replace(/(-?\d*)\*?x/g, (m, c) => termHtml(c === '' || c === '-' ? (c === '-' ? -1 : 1) : parseInt(c, 10), 'x', 1))
      .replace(/-/g, MINUS);
  }
  /** „3x+5=14“ hübsch als Text */
  function prettyEq(s) {
    return String(s)
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2')
      .replace(/-/g, MINUS)
      .replace(/\^(\d)/g, (_, n) => sup[n] || ('^' + n));
  }
  function fmtNum(n) {
    const r = Math.round(n * 1e9) / 1e9;
    return String(r).replace('.', ',');
  }

  /* ---------- Antworten auswerten ---------- */
  function numOf(expr) {
    try {
      const v = expr.evaluate(), j = v.json;
      if (typeof j === 'number') return j;
      if (Array.isArray(j) && j[0] === 'Rational' && typeof j[1] === 'number') return j[1] / j[2];
    } catch (e) { /* unten NaN */ }
    return NaN;
  }
  function extractValue(ans) {
    const s = String(ans == null ? '' : ans).replace(/\u2212/g, '-').trim();
    if (!s) return null;
    const p = A().parse(s);
    if (!p.ok) return null;
    if (p.expr.head === 'Equal') {
      const sol = A().solve(s, 'x');
      if (!sol.ok || !sol.solutions.length) return NaN;
      return sol.solutions[0].num;
    }
    if (p.expr.isNumber) return numOf(p.expr);
    const v = numOf(p.expr);
    return isNaN(v) ? NaN : v;
  }
  /** alle Zahlen aus einer Antwort; „±4“ wird zu -4 und 4 erweitert */
  function extractNumbers(ans) {
    let s = String(ans == null ? '' : ans).replace(/\u2212/g, '-').replace(/\s+/g, '');
    const out = [];
    const pm = s.match(/[+\u00b1]\s*(-?\d+(?:[.,]\d+)?)/g) || [];
    for (const m of pm) {
      const v = parseFloat(m.replace(/[+±\s]/g, '').replace(',', '.'));
      out.push(-v, v);
      s = s.replace(m, ' ');
    }
    const re = /-?\d+(?:[.,]\d+)?/g;
    let m;
    while ((m = re.exec(s))) out.push(parseFloat(m[0].replace(',', '.')));
    return out;
  }
  const setEqual = (want, got) => {
    const w = want.map(r => Math.round(r * 1e9) / 1e9).sort((x, y) => x - y);
    const g = got.map(r => Math.round(r * 1e9) / 1e9).sort((x, y) => x - y);
    return w.length === g.length && w.every((v, i) => Math.abs(v - g[i]) < 1e-9);
  };

  let cur = null;
  function mount(stage) { const wrap = h('div', { class: 's16-mat' }); stage.append(wrap); cur = { wrap }; return cur; }
  function showSolution() {
    if (cur && cur.task) cur.wrap.append(h('div', { class: 's16-sol', html: cur.task.data.solutionHtml }));
  }

  function textInput(entry, submit, task) {
    const box = h('div', { class: 's16-input' });
    const inp = h('input', { type: 'text', class: 's16-field', autocomplete: 'off', spellcheck: 'false',
      'aria-label': T('s16.input.label'), placeholder: task.data.placeholder });
    const btn = h('button', { type: 'button', class: 'btn btn-primary btn-go', onclick: () => submit(inp.value) });
    LA.symLabel(btn, T('input.done'), 'check');
    box.append(inp, btn);
    entry.append(box);
    inp.focus();
    return {
      mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); },
      retry: () => inp.focus(),
      solution: tk => { inp.value = tk.data.solutionText; },
      lock: () => { btn.hidden = true; inp.disabled = true; }
    };
  }

  /* =====================================================================================================
     1  umformen – atomare Einheit: eine Umformung wählen (CE prüft Äquivalenz)
     ===================================================================================================== */
  function genUmformen(level, rng) {
    let orig, next, distract;
    if (level === 1) {                       // ax + b = c  ->  ax = c − b
      const x = rng.int(1, 9), a = rng.int(2, 9), b = rng.int(1, 15), c = a * x + b;
      orig = a + 'x+' + b + '=' + c;
      next = a + 'x=' + (c - b);
      distract = [a + 'x=' + (c + b), a + 'x=' + (b - c), (a + 1) + 'x=' + (c - b)];
    } else if (level === 2) {                // ax = c  ->  x = c/a
      const x = rng.int(1, 9), a = rng.int(2, 9), c = a * x;
      orig = a + 'x=' + c;
      next = 'x=' + x;
      distract = ['x=' + c, 'x=' + (c + a), a + 'x=' + x];
    } else if (level === 3) {                // a(x+b) = c  ->  ax + ab = c (Klammer auflösen)
      const x = rng.int(1, 9), a = rng.int(2, 6), b = rng.int(1, 9), c = a * (x + b);
      orig = a + '(x+' + b + ')=' + c;
      next = a + 'x+' + (a * b) + '=' + c;
      distract = [a + 'x-' + (a * b) + '=' + c, a + 'x+' + b + '=' + c, 'x+' + b + '=' + c];
    } else {                                  // ax + b = cx + d  ->  ax = cx + (d − b) (b weg)
      const x = rng.int(1, 9), a = rng.int(3, 9), c = rng.int(1, a - 1), b = rng.int(-9, 9), d = a * x + b - c * x;
      orig = a + 'x' + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c + 'x' + (d < 0 ? '-' : '+') + Math.abs(d);
      const nb = d - b;
      next = a + 'x=' + c + 'x' + (nb < 0 ? '-' : '+') + Math.abs(nb);
      distract = [a + 'x=' + c + 'x' + (nb < 0 ? '+' : '-') + Math.abs(nb), (a + 1) + 'x' + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c + 'x' + (d < 0 ? '-' : '+') + Math.abs(d), a + 'x=' + (c + 1) + 'x' + (nb < 0 ? '-' : '+') + Math.abs(nb)];
    }
    const opts = [next];
    for (const cand of rng.shuffle(distract)) {
      if (opts.length >= 4) break;
      if (!A().equivalent(cand, orig) && !opts.some(o => A().equivalent(o, cand))) opts.push(cand);
    }
    while (opts.length < 3) opts.push(orig + '+0=0');
    const choices = rng.shuffle(opts).map(s => ({ value: s, label: prettyEq(s) }));
    const solution = choices.find(ch => A().equivalent(ch.value, orig)).value;
    return { orig, next, choices, solution };
  }

  const umformen = {
    generate(level, lp, rng) {
      const d = genUmformen(level, rng);
      return {
        key: 'um' + d.orig.replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('um.p', { gleichung: prettyEq(d.orig) }),
        data: { orig: d.orig, solution: d.solution, solutionText: prettyEq(d.solution), choices: d.choices, placeholder: '' },
        answerType: 'choice', choices: d.choices, solution: d.solution,
        hints: [hint(1, 'um.h1', { gleichung: prettyEq(d.orig) }), hint(2, 'um.h2', { loesung: prettyEq(d.solution) }, { show: true })],
        meta: { ab: 'I', competence: 'umformen' }
      };
    },
    check(task, ans) {
      if (ans === task.solution) return { ok: true, praise: T('um.ok', { loesung: prettyEq(task.solution) }) };
      return fail('WRONG', 'um.tip.WRONG', { loesung: prettyEq(task.solution) });
    },
    label: task => task.data.orig,
    praise: task => T('um.ok', { loesung: prettyEq(task.solution) }),
    render(stage, task) { mount(stage); cur.task = task; cur.wrap.append(h('div', { class: 'eq', html: eqDisplay(task.data.orig) })); },
    applyHint(hi, task) { if (hi.stage === 2 && cur) showSolution(); },
    resultText: resultText('umformen')
  };

  /* =====================================================================================================
     2  schrittfolge – mehrschrittig: Kette von Umformungen, zum Schluss x eingeben
     ===================================================================================================== */
  function genKette(level, rng) {
    const x = rng.int(1, 9);
    if (level === 1) {                        // ax + b = c: zwei Schritte
      const a = rng.int(2, 9), b = rng.int(1, 15), c = a * x + b;
      return { chain: [a + 'x+' + b + '=' + c, a + 'x=' + (c - b), 'x=' + x], x };
    }
    if (level === 2) {                       // a(x+b) = c: drei Schritte
      const a = rng.int(2, 6), b = rng.int(1, 9), c = a * (x + b);
      return { chain: [a + '(x+' + b + ')=' + c, a + 'x+' + (a * b) + '=' + c, a + 'x=' + (c - a * b), 'x=' + x], x };
    }
    // ax + b = cx + d: vier Schritte
    const a = rng.int(3, 9), c = rng.int(1, a - 1), b = rng.int(-9, 9), d = a * x + b - c * x;
    const j = n => (n < 0 ? '-' + Math.abs(n) : '+' + n);   // Vorzeichen zum Anhängen an einen Term
    const orig = a + 'x' + j(b) + '=' + c + 'x' + j(d);
    const s1 = a + 'x=' + c + 'x' + j(d - b);                // b weg: ax = cx + (d − b)
    const s2 = (a - c) + 'x' + j(b) + '=' + d;                // cx rüber: (a−c)x + b = d
    const s3 = (a - c) + 'x=' + (d - b);                     // b rüber: (a−c)x = d − b
    return { chain: [orig, s1, s2, s3, 'x=' + x], x };
  }
  /** Ablenkungs-Optionen für einen Schritt: nicht äquivalent zur aktuellen Gleichung */
  function distractors(curEq, next, rng) {
    const out = [];
    const cands = [next + '+1=0', next.replace('=', '=+'), curEq + '+0=0'];
    for (const cand of rng.shuffle(cands)) {
      if (out.length >= 2) break;
      if (!A().equivalent(cand, curEq) && cand !== next && !out.includes(cand)) out.push(cand);
    }
    let i = 1;
    while (out.length < 2) { const cand = next + '+' + i + '=0'; if (!A().equivalent(cand, curEq) && !out.includes(cand)) out.push(cand); i++; }
    return out;
  }

  const schrittfolge = {
    generate(level, lp, rng) {
      const d = genKette(level, rng);
      const v = { anzahl: d.chain.length - 1, x: fmtNum(d.x) };
      return {
        key: 'sf' + d.chain[0].replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('sf.p', v),
        data: Object.assign({}, d, {
          solutionText: 'x = ' + fmtNum(d.x), solutionHtml: 'x = ' + fmtNum(d.x),
          placeholder: 'x = …'
        }),
        answerType: 'text', solution: d.x,
        hints: [hint(1, 'sf.h1', v), hint(2, 'sf.h2', Object.assign({}, v, { kette: d.chain.map(prettyEq).join('  →  ') }), { show: true })],
        meta: { ab: 'II', competence: 'schrittfolge' }
      };
    },
    check(task, ans) {
      const val = extractValue(ans);
      if (val === null || isNaN(val)) return fail('SYNTAX', 's16.tip.SYNTAX');
      if (Math.abs(val - task.data.x) < 1e-9) return { ok: true, praise: T('sf.ok', { x: fmtNum(task.data.x) }) };
      if (Math.abs(val + task.data.x) < 1e-9) return fail('WRONG', 's16.tip.VORZEICHEN', { x: fmtNum(task.data.x) });
      return fail('WRONG', 's16.tip.WRONG', { x: fmtNum(task.data.x) });
    },
    brief: ans => String(ans),
    label: task => prettyEq(task.data.chain[0]),
    praise: task => T('sf.ok', { x: fmtNum(task.data.x) }),
    render(stage, task) { mount(stage); cur.task = task; },
    input(entry, task, submit) {
      const d = task.data;
      const box = h('div', { class: 's16-chain' });
      const eqEl = h('div', { class: 'eq', html: eqDisplay(d.chain[0]) });
      const optBox = h('div', { class: 's16-opts' });
      const msg = h('div', { class: 's16-chain-msg', role: 'status' });
      box.append(eqEl, optBox, msg);
      entry.append(box);
      let step = 0, done = false, rng = LA.rng.mulberry32(task.key.length * 7 + step);
      function renderStep() {
        eqEl.innerHTML = eqDisplay(d.chain[step]);
        optBox.replaceChildren();
        msg.textContent = T('sf.schritt', { nr: step + 1, anzahl: d.chain.length - 1 });
        const next = d.chain[step + 1];
        const opts = [next].concat(distractors(d.chain[step], next, rng));
        for (const o of opts) {
          const b = h('button', { type: 'button', class: 'btn s16-opt', text: prettyEq(o), onclick: () => {
            if (done) return;
            if (A().equivalent(o, d.chain[step])) {
              step++;
              if (step >= d.chain.length - 1) { finish(); } else renderStep();
            } else {
              b.classList.add('fb-again');
              msg.textContent = T('sf.tip.WRONG', { aktuell: prettyEq(d.chain[step]) });
            }
          } });
          optBox.append(b);
        }
      }
      function finish() {
        done = true;
        eqEl.innerHTML = eqDisplay(d.chain[d.chain.length - 1]);
        optBox.replaceChildren();
        msg.textContent = T('sf.jetzt_x');
        const inp = h('input', { type: 'text', class: 's16-field', autocomplete: 'off', spellcheck: 'false',
          'aria-label': T('s16.input.label'), placeholder: d.placeholder });
        const btn = h('button', { type: 'button', class: 'btn btn-primary btn-go', onclick: () => submit(inp.value) });
        LA.symLabel(btn, T('input.done'), 'check');
        optBox.append(inp, btn);
        inp.focus();
      }
      renderStep();
      return {
        mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); },
        retry: () => {},
        solution: tk => { if (!done) { step = tk.data.chain.length - 1; } finish(); },
        lock: () => { done = true; optBox.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
      };
    },
    applyHint(hi, task) { if (hi.stage === 2 && cur) cur.wrap.append(h('div', { class: 's16-sol', text: T('sf.h2', { anzahl: task.data.chain.length - 1, x: fmtNum(task.data.x), kette: task.data.chain.map(prettyEq).join('  →  ') }) })); },
    resultText: resultText('schrittfolge')
  };

  /* =====================================================================================================
     3  linear – lösen (Textfeld, CE-Prüfung)
     ===================================================================================================== */
  function genLinear(level, lp, rng) {
    for (;;) {
      const x = level <= 2 ? (level === 1 ? rng.int(1, 9) : rng.int(-9, 9)) : rng.int(-9, 9);
      const a = rng.int(2, level === 1 ? 6 : 9);
      if (level === 3 && rng.chance(0.5)) {
        const b = rng.int(1, 9) * (rng.chance(0.5) ? -1 : 1);
        const c = a * (x + b);
        if (Math.abs(c) > 200) continue;
        const lhsH = termHtml(a, 'x', 1).replace('x', '(x ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b) + ')');
        return { latex: a + '(x' + (b < 0 ? '-' : '+') + Math.abs(b) + ')=' + c, html: eqHtml(lhsH, String(c)), x, shape: 'klammer', a, b, c };
      }
      if (level === 3) {
        const c2 = rng.int(1, 8), b = rng.int(-15, 15), d = a * x + b - c2 * x;
        if (a === c2 || Math.abs(d) > 200) continue;
        const lhsH = termHtml(a, 'x', 1) + ' ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b);
        const rhsH = termHtml(c2, 'x', 1) + ' ' + (d < 0 ? MINUS : '+') + ' ' + Math.abs(d);
        return { latex: a + 'x' + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c2 + 'x' + (d < 0 ? '-' : '+') + Math.abs(d), html: eqHtml(lhsH, rhsH), x, shape: 'beideseiten', a, b, c: c2, d };
      }
      if (level === 4) {
        if (rng.chance(0.5)) {
          const q = rng.int(2, 6), p = rng.int(1, 9), k = rng.int(1, 6);
          const xx = k * q, cc = p * k;
          return { latex: '\\frac{' + p + '}{' + q + '}x=' + cc, html: eqHtml(fracHtml(p, q) + 'x', String(cc)), x: xx, shape: 'bruch', p, q, c: cc };
        }
        const a2 = rng.int(2, 9), b = rng.int(-9, 9), c = x / a2 + b;
        if (!Number.isInteger(c) || Math.abs(c) > 60) continue;
        return { latex: 'x/' + a2 + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c, html: eqHtml(fracHtml('x', a2) + ' ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b), String(c)), x, shape: 'xdurch', a: a2, b, c };
      }
      const b = level === 1 ? rng.int(1, 20) : rng.int(-20, 20);
      const c = a * x + b;
      if (Math.abs(c) > 200) continue;
      const latex = a + 'x' + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c;
      const html = eqHtml(termHtml(a, 'x', 1) + ' ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b), String(c));
      return { latex, html, x, shape: 'axbc', a, b, c };
    }
  }

  const linear = {
    generate(level, lp, rng) {
      const d = genLinear(level, lp, rng);
      const sol = A().solve(d.latex, 'x');
      const x = sol.ok && sol.solutions.length ? Math.round(sol.solutions[0].num * 1e9) / 1e9 : d.x;
      const v = { latex: prettyEq(d.latex), x, solutionText: 'x = ' + fmtNum(x) };
      return {
        key: 'li' + d.shape + d.latex.replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('li.p', v), data: Object.assign({}, d, {
          solutionText: 'x = ' + fmtNum(x), solutionHtml: 'x = ' + fmtNum(x),
          placeholder: 'x = …'
        }),
        answerType: 'text', solution: x,
        hints: [hint(1, 'li.h1.' + d.shape, v), hint(2, 'li.h2', v, { show: true })],
        meta: { ab: level <= 2 ? 'I' : 'II', competence: 'linear' }
      };
    },
    check(task, ans) {
      const d = task.data;
      const val = extractValue(ans);
      if (val === null) return fail('SYNTAX', 's16.tip.SYNTAX');
      if (isNaN(val)) return fail('SYNTAX', 's16.tip.SYNTAX');
      if (Math.abs(val - d.x) < 1e-9) return { ok: true, praise: T('li.ok', { x: fmtNum(d.x) }) };
      if (Math.abs(val + d.x) < 1e-9) return fail('WRONG', 's16.tip.VORZEICHEN', { x: fmtNum(d.x) });
      return fail('WRONG', 's16.tip.WRONG', { x: fmtNum(d.x) });
    },
    brief: ans => String(ans),
    label: task => task.data.latex,
    praise: task => T('li.ok', { x: fmtNum(task.data.x) }),
    render(stage, task) { mount(stage); cur.task = task; cur.wrap.append(h('div', { class: 'eq', html: task.data.html })); },
    input: (entry, task, submit) => textInput(entry, submit, task),
    applyHint(hi, task) { if (hi.stage === 2 && cur) showSolution(); },
    resultText: resultText('linear')
  };

  /* =====================================================================================================
     4  quadratisch – zwei Lösungen
     ===================================================================================================== */
  function genQuadratic(level, rng) {
    for (;;) {
      if (level === 1 && rng.chance(0.3)) {
        const r = rng.int(2, 12), c = r * r;
        return { latex: 'x^2=' + c, html: eqHtml(termHtml(1, 'x', 2), String(c)), roots: [r, -r], shape: 'x2=c', c };
      }
      if (level === 3 && rng.chance(0.5)) {
        const a = rng.int(-6, 6), b = rng.int(-6, 6);
        if (a === b) continue;
        return { latex: '(x' + (a < 0 ? '-' : '+') + Math.abs(a) + ')(x' + (b < 0 ? '-' : '+') + Math.abs(b) + ')=0',
          html: eqHtml('(x ' + (a < 0 ? MINUS : '+') + ' ' + Math.abs(a) + ')(x ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b) + ')', '0'),
          roots: [-a, -b], shape: 'faktored', a, b };
      }
      if (level === 3) {
        const a = rng.int(2, 5), b = rng.int(-5, 5), r = rng.int(1, 5), c = a * r * r;
        return { latex: a + '(x' + (b < 0 ? '-' : '+') + Math.abs(b) + ')^2=' + c,
          html: eqHtml(termHtml(a, 'x', 0) + '(x ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b) + ')<sup>2</sup>', String(c)),
          roots: [-b + r, -b - r], shape: 'klammerquad', a, b, c };
      }
      const a = level === 1 ? 1 : rng.int(2, 4);
      const r1 = rng.int(-6, 9), r2 = rng.int(-6, 9);
      if (r1 === r2 && rng.chance(0.7)) continue;
      const b = -a * (r1 + r2), c = a * r1 * r2;
      if (Math.abs(b) > 60 || Math.abs(c) > 200) continue;
      const lhsL = (a === 1 ? '' : a) + 'x^2' + (b === 0 ? '' : (b < 0 ? '-' : '+') + Math.abs(b) + 'x') + (c === 0 ? '' : (c < 0 ? '-' : '+') + Math.abs(c));
      const lhsH = termHtml(a, 'x', 2) + (b === 0 ? '' : ' ' + (b < 0 ? MINUS : '+') + ' ' + termHtml(Math.abs(b), 'x', 1)) + (c === 0 ? '' : ' ' + (c < 0 ? MINUS : '+') + ' ' + Math.abs(c));
      return { latex: lhsL + '=0', html: eqHtml(lhsH, '0'), roots: [r1, r2], shape: 'pq', a, b, c };
    }
  }

  function rootsText(roots) {
    const rs = [...new Set(roots.map(r => Math.round(r * 1e9) / 1e9))].sort((x, y) => x - y);
    if (!rs.length) return T('s16.keineLoesung');
    if (rs.length === 1) return 'x = ' + fmtNum(rs[0]);
    return 'x\u2081 = ' + fmtNum(rs[0]) + ', x\u2082 = ' + fmtNum(rs[1]);
  }

  const quadratisch = {
    generate(level, lp, rng) {
      const d = genQuadratic(level, rng);
      const sol = A().solve(d.latex, 'x');
      const roots = sol.ok ? sol.solutions.map(s => Math.round(s.num * 1e9) / 1e9).filter(n => isFinite(n)) : d.roots;
      const v = { latex: prettyEq(d.latex), solutionText: rootsText(roots) };
      return {
        key: 'qu' + d.shape + d.latex.replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('qu.p', v), data: Object.assign({}, d, {
          roots, solutionText: rootsText(roots),
          solutionHtml: rootsText(roots).replace(/,/g, ', '),
          placeholder: 'x = …'
        }),
        answerType: 'text', solution: roots,
        hints: [hint(1, 'qu.h1.' + d.shape, v), hint(2, 'qu.h2', v, { show: true })],
        meta: { ab: 'II', competence: 'quadratisch' }
      };
    },
    check(task, ans) {
      const d = task.data;
      const nums = extractNumbers(ans);
      if (!nums.length) return fail('SYNTAX', 's16.tip.SYNTAX');
      if (setEqual(d.roots, nums)) return { ok: true, praise: T('qu.ok', { loesung: rootsText(d.roots) }) };
      if (d.roots.length === 2 && nums.length === 1) return fail('ONE_MISSING', 's16.tip.ONE_MISSING', { loesung: rootsText(d.roots) });
      if (nums.some(n => d.roots.some(w => Math.abs(n + w) < 1e-9))) return fail('WRONG', 's16.tip.VORZEICHEN_QU', { loesung: rootsText(d.roots) });
      return fail('WRONG', 's16.tip.WRONG_QU', { loesung: rootsText(d.roots) });
    },
    brief: ans => String(ans),
    label: task => task.data.latex,
    praise: task => T('qu.ok', { loesung: rootsText(task.data.roots) }),
    render(stage, task) { mount(stage); cur.task = task; cur.wrap.append(h('div', { class: 'eq', html: task.data.html })); },
    input: (entry, task, submit) => textInput(entry, submit, task),
    applyHint(hi, task) { if (hi.stage === 2 && cur) showSolution(); },
    resultText: resultText('quadratisch')
  };

  /* =====================================================================================================
     5  aequivalent – äquivalente Gleichung erkennen (Choice, CE-geprüft)
     ===================================================================================================== */
  const aequivalent = {
    generate(level, lp, rng) {
      const x = rng.int(1, 9), a = rng.int(2, 9), b = rng.int(1, 20), c = a * x + b;
      const orig = a + 'x' + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c;
      const correct = a + 'x=' + (c - b);
      const distract = [a + 'x=' + (c + b), a + 'x=' + (b - c), 'x=' + (c - b), (a + 1) + 'x=' + (c - b)];
      const A_ = A();
      const opts = [correct];
      for (const cand of rng.shuffle(distract)) {
        if (opts.length >= 4) break;
        if (!A_.equivalent(cand, orig) && !opts.some(o => A_.equivalent(o, cand))) opts.push(cand);
      }
      while (opts.length < 4) opts.push(a + 'x=' + (c - b + opts.length + 1));
      const choices = rng.shuffle(opts).map(s => ({ value: s, label: prettyEq(s) }));
      const solution = choices.find(ch => A_.equivalent(ch.value, orig)).value;
      return {
        key: 'ae' + orig.replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('ae.p', { gleichung: prettyEq(orig) }),
        data: { orig, solutionText: prettyEq(solution), placeholder: '' },
        answerType: 'choice', choices, solution,
        hints: [hint(1, 'ae.h1', {}), hint(2, 'ae.h2', { loesung: prettyEq(solution) }, { show: true })],
        meta: { ab: 'II', competence: 'aequivalent' }
      };
    },
    check(task, ans) {
      if (ans === task.solution) return { ok: true, praise: T('ae.ok', { loesung: prettyEq(task.solution) }) };
      return fail('WRONG', 'ae.tip.WRONG', { loesung: prettyEq(task.solution) });
    },
    label: task => task.data.orig,
    praise: task => T('ae.ok', { loesung: prettyEq(task.solution) }),
    render(stage, task) { mount(stage); cur.task = task; cur.wrap.append(h('div', { class: 'eq', text: prettyEq(task.data.orig) })); },
    applyHint(hi, task) { if (hi.stage === 2 && cur) cur.wrap.append(h('div', { class: 's16-sol', text: T('ae.h2', { loesung: prettyEq(task.solution) }) })); },
    resultText: resultText('aequivalent')
  };

  /* =====================================================================================================
     Erklärungen (core/erweiterungen/erklaerung.js, Manifest „erklaerungen“)
     ===================================================================================================== */
  LA.app = {
    modes: { umformen, schrittfolge, linear, quadratisch, aequivalent },
    explanations: {
      umformen: {
        steps: () => [
          { id: 'start', text: T('erk.um.s0') },
          { id: 's1', text: T('erk.um.s1') },
          { id: 's2', text: T('erk.um.s2') },
          { id: 's3', text: T('erk.um.s3') }
        ],
        mount(stage) {
          const wrap = h('div', { class: 's16-mat' });
          const eq = h('div', { class: 'eq', html: eqHtml('3x + 5', '14') });
          wrap.append(eq);
          stage.append(wrap);
          const states = [eqHtml('3x + 5', '14'), eqHtml('3x', '9'), eqHtml('x', '3'), eqHtml('x', '3')];
          return { show: (step, i) => { eq.innerHTML = states[Math.max(0, Math.min(i, states.length - 1))]; } };
        }
      }
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
