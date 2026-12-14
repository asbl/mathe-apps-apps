/* S18 Potenzgleichungen (Klasse 10) – Prototyp für das Modul „algebra“ (Compute Engine, vendoriert).
   Einheiten (Modi):
   - potenz_ungerade: x³ = a, x⁵ = a, auch mit Faktor (eine Lösung)
   - potenz_gerade:   x² = a, x⁴ = a, x⁶ = a (zwei Lösungen ±)
   - anzahl:          Wie viele reelle Lösungen hat xⁿ = a? (Choice, mit CE bestimmt)
   - substitution:    x⁴ + p x² + q = 0 mit z = x² (vier Lösungen)
   Eingabe: Textfeld; Lösen/Prüfen über LA.algebra.solve. Erklärungen via LA.app.explanations. */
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
  const sup = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };

  function prettyEq(s) {
    return String(s)
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2')
      .replace(/-/g, MINUS)
      .replace(/\^(\d)/g, (_, n) => sup[n] || ('^' + n));
  }
  function eqHtml(latex) {
    const [l, r] = String(latex).split('=');
    const side = s => String(s).replace(/\^(\d)/g, (_, n) => '<sup>' + (sup[n] || n) + '</sup>')
      .replace(/(\d*)x/g, (m, c) => (c === '' ? '' : c) + 'x');
    return '<span class="eq-l">' + side(l).replace(/-/g, MINUS) + '</span> <span class="eq-op">=</span> <span class="eq-r">' + side(r).replace(/-/g, MINUS) + '</span>';
  }
  function fmtNum(n) { return String(Math.round(n * 1e9) / 1e9).replace('.', ','); }

  function numOf(expr) {
    try {
      const v = expr.evaluate(), j = v.json;
      if (typeof j === 'number') return j;
      if (Array.isArray(j) && j[0] === 'Rational' && typeof j[1] === 'number') return j[1] / j[2];
    } catch (e) { /* NaN */ }
    return NaN;
  }
  function extractNumbers(ans) {
    let s = String(ans == null ? '' : ans).replace(/\u2212/g, '-').replace(/\s+/g, '');
    const out = [];
    for (const m of s.match(/[+\u00b1]-?\d+(?:[.,]\d+)?/g) || []) {
      const v = parseFloat(m.replace(/[+±]/g, '').replace(',', '.'));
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
  function rootsOf(latex) {
    const sol = A().solve(latex, 'x');
    return sol.ok ? sol.solutions.map(s => s.num).filter(isFinite) : null;
  }
  function rootsText(roots) {
    const rs = [...new Set(roots.map(r => Math.round(r * 1e9) / 1e9))].sort((x, y) => x - y);
    if (!rs.length) return T('s18.keineLoesung');
    return rs.map(r => 'x = ' + fmtNum(r)).join(' ' + T('s18.und') + ' ');
  }

  let cur = null;
  function mount(stage) { const wrap = h('div', { class: 's18-mat' }); stage.append(wrap); cur = { wrap }; return cur; }

  function textInput(entry, submit, task) {
    const box = h('div', { class: 's18-input' });
    const inp = h('input', { type: 'text', class: 's18-field', autocomplete: 'off', spellcheck: 'false',
      'aria-label': T('s18.input.label'), placeholder: task.data.placeholder });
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
  const renderEq = (stage, task) => { mount(stage); cur.task = task; cur.wrap.append(h('div', { class: 'eq', html: eqHtml(task.data.latex) })); };
  const showSol = () => { if (cur && cur.task) cur.wrap.append(h('div', { class: 's18-sol', text: cur.task.data.solutionText })); };

  /** Lösen-Check für Modi mit Zahlenlösungen (potenz_*, substitution) */
  function checkRoots(modeId) {
    return (task, ans) => {
      const d = task.data;
      const nums = extractNumbers(ans);
      if (!nums.length) return fail('SYNTAX', 's18.tip.SYNTAX');
      if (setEqual(d.roots, nums)) return { ok: true, praise: T(modeId + '.ok', { loesung: rootsText(d.roots) }) };
      if (d.roots.length > 1 && nums.length < d.roots.length) return fail('ONE_MISSING', 's18.tip.ONE_MISSING', { loesung: rootsText(d.roots) });
      if (d.roots.length === 0) return fail('NONE_EXPECTED', 's18.tip.NONE_EXPECTED');
      return fail('WRONG', 's18.tip.WRONG', { loesung: rootsText(d.roots) });
    };
  }

  /* =====================================================================================================
     1  potenz_ungerade: xⁿ = a, n ungerade → genau eine Lösung
     ===================================================================================================== */
  const CUELOTS = [8, 27, 64, 125, -8, -27, -64, -125];
  const FIFTH = [32, -32, 243, -243];
  const potenz_ungerade = {
    generate(level, lp, rng) {
      let latex, roots;
      if (level === 1) {
        const a = rng.pick([8, 27, 64, 125]);
        const r = Math.round(Math.cbrt(a));
        latex = 'x^3=' + a; roots = [r];
      } else if (level === 2) {
        const a = rng.pick([-8, -27, -64, -125]);
        const r = -Math.round(Math.cbrt(-a));
        latex = 'x^3=' + a; roots = [r];
      } else {
        if (rng.chance(0.5)) {
          const a = rng.pick(FIFTH);
          const r = Math.sign(a) * Math.round(Math.pow(Math.abs(a), 1 / 5));
          latex = 'x^5=' + a; roots = [r];
        } else {
          const r = rng.int(-5, 5) || 2, k = rng.int(2, 4);
          latex = k + 'x^3=' + (k * r * r * r); roots = [r];
        }
      }
      const sol = rootsOf(latex);
      if (sol) roots = sol;
      const v = { gleichung: prettyEq(latex), solutionText: rootsText(roots) };
      return {
        key: 'pu' + latex.replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('pu.p', v), data: { latex, roots, solutionText: rootsText(roots), placeholder: 'x = …' },
        answerType: 'text', solution: roots,
        hints: [hint(1, 'pu.h1', v), hint(2, 'pu.h2', v, { show: true })],
        meta: { ab: 'II', competence: 'potenz_ungerade' }
      };
    },
    check: checkRoots('pu'),
    brief: ans => String(ans),
    label: task => prettyEq(task.data.latex),
    praise: task => T('pu.ok', { loesung: rootsText(task.data.roots) }),
    render: renderEq,
    input: (entry, task, submit) => textInput(entry, submit, task),
    applyHint(hi, task) { if (hi.stage === 2 && cur) showSol(); },
    resultText: resultText('potenz_ungerade')
  };

  /* =====================================================================================================
     2  potenz_gerade: xⁿ = a, n gerade, a > 0 → zwei Lösungen ±
     ===================================================================================================== */
  const potenz_gerade = {
    generate(level, lp, rng) {
      let latex, roots;
      if (level === 1) {
        const r = rng.int(2, 12);
        latex = 'x^2=' + (r * r); roots = [r, -r];
      } else if (level === 2) {
        const r = rng.int(2, 5);
        latex = 'x^4=' + Math.pow(r, 4); roots = [r, -r];
      } else {
        if (rng.chance(0.5)) {
          const r = rng.int(2, 3);
          latex = 'x^6=' + Math.pow(r, 6); roots = [r, -r];
        } else {
          const r = rng.int(2, 9), k = rng.int(2, 4);
          latex = k + 'x^2=' + (k * r * r); roots = [r, -r];
        }
      }
      const sol = rootsOf(latex);
      if (sol) roots = sol;
      const v = { gleichung: prettyEq(latex), solutionText: rootsText(roots) };
      return {
        key: 'pg' + latex.replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('pg.p', v), data: { latex, roots, solutionText: rootsText(roots), placeholder: 'x = … oder ±…' },
        answerType: 'text', solution: roots,
        hints: [hint(1, 'pg.h1', v), hint(2, 'pg.h2', v, { show: true })],
        meta: { ab: 'II', competence: 'potenz_gerade' }
      };
    },
    check: checkRoots('pg'),
    brief: ans => String(ans),
    label: task => prettyEq(task.data.latex),
    praise: task => T('pg.ok', { loesung: rootsText(task.data.roots) }),
    render: renderEq,
    input: (entry, task, submit) => textInput(entry, submit, task),
    applyHint(hi, task) { if (hi.stage === 2 && cur) showSol(); },
    resultText: resultText('potenz_gerade')
  };

  /* =====================================================================================================
     3  anzahl: Wie viele reelle Lösungen? (Choice, mit CE bestimmt)
     ===================================================================================================== */
  const anzahl = {
    generate(level, lp, rng) {
      let latex;
      if (level === 1) {
        const r = rng.int(1, 9);
        latex = rng.chance(0.5) ? 'x^2=' + (r * r) : 'x^2=' + (-r * r);
      } else if (level === 2) {
        const r = rng.int(1, 5);
        const kind = rng.pick(['cube', 'quad-', 'quad+']);
        if (kind === 'cube') latex = 'x^3=' + (rng.chance(0.5) ? r * r * r : -r * r * r);
        else latex = 'x^2=' + (kind === 'quad-' ? -r * r : r * r);
      } else {
        const r = rng.int(1, 4);
        const kind = rng.pick(['x4+', 'x4-', 'x6+', 'x3']);
        if (kind === 'x4+') latex = 'x^4=' + Math.pow(r, 4);
        else if (kind === 'x4-') latex = 'x^4=' + (-Math.pow(r, 4));
        else if (kind === 'x6+') latex = 'x^6=' + Math.pow(r, 6);
        else latex = 'x^3=' + (rng.chance(0.5) ? Math.pow(r, 3) : -Math.pow(r, 3));
      }
      const roots = rootsOf(latex) || [];
      const n = roots.length;
      const choices = [0, 1, 2].map(k => ({ value: k, label: T('s18.anzahl.' + k) }));
      const v = { gleichung: prettyEq(latex), anz: T('s18.anzahl.' + n) };
      return {
        key: 'an' + latex.replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('an.p', v), data: { latex, roots, n, solutionText: T('s18.anzahl.' + n) },
        answerType: 'choice', choices, solution: n,
        hints: [hint(1, 'an.h1', v), hint(2, 'an.h2', v, { show: true })],
        meta: { ab: 'II', competence: 'anzahl' }
      };
    },
    check(task, ans) {
      if (ans === task.solution) return { ok: true, praise: T('an.ok', { anz: T('s18.anzahl.' + task.data.n), gleichung: prettyEq(task.data.latex) }) };
      return fail('WRONG', 'an.tip.WRONG', { anz: T('s18.anzahl.' + task.data.n), gleichung: prettyEq(task.data.latex) });
    },
    label: task => prettyEq(task.data.latex),
    praise: task => T('an.ok', { anz: T('s18.anzahl.' + task.data.n), gleichung: prettyEq(task.data.latex) }),
    render: renderEq,
    applyHint(hi, task) { if (hi.stage === 2 && cur) cur.wrap.append(h('div', { class: 's18-sol', text: T('an.h2', { gleichung: prettyEq(task.data.latex), anz: T('s18.anzahl.' + task.data.n) }) })); },
    resultText: resultText('anzahl')
  };

  /* =====================================================================================================
     4  substitution: x⁴ + p x² + q = 0 mit z = x² → bis zu vier Lösungen
     ===================================================================================================== */
  const substitution = {
    generate(level, lp, rng) {
      // k·(z² + pz + q) = 0 mit z = x²; z1, z2 positive Quadratzahlen (damit x ganzzahlig)
      const QUADRAT = [1, 4, 9, 16];
      let z1, z2, k = 1;
      if (level === 3) k = rng.int(2, 3);
      z1 = rng.pick(QUADRAT);
      do { z2 = rng.pick(QUADRAT); } while (z2 === z1);
      const p = -(z1 + z2), q = z1 * z2;
      const latex = (k === 1 ? '' : k) + 'x^4' + (k * p < 0 ? '-' : '+') + Math.abs(k * p) + 'x^2' + (k * q < 0 ? '-' : '+') + Math.abs(k * q) + '=0';
      const roots = [Math.sqrt(z1), -Math.sqrt(z1), Math.sqrt(z2), -Math.sqrt(z2)];
      const sol = rootsOf(latex);
      const rs = sol || roots;
      const v = { gleichung: prettyEq(latex), solutionText: rootsText(rs) };
      return {
        key: 'su' + latex.replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('su.p', v), data: { latex, roots: rs, solutionText: rootsText(rs), placeholder: 'x = …' },
        answerType: 'text', solution: rs,
        hints: [hint(1, 'su.h1', v), hint(2, 'su.h2', v, { show: true })],
        meta: { ab: 'II', competence: 'substitution' }
      };
    },
    check: checkRoots('su'),
    brief: ans => String(ans),
    label: task => prettyEq(task.data.latex),
    praise: task => T('su.ok', { loesung: rootsText(task.data.roots) }),
    render: renderEq,
    input: (entry, task, submit) => textInput(entry, submit, task),
    applyHint(hi, task) { if (hi.stage === 2 && cur) showSol(); },
    resultText: resultText('substitution')
  };

  /* =====================================================================================================
     Erklärungen
     ===================================================================================================== */
  LA.app = {
    modes: { potenz_ungerade, potenz_gerade, anzahl, substitution },
    explanations: {
      potenzgleichung: {
        steps: () => [
          { id: 'start', text: T('erk.pg.s0') },
          { id: 'gerade', text: T('erk.pg.s1') },
          { id: 'ungerade', text: T('erk.pg.s2') },
          { id: 'keine', text: T('erk.pg.s3') }
        ],
        mount(stage) {
          const wrap = h('div', { class: 's18-mat' });
          const eq = h('div', { class: 'eq', html: eqHtml('x^2=16') });
          wrap.append(eq);
          stage.append(wrap);
          const states = [eqHtml('x^2=16'), eqHtml('x^2=16'), eqHtml('x^3=8'), eqHtml('x^2=-4')];
          return { show: (step, i) => { eq.innerHTML = states[Math.max(0, Math.min(i, states.length - 1))]; } };
        }
      },
      substitution: {
        steps: () => [
          { id: 'start', text: T('erk.su.s0') },
          { id: 'mitte', text: T('erk.su.s1') },
          { id: 'zurueck', text: T('erk.su.s2') }
        ],
        mount(stage) {
          const wrap = h('div', { class: 's18-mat' });
          const eq = h('div', { class: 'eq', html: eqHtml('x^4-5x^2+4=0') });
          wrap.append(eq);
          stage.append(wrap);
          const states = [eqHtml('x^4-5x^2+4=0'), eqHtml('z^2-5z+4=0'), eqHtml('x^2=1')];
          return { show: (step, i) => { eq.innerHTML = states[Math.max(0, Math.min(i, states.length - 1))]; } };
        }
      }
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
