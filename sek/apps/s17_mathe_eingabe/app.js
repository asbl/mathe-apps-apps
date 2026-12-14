/* S17 Mathe-Eingabe (Klasse 9/10) – Prototyp für das Modul „mathfield“ (MathLive, vendoriert).
   Modi: abschreiben (Formel wird per renderStatic angezeigt, Kind tippt sie im MathField ab –
   Prüfung über kanonisches LaTeX via latexToAST/astToLatex) · loesen (lineare Gleichung lösen,
   Lösung im MathField eingeben, numerischer Vergleich).
   Anzeige und Eingabe laufen über LA.mathfield / LA.inputs.mathfield. */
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

  const ML = () => LA.mathfield.ML;
  /** kanonisches LaTeX (Leerzeichen raus, AST-Roundtrip) – null bei Parse-Fehler */
  function canon(s) {
    try {
      const ast = ML().latexToAST(String(s == null ? '' : s));
      if (!ast) return null;
      return String(ML().astToLatex(ast)).replace(/\s+/g, '');
    } catch (e) { return null; }
  }

  let cur = null;
  function mount(stage) { const wrap = h('div', { class: 's17-mat' }); stage.append(wrap); cur = { wrap }; return cur; }

  /** Anzeige-Formel rendern (MathLive, statisch) */
  function showFormula(latex) {
    const box = h('div', { class: 's17-formel' });
    LA.mathfield.renderStatic(box, latex);
    cur.wrap.append(box);
  }

  /* =====================================================================================================
     1  Abschreiben: Formel abtippen
     ===================================================================================================== */
  function genAbschreiben(level, rng) {
    let latex, display;
    if (level === 1) {
      const a = rng.int(2, 12), b = rng.int(2, 12), op = rng.pick(['+', '-', '*']);
      latex = op === '*' ? a + '\\cdot' + b : a + op + b;
    } else if (level === 2) {
      const kind = rng.pick(['ax+b', 'klammer', 'potenz']);
      if (kind === 'ax+b') { const a = rng.int(2, 9), b = rng.int(1, 15); latex = a + 'x' + (rng.chance(0.5) ? '+' : '-') + b; }
      else if (kind === 'klammer') { const a = rng.int(2, 6), b = rng.int(1, 9); latex = a + '(x+' + b + ')'; }
      else { const a = rng.int(2, 5), b = rng.int(1, 9); latex = 'x^2' + (rng.chance(0.5) ? '-' : '+') + (a * b); }
    } else {
      const kind = rng.pick(['gleichung', 'bruch']);
      if (kind === 'gleichung') { const a = rng.int(2, 9), x = rng.int(1, 9), b = rng.int(1, 20); latex = a + 'x+' + b + '=' + (a * x + b); }
      else { const p = rng.int(1, 5), q = rng.int(2, 6), k = rng.int(1, 6); latex = '\\frac{' + p + '}{' + q + '}x=' + (p * k); }
    }
    const c = canon(latex);
    const variants = [c];
    // kommutative Variante bei Additionen mitführen
    const m = latex.match(/^(\d+)\+(\d+)$/);
    if (m) variants.push(canon(m[2] + '+' + m[1]));
    display = latex.replace(/-/g, MINUS).replace(/\\cdot/g, '·').replace(/\^2/g, '²').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
    return { latex, canon: c, variants, display };
  }

  const abschreiben = {
    generate(level, lp, rng) {
      const d = genAbschreiben(level, rng);
      return {
        key: 'ab' + d.canon,
        prompt: T('ab.p', {}), data: Object.assign({}, d, { placeholder: '…' }),
        answerType: 'mathfield', solution: d.latex,
        hints: [hint(1, 'ab.h1', { display: d.display }), hint(2, 'ab.h2', { display: d.display }, { show: true })],
        meta: { ab: 'I', competence: 'abschreiben' }
      };
    },
    check(task, ans) {
      const c = canon(ans);
      if (!c) return fail('SYNTAX', 's17.tip.SYNTAX');
      if (task.data.variants.includes(c)) return { ok: true, praise: T('ab.ok', { display: task.data.display }) };
      return fail('WRONG', 's17.tip.WRONG', { display: task.data.display });
    },
    brief: ans => String(ans),
    label: task => task.data.display,
    praise: task => T('ab.ok', { display: task.data.display }),
    render(stage, task) { mount(stage); cur.task = task; showFormula(task.data.latex); },
    input(entry, task, submit) {
      return LA.inputs.mathfield(entry, latex => submit(latex), { markEl: cur.wrap, placeholder: task.data.placeholder });
    },
    applyHint(hi, task) {
      if (hi.stage === 2 && cur) cur.wrap.append(h('div', { class: 's17-sol', text: T('ab.h2', { display: task.data.display }) }));
    },
    resultText: resultText('abschreiben')
  };

  /* =====================================================================================================
     2  Gleichung lösen, Lösung im MathField eingeben
     ===================================================================================================== */
  function genLoesen(level, rng) {
    for (;;) {
      const x = level === 1 ? rng.int(1, 9) : rng.int(-9, 9);
      const a = rng.int(2, 9);
      if (level === 3 && rng.chance(0.5)) {
        const b = rng.int(1, 9) * (rng.chance(0.5) ? -1 : 1);
        const c = a * (x + b);
        if (Math.abs(c) > 200) continue;
        return { latex: a + '(x' + (b < 0 ? '-' : '+') + Math.abs(b) + ')=' + c, x, shape: 'klammer' };
      }
      const b = level === 1 ? rng.int(1, 20) : rng.int(-20, 20);
      const c = a * x + b;
      if (Math.abs(c) > 200) continue;
      return { latex: a + 'x' + (b < 0 ? '-' : '+') + Math.abs(b) + '=' + c, x, shape: 'axbc' };
    }
  }
  const fmtNum = n => String(Math.round(n * 1e9) / 1e9).replace('.', ',');

  const loesen = {
    generate(level, lp, rng) {
      const d = genLoesen(level, rng);
      const display = d.latex.replace(/-/g, MINUS);
      return {
        key: 'lo' + d.latex.replace(/[^0-9a-zA-Z]/g, ''),
        prompt: T('lo.p', { gleichung: display }), data: Object.assign({}, d, {
          display, solutionText: 'x = ' + fmtNum(d.x), placeholder: 'x = …'
        }),
        answerType: 'mathfield', solution: d.x,
        hints: [hint(1, 'lo.h1.' + d.shape, { gleichung: display }), hint(2, 'lo.h2', { gleichung: display, solutionText: 'x = ' + fmtNum(d.x) }, { show: true })],
        meta: { ab: level === 3 ? 'II' : 'I', competence: 'loesen' }
      };
    },
    check(task, ans) {
      const s = String(ans == null ? '' : ans).replace(/\u2212/g, '-').replace(/\s+/g, '');
      const nums = [];
      const re = /-?\d+(?:[.,]\d+)?/g;
      let m;
      while ((m = re.exec(s))) nums.push(parseFloat(m[0].replace(',', '.')));
      if (!nums.length) return fail('SYNTAX', 's17.tip.SYNTAX');
      const val = nums[nums.length - 1];      // bei „x = 7“ die Zahl rechts nehmen
      if (Math.abs(val - task.data.x) < 1e-9) return { ok: true, praise: T('lo.ok', { x: fmtNum(task.data.x) }) };
      if (Math.abs(val + task.data.x) < 1e-9) return fail('WRONG', 's17.tip.VORZEICHEN', { x: fmtNum(task.data.x) });
      return fail('WRONG', 's17.tip.WRONG', { x: fmtNum(task.data.x) });
    },
    brief: ans => String(ans),
    label: task => task.data.display,
    praise: task => T('lo.ok', { x: fmtNum(task.data.x) }),
    render(stage, task) { mount(stage); cur.task = task; showFormula(task.data.latex); },
    input(entry, task, submit) {
      return LA.inputs.mathfield(entry, latex => submit(latex), { markEl: cur.wrap, placeholder: task.data.placeholder });
    },
    applyHint(hi, task) {
      if (hi.stage === 2 && cur) cur.wrap.append(h('div', { class: 's17-sol', text: task.data.solutionText }));
    },
    resultText: resultText('loesen')
  };

  LA.app = { modes: { abschreiben, loesen } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
