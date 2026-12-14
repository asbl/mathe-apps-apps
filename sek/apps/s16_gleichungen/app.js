/* S16 Gleichungen lösen (Klasse 9/10) – Prototyp für das Modul „algebra“ (Compute Engine, vendoriert).
   Modi: linear (ax+b=c, auch negative Zahlen, Klammern, Brüche) · quadratisch (x²+px+q=0, ax²+bx+c=0,
   (x+a)(x+b)=0, a(x+b)²=c) · aequivalent (choice: äquivalente Gleichung erkennen, mit CE geprüft).
   Eingabe: Textfeld; Parse, Lösung und Äquivalenz kommen aus LA.algebra. */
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

  /* ---------- Anzeige: Gleichung als HTML aus strukturierten Teilen ---------- */
  const sup = { 2: '²', 3: '³' };
  /** Koeffizient·Variable^pow als HTML: 3x, −x, x² … */
  function termHtml(coef, v, pow) {
    let s = '';
    const c = Math.abs(coef);
    if (v) {
      if (c !== 1 || pow === 0) s += c;
      s += v + (pow > 1 ? '<sup>' + (sup[pow] || pow) + '</sup>' : '');
    } else s += c;
    return s;
  }
  const signHtml = (coef, first) => (coef < 0 ? MINUS + ' ' : first ? '' : '+ ');
  /** Bruch als gestapelte Anzeige */
  function fracHtml(p, q) { return '<span class="frac"><span>' + p + '</span><span>' + q + '</span></span>'; }
  function eqHtml(lhs, rhs) { return '<span class="eq-l">' + lhs + '</span> <span class="eq-op">=</span> <span class="eq-r">' + rhs + '</span>'; }

  /** Zahl aus einem CE-Ausdruck (number oder Rational) */
  function numOf(expr) {
    try {
      const v = expr.evaluate(), j = v.json;
      if (typeof j === 'number') return j;
      if (Array.isArray(j) && j[0] === 'Rational' && typeof j[1] === 'number') return j[1] / j[2];
    } catch (e) { /* unten NaN */ }
    return NaN;
  }

  /** Wert aus einer Antwort lesen: „3“, „x = 3“, „x=3“ -> Zahl; bei Syntaxfehler null */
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

  /** alle Zahlen aus einer Antwort (für quadratische Gleichungen: beide Lösungen) */
  function extractNumbers(ans) {
    const s = String(ans == null ? '' : ans).replace(/\u2212/g, '-').replace(/[;,]|\bund\b/g, ' ');
    const out = [];
    const re = /-?\d+(?:[.,]\d+)?/g;
    let m;
    while ((m = re.exec(s))) out.push(parseFloat(m[0].replace(',', '.')));
    return out;
  }

  let cur = null;
  function mount(stage) { const wrap = h('div', { class: 's16-mat' }); stage.append(wrap); cur = { wrap }; return cur; }

  /** Eingabe: Textfeld + Fertig-Knopf (Parse/Prüfung über LA.algebra in check) */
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

  function showSolution() {
    if (cur && cur.task) cur.wrap.append(h('div', { class: 's16-sol', html: cur.task.data.solutionHtml }));
  }

  /* =====================================================================================================
     1  Lineare Gleichungen
     ===================================================================================================== */
  function genLinear(level, lp, rng) {
    for (;;) {
      const x = level <= 2 ? (level === 1 ? rng.int(1, 9) : rng.int(-9, 9)) : rng.int(-9, 9);
      const a = rng.int(2, level === 1 ? 6 : 9);
      if (level === 3 && rng.chance(0.5)) {
        // a(x+b) = c
        const b = rng.int(1, 9) * (rng.chance(0.5) ? -1 : 1);
        const c = a * (x + b);
        if (Math.abs(c) > 200) continue;
        const lhsL = a + '(x' + (b < 0 ? MINUS : '+') + Math.abs(b) + ')';
        const lhsH = termHtml(a, 'x', 1).replace('x', '(x ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b) + ')');
        return { latex: a + '(x' + (b < 0 ? '-' : '+') + Math.abs(b) + ')=' + c, html: eqHtml(lhsH, String(c)), x, shape: 'klammer', a, b, c };
      }
      if (level === 3) {
        // ax + b = cx + d
        const c2 = rng.int(1, 8), b = rng.int(-15, 15), d = a * x + b - c2 * x;
        if (a === c2 || Math.abs(d) > 200) continue;
        const lhsL = a + 'x' + (b < 0 ? '-' : '+') + Math.abs(b);
        const rhsL = c2 + 'x' + (d < 0 ? '-' : '+') + Math.abs(d);
        const lhsH = termHtml(a, 'x', 1) + ' ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b);
        const rhsH = termHtml(c2, 'x', 1) + ' ' + (d < 0 ? MINUS : '+') + ' ' + Math.abs(d);
        return { latex: lhsL + '=' + rhsL, html: eqHtml(lhsH, rhsH), x, shape: 'beideseiten', a, b, c: c2, d };
      }
      if (level === 4) {
        if (rng.chance(0.5)) {
          // (p/q)·x = c mit ganzzahligem x
          const q = rng.int(2, 6), p = rng.int(1, 9), cx = x * q; // c = p·x / q -> wir setzen c = p·k, x = k·q? einfacher: wähle x Vielfaches von q
          const k = rng.int(1, 6);
          const xx = k * q, cc = p * k;
          return { latex: '\\frac{' + p + '}{' + q + '}x=' + cc, html: eqHtml(fracHtml(p, q) + 'x', String(cc)), x: xx, shape: 'bruch', p, q, c: cc };
        }
        // x/a + b = c
        const a2 = rng.int(2, 9), b = rng.int(-9, 9), c = x / a2 + b;
        if (!Number.isInteger(c) || Math.abs(c) > 60) continue;
        return { latex: 'x/' + a2 + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c, html: eqHtml(fracHtml('x', a2) + ' ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b), String(c)), x, shape: 'xdurch', a: a2, b, c };
      }
      const b = level === 1 ? rng.int(1, 20) : rng.int(-20, 20);
      const c = a * x + b;
      if (Math.abs(c) > 200) continue;
      const latex = a + 'x' + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c;
      const html = eqHtml(termHtml(a, 'x', 1) + ' ' + signHtml(b, false) + Math.abs(b), String(c));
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
     2  Quadratische Gleichungen
     ===================================================================================================== */
  function genQuadratic(level, rng) {
    for (;;) {
      if (level === 1 && rng.chance(0.3)) {
        // x² = c (Quadratwurzel)
        const r = rng.int(2, 12), c = r * r;
        return { latex: 'x^2=' + c, html: eqHtml(termHtml(1, 'x', 2), String(c)), roots: [r, -r], shape: 'x2=c', c };
      }
      if (level === 3 && rng.chance(0.5)) {
        // (x+a)(x+b) = 0
        const a = rng.int(-6, 6), b = rng.int(-6, 6);
        if (a === b) continue;
        return { latex: '(x' + (a < 0 ? '-' : '+') + Math.abs(a) + ')(x' + (b < 0 ? '-' : '+') + Math.abs(b) + ')=0',
          html: eqHtml('(x ' + (a < 0 ? MINUS : '+') + ' ' + Math.abs(a) + ')(x ' + (b < 0 ? MINUS : '+') + ' ' + Math.abs(b) + ')', '0'),
          roots: [-a, -b], shape: 'faktored', a, b };
      }
      if (level === 3) {
        // a(x+b)² = c mit c/a Quadrat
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
      const want = d.roots.map(r => Math.round(r * 1e9) / 1e9).sort((x, y) => x - y);
      const got = nums.map(n => Math.round(n * 1e9) / 1e9).sort((x, y) => x - y);
      const sameSet = want.length === got.length && want.every((v, i) => Math.abs(v - got[i]) < 1e-9);
      if (sameSet) return { ok: true, praise: T('qu.ok', { loesung: rootsText(want) }) };
      if (want.length === 2 && got.length === 1) return fail('ONE_MISSING', 's16.tip.ONE_MISSING', { loesung: rootsText(want) });
      if (got.some(n => want.some(w => Math.abs(n + w) < 1e-9)) && !sameSet) return fail('WRONG', 's16.tip.VORZEICHEN_QU', { loesung: rootsText(want) });
      return fail('WRONG', 's16.tip.WRONG_QU', { loesung: rootsText(want) });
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
     3  Äquivalente Gleichung erkennen (choice) – mit CE auf Äquivalenz geprüft
     ===================================================================================================== */
  const aequivalent = {
    generate(level, lp, rng) {
      const x = rng.int(1, 9), a = rng.int(2, 9), b = rng.int(1, 20), c = a * x + b;
      const orig = a + 'x' + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c;
      const correct = a + 'x=' + (c - b);                       // ax = c − b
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

  /** „3x+5=14“ hübsch als Text mit Minuszeichen */
  function prettyEq(s) {
    return String(s)
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2')
      .replace(/-/g, MINUS)
      .replace(/\^2/g, '²');
  }

  function fmtNum(n) {
    const r = Math.round(n * 1e9) / 1e9;
    return String(r).replace('.', ',');
  }

  LA.app = { modes: { linear, quadratisch, aequivalent } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
