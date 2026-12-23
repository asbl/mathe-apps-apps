/* S24 Binomialverteilung (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben (Stochastik, Prüfungsteil A).
   Modi: term (Term zu einer Wahrscheinlichkeit aufstellen) · kenn (n, p, μ, σ) · ablesen (Diagramm, Gegenereignis, Symmetrie) ·
   deuten (Ereignis zu einem Term) · aufgabe (μ und p ablesen, Term aufstellen, Intervall ablesen).
   Eingabe: Lücken direkt im Term mit LA.inputs.luecken. Die Sachverhalte stehen in texts.json (ctx.<name>.…). */
(function (g) {
  'use strict';
  const LA = g.LA;
  /** Text; „P(X ≤ 3)“ bricht nicht um */
  const T = (k, v) => LA.t(k, v).replace(/P\([^)]*\)/g, s => s.replace(/ /g, '\u00a0')), h = (...a) => LA.h(...a);
  const near = (a, b) => Math.abs(a - b) < 1e-9, lies = s => LA.inputs.luecken.lies(s);
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);
  const num = n => String(Math.round(n * 1e4) / 1e4).replace('.', ',').replace('-', '−');
  const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹', hoch = n => String(n).split('').map(c => HOCH[+c]).join('');

  /* ---------- Rechnen ---------- */
  function binom(n, k) { let z = 1; for (let i = 1; i <= k; i++) z = z * (n - k + i) / i; return z; }
  const pmf = (n, p, k) => (k < 0 || k > n ? 0 : binom(n, k) * p ** k * (1 - p) ** (n - k));
  const summe = (n, p, a, b) => { let s = 0; for (let k = a; k <= b; k++) s += pmf(n, p, k); return s; };
  const PS = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9];
  const ganz = x => near(x, Math.round(x));

  /* ---------- Diagramm ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, a, text) => { const el = document.createElementNS(NS, tag); for (const k in a) el.setAttribute(k, a[k]); if (text != null) el.textContent = text; return el; };
  /** dargestellter Bereich: Werte unter 0,004 fehlen */
  function bereich(n, p) { let a = 0, b = n; while (pmf(n, p, a) < 0.004) a++; while (pmf(n, p, b) < 0.004) b--; return [a, b]; }
  function diagramm(d, markiert) {
    const [a, b] = bereich(d.n, d.p), max = Math.max(...Array.from({ length: b - a + 1 }, (_, i) => pmf(d.n, d.p, a + i))), oben = Math.ceil(max * 50 + 0.2) / 50;
    const W = 400, H = 230, x0 = 46, y0 = 196, w = (W - x0 - 12) / (b - a + 1), Y = v => y0 - v / oben * 176;
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 's24-svg', role: 'img', 'aria-label': T('diagramm') });
    for (let i = 0; i <= Math.round(oben * 100); i++) {
      const v = i / 100, stark = i % 2 === 0;
      svg.append(sv('line', { x1: x0, x2: W - 8, y1: Y(v), y2: Y(v), class: stark ? 's24-gitter' : 's24-fein' }));
      if (i % 4 === 0) svg.append(sv('text', { x: x0 - 5, y: Y(v) + 4, class: 's24-y' }, num(v)));
    }
    for (let k = a; k <= b; k++) {
      const x = x0 + (k - a) * w;
      svg.append(sv('rect', { x: x + w * 0.15, width: w * 0.7, y: Y(pmf(d.n, d.p, k)), height: y0 - Y(pmf(d.n, d.p, k)), class: 's24-saeule' + (markiert && markiert(k) ? ' is-an' : '') }), sv('text', { x: x + w / 2, y: y0 + 15, class: 's24-x' }, String(k)));
    }
    svg.append(sv('line', { x1: x0, x2: W - 8, y1: y0, y2: y0, class: 's24-achse' }), sv('line', { x1: x0, x2: x0, y1: 12, y2: y0, class: 's24-achse' }), sv('text', { x: W - 8, y: y0 + 30, class: 's24-name' }, 'k'), sv('text', { x: x0 + 6, y: 16, class: 's24-name is-links' }, 'P(X = k)'));
    return svg;
  }

  let cur = null;
  function mount(stage, d, teile) {
    const wrap = h('div', { class: 's24-mat' });
    stage.append(wrap);
    cur = { wrap, d, bild: h('div', { class: 's24-bild' }), notiz: h('div', { class: 's24-notiz' }) };
    for (const x of teile) wrap.append(x === 'bild' ? cur.bild : h('p', { class: 's24-text', text: x }));
    if (teile.includes('bild')) cur.bild.append(diagramm(d));
    wrap.append(cur.notiz);
  }
  const markiere = f => cur.bild.replaceChildren(diagramm(cur.d, f));
  const notiere = (...x) => cur.notiz.replaceChildren(...x);

  /* ---------- Term der Binomialverteilung: Anzeige und Lücken ---------- */
  const zelle = w => (typeof w === 'object' ? w : h('span', { text: String(w) }));
  const binomTerm = w => h('span', { class: 's24-term' }, h('span', { class: 's24-binom' }, zelle(w[0]), zelle(w[1])), h('span', { class: 's24-pot' }, '· ', zelle(w[2]), h('sup', {}, zelle(w[3]))), h('span', { class: 's24-pot' }, '· ', zelle(w[4]), h('sup', {}, zelle(w[5]))));
  const potTerm = (w, eins) => h('span', { class: 's24-term' }, h('span', { class: 's24-pot' }, eins ? '1 − ' : '', zelle(w[0]), h('sup', {}, zelle(w[1]))));
  const termText = (n, k, p) => 'B(' + n + '; ' + k + ') · ' + num(p) + hoch(k) + ' · ' + num(1 - p) + hoch(n - k);      // nur Lehrkraftansicht
  const luecke = (name, cls) => h('button', { type: 'button', class: 'slot s24-luecke' + (cls ? ' ' + cls : ''), 'aria-label': name });
  function eingabe(entry, bau, namen, submit, loesung) {
    const f = namen.map(n => luecke(T('feld.' + n), /^(e1|e2|en)$/.test(n) ? 'is-hoch' : '')), box = h('div', { class: 'slots s24-ein' }, bau(f));
    entry.append(box);
    const api = LA.inputs.luecken(entry, f, submit);
    return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: () => api.setze(loesung) });
  }
  const gleich = (name, feld) => h('span', { class: 's24-gl' }, name + ' = ', feld);

  /* ---------- 1 term ---------- */
  const CTX = ['rad', 'zwiebel', 'wurf', 'quiz'];
  const sach = d => T('ctx.' + d.ctx + '.text', { n: d.n, p: d.ctx === 'quiz' ? '' : num(d.p) }).trim();
  const ereignis = (d, art, k) => T('ctx.' + d.ctx + '.' + art, { k, n: d.n });
  function dSach(rng) {
    const ctx = rng.pick(CTX), p = ctx === 'quiz' ? 0.25 : rng.pick([0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9]);
    for (;;) { const n = rng.int(6, 20), k = rng.int(2, n - 2); if (2 * k !== n) return { ctx, n, p, k }; }
  }
  const TERM = { genau: d => [d.n, d.k, d.p, d.k, 1 - d.p, d.n - d.k], mind1: d => [1 - d.p, d.n], kein: d => [1 - d.p, d.n], alle: d => [d.p, d.n] };
  const texte = w => w.map(num);
  function pruefeTerm(d, ans) {
    const w = ans.map(lies), { n, k, p } = d, q = 1 - p, ist = (...s) => s.every((x, i) => near(w[i], x));
    if (w.some(isNaN)) return fail('SYNTAX');
    if (d.art !== 'genau') {
      if (ist(...TERM[d.art](d))) return { ok: true };
      if (near(w[1], n) && near(w[0], 1 - TERM[d.art](d)[0])) return fail('PQ_VERTAUSCHT', 'PQ_' + (d.art === 'alle' ? 'ALLE' : 'KEIN'));
      return near(w[1], n) ? fail('BASIS') : fail('EXPONENT', 'EXPONENT_N');
    }
    const kopf = near(w[0], n) && (near(w[1], k) || near(w[1], n - k)), a = near(w[2], p) && near(w[3], k) && near(w[4], q) && near(w[5], n - k), b = near(w[2], q) && near(w[3], n - k) && near(w[4], p) && near(w[5], k);
    if (kopf && (a || b)) return { ok: true };
    if (a || b) return near(w[1], n) ? fail('BINOM_VERTAUSCHT') : fail('BINOM');
    if ((near(w[2], p) && near(w[3], n - k) && near(w[4], q) && near(w[5], k)) || (near(w[2], q) && near(w[3], k) && near(w[4], p) && near(w[5], n - k))) return fail('PQ_VERTAUSCHT');
    if (!near(w[2] + w[4], 1)) return fail('GEGENP');
    if (!near(w[3] + w[5], n)) return fail('EXPONENT');
    return fail('WRONG', 'WRONG_TERM');
  }
  const TNAMEN = { genau: ['n', 'k', 'p1', 'e1', 'p2', 'e2'], rest: ['basis', 'en'] };
  const termAnzeige = (d, w) => (d.art === 'genau' ? binomTerm(w) : potTerm(w, d.art === 'mind1'));
  const eTerm = (entry, d, submit) => eingabe(entry, f => termAnzeige(d, f), TNAMEN[d.art] || TNAMEN.rest, submit, texte(TERM[d.art](d)));

  /* ---------- 2 kenn ---------- */
  const NICE = [];
  for (let n = 10; n <= 400; n++) for (const p of PS) { const mu = n * p, s = Math.sqrt(n * p * (1 - p)); if (ganz(mu) && ganz(s) && s >= 2) NICE.push({ n, p, mu: Math.round(mu), sigma: Math.round(s) }); }
  const KENN = { ms: { geg: ['n', 'p'], ges: ['mu', 'sigma'] }, pn: { geg: ['mu', 'sigma'], ges: ['p', 'n'] }, n: { geg: ['mu', 'p'], ges: ['n'] }, p: { geg: ['n', 'mu'], ges: ['p'] } };
  const ZEICHEN = { n: 'n', p: 'p', mu: 'μ', sigma: 'σ' };
  function pruefeKenn(d, ans) {
    const w = ans.map(lies), K = KENN[d.art], q = 1 - d.p, soll = K.ges.map(x => d[x]);
    if (w.some(isNaN)) return fail('SYNTAX');
    if (w.every((x, i) => near(x, soll[i]))) return { ok: true };
    const v = Object.fromEntries(K.ges.map((x, i) => [x, w[i]]));
    if (v.p != null && (v.p > 1 || v.p < 0)) return fail('PROZENT');
    if (v.p != null && !near(v.p, d.p)) return near(v.p, q) ? fail('GEGENP', 'GEGENP_KENN') : d.art === 'pn' && near(v.p, rund(1 - d.sigma / d.mu, 4)) ? fail('WURZEL') : fail('P_FALSCH');
    if (v.n != null && !near(v.n, d.n)) return near(v.n, d.mu * d.p) ? fail('N_MAL') : fail('N_FALSCH');
    if (v.mu != null && !near(v.mu, d.mu)) return near(v.mu, d.n * q) ? fail('GEGENP', 'GEGENP_MU') : fail('MU_FALSCH');
    return near(v.sigma, d.sigma * d.sigma) ? fail('VARIANZ') : fail('SIGMA_FALSCH');
  }
  const eKenn = (entry, d, submit) => { const G = KENN[d.art].ges; return eingabe(entry, f => h('span', { class: 's24-zeile' }, f.map((x, i) => gleich(ZEICHEN[G[i]], x))), G, submit, G.map(x => num(d[x]))); };

  /* ---------- 3 ablesen ---------- */
  const DIA = [];
  for (const n of [10, 12, 15, 16, 20, 24, 25, 30, 40, 50]) for (const p of PS) if (ganz(n * p) && n * p >= 2 && n * (1 - p) >= 2) DIA.push({ n, p, mu: Math.round(n * p) });
  const rund = (x, s) => Math.round(x * 10 ** s) / 10 ** s;
  /** gesuchter Bereich als Text: P(X = 4), P(X ≤ 2), P(3 ≤ X ≤ 5), P(X < 3) */
  const pText = (a, b, art) => (art === 'gleich' ? 'P(X = ' + a + ')' : art === 'hoechstens' ? 'P(X ≤ ' + b + ')' : art === 'weniger' ? 'P(X < ' + (b + 1) + ')' : art === 'mindestens' ? 'P(X ≥ ' + a + ')' : 'P(' + a + ' ≤ X ≤ ' + b + ')');
  function dAblesen(rng) {      // höchstens drei Säulen; die Nachbarsäulen sind hoch genug, damit ein Grenzfehler sicher auffällt
    for (;;) {
      const d = Object.assign({}, rng.pick(DIA)), [u, o] = bereich(d.n, d.p), art = rng.pick(['gleich', 'hoechstens', 'weniger', 'intervall', 'intervall']);
      let a = rng.int(u, o), b = art === 'gleich' ? a : a + rng.int(1, 2);
      if (art === 'hoechstens' || art === 'weniger') { a = u; b = u + rng.int(1, 2); if (summe(d.n, d.p, 0, u - 1) > 0.002) continue; }
      const nachbarn = [pmf(d.n, d.p, b + 1)].concat(art === 'intervall' ? [pmf(d.n, d.p, a - 1), pmf(d.n, d.p, a), pmf(d.n, d.p, b)] : art === 'gleich' ? [] : [pmf(d.n, d.p, b)]);
      if (b > o || (art !== 'gleich' && Math.min(...nachbarn) < 0.05) || (art === 'gleich' && pmf(d.n, d.p, a) < 0.03)) continue;
      return Object.assign(d, { typ: 'bild', art, a, b, soll: summe(d.n, d.p, a, b), tol: 0.006 * (b - a + 1) + 0.002 });
    }
  }
  /** f1, f2: gegebene Summen. Näherungswerte weiterrechnen: Gegenereignis, Differenz, Symmetrie bei p = 0,5 */
  function dRechnen(rng) {
    for (;;) {
      const typ = rng.pick(['gegen', 'differenz', 'symmetrie']), p = typ === 'symmetrie' ? 0.5 : rng.pick(PS.filter(x => x !== 0.5)), n = rng.int(12, 40), k = rng.int(2, n - 4), F = (a, b) => rund(summe(n, p, a, b), 2);
      const v = F(0, k), m = k + rng.int(2, 3), w = F(0, m);
      if (v < 0.06 || v > 0.94 || (typ === 'differenz' && (w > 0.97 || w - v < 0.08 || near(w - v, v) || near(1 - (w - v), w))) || near(v, 0.5)) continue;
      if (typ === 'gegen') return { typ, n, p, k, f1: v, soll: rund(1 - v, 2) };
      if (typ === 'differenz') return { typ, n, p, k, m, f1: v, f2: w, soll: rund(w - v, 2) };
      if (n - k <= k) continue;
      return { typ, n, p, k, f1: v, m: n - k, soll: v };
    }
  }
  function pruefeAblesen(d, ans) {
    const x = lies(ans[0]);
    if (isNaN(x)) return fail('SYNTAX');
    if (x > 1) return fail('PROZENT');
    if (d.typ !== 'bild') {
      if (near(x, d.soll)) return { ok: true };
      if (d.typ === 'differenz') return near(x, rund(d.f1 + d.f2, 2)) ? fail('ADDIERT') : fail('WRONG', 'WRONG_DIFF');
      if (d.typ === 'gegen') return near(x, d.f1) ? fail('GEGENEREIGNIS') : fail('WRONG', 'WRONG_GEGEN');
      return near(x, rund(1 - d.f1, 2)) ? fail('SYMMETRIE') : fail('WRONG', 'WRONG_SYM');
    }
    const nah = (s, m) => Math.abs(x - s) <= 0.006 * m + 0.002, { n, p, a, b } = d;
    if (Math.abs(x - d.soll) <= d.tol) return { ok: true };
    if (d.art !== 'gleich') {
      if (nah(summe(n, p, a, b - 1), b - a) || nah(summe(n, p, a + 1, b), b - a) || nah(summe(n, p, a, b + 1), b - a + 2) || nah(summe(n, p, a - 1, b), b - a + 2)) return fail('GRENZE');
      for (let k = a; k <= b; k++) if (nah(pmf(n, p, k), 1)) return fail('EINZELWERT');
      if (nah(1 - d.soll, 1)) return fail('GEGENEREIGNIS', 'GEGENEREIGNIS_BILD');
    }
    return fail('UNGENAU');
  }
  const pName = d => (d.typ === 'bild' ? pText(d.a, d.b, d.art) : d.typ === 'gegen' ? 'P(X ≥ ' + (d.k + 1) + ')' : d.typ === 'differenz' ? 'P(' + (d.k + 1) + ' ≤ X ≤ ' + d.m + ')' : 'P(X ≥ ' + d.m + ')');
  const eAblesen = (entry, d, submit) => eingabe(entry, f => h('span', { class: 's24-zeile' }, 'P ≈ ', f[0]), ['P'], submit, [num(rund(d.soll, 2))]);

  /* ---------- Aufgabenbau ---------- */
  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });
  const bauTerm = (d, art) => {
    d = Object.assign({}, d, { art });
    const v = { ereignis: ereignis(d, art, d.k), n: d.n, k: d.k, nk: d.n - d.k, p: num(d.p), q: num(1 - d.p) };
    return { key: 'term' + [d.ctx, d.n, d.p, d.k, art], prompt: T('term.p', v), data: Object.assign(d, { v }), answerType: 'term', solution: texte(TERM[art](d)),
      hints: [hinweis(1, 'term.h1.' + art, v), hinweis(2, 'term.h2.' + art, v, { show: true })], meta: { ab: art === 'genau' ? 'I' : 'II', competence: 'term' } };
  };
  const term = {
    generate(level, lp, rng) { return bauTerm(dSach(rng), level === 1 ? 'genau' : rng.pick(['mind1', 'mind1', 'kein', 'alle'])); },
    bau: bauTerm,
    check: (task, ans) => { const c = pruefeTerm(task.data, ans); return c.ok ? { ok: true, praise: T('term.ok') } : c; },
    brief: a => a.join(' | '), label: task => sach(task.data) + ' ' + task.data.v.ereignis, praise: () => T('term.ok'),
    render(stage, task) { mount(stage, task.data, [sach(task.data)]); },
    input: (entry, task, submit) => eTerm(entry, task.data, submit),
    applyHint(hi, task) { if (hi.stage === 2) term.zeig(task.data); }, afterOk: task => term.zeig(task.data),
    zeig: d => notiere(termAnzeige(d, texte(TERM[d.art](d)))),
    resultText: resultText('term')
  };

  const bauKenn = (d, art) => {
    d = Object.assign({}, d, { art });
    const K = KENN[art], v = { geg: K.geg.map(x => ZEICHEN[x] + ' = ' + num(d[x])).join(' und '), ges: K.ges.map(x => ZEICHEN[x]).join(' und '), n: d.n, p: num(d.p), q: num(1 - d.p), mu: d.mu, sigma: d.sigma, var: d.sigma * d.sigma };
    return { key: 'kenn' + [d.n, d.p, art], prompt: T('kenn.p', v), data: Object.assign(d, { v }), answerType: 'kenn', solution: K.ges.map(x => num(d[x])),
      hints: [hinweis(1, 'kenn.h1.' + art, v), hinweis(2, 'kenn.h2.' + art, v, { show: true })], meta: { ab: art === 'ms' ? 'I' : 'II', competence: 'kenn' } };
  };
  const kenn = {
    generate(level, lp, rng) { return bauKenn(rng.pick(NICE), level === 1 ? 'ms' : rng.pick(['pn', 'pn', 'n', 'p'])); },
    bau: bauKenn,
    check: (task, ans) => { const c = pruefeKenn(task.data, ans); return c.ok ? { ok: true, praise: T('kenn.ok', task.data.v) } : c; },
    brief: a => a.join(' | '), label: task => T('kenn.p', task.data.v), praise: task => T('kenn.ok', task.data.v),
    render(stage, task) { mount(stage, task.data, [T('kenn.geg', task.data.v)]); },
    input: (entry, task, submit) => eKenn(entry, task.data, submit),
    applyHint(hi, task) { notiere(h('span', { text: hi.stage === 2 ? T('kenn.werte', task.data.v) : T('kenn.formel') })); }, afterOk: task => notiere(h('span', { text: T('kenn.werte', task.data.v) })),
    resultText: resultText('kenn')
  };

  const bauAblesen = d => {
    const v = { P: pName(d), n: d.n, p: num(d.p), k: d.k, k1: d.k + 1, m: d.m, v: num(d.f1 || 0), w: num(d.f2 || 0), soll: num(rund(d.soll, 2)), a: d.a, b: d.b }, id = d.typ === 'bild' ? (d.art === 'gleich' ? 'gleich' : 'bild') : d.typ;
    if (d.typ === 'bild') v.saeulen = d.a === d.b ? 'k = ' + d.a : 'k = ' + Array.from({ length: d.b - d.a + 1 }, (_, i) => d.a + i).join(', ');
    return { key: 'abl' + [d.typ, d.art, d.n, d.p, d.a, d.b, d.k, d.m], prompt: T('ablesen.p.' + (d.typ === 'bild' ? 'bild' : 'rechnen'), v), data: Object.assign({}, d, { v }), answerType: 'ablesen', solution: [num(rund(d.soll, 2))],
      hints: [hinweis(1, 'ablesen.h1.' + id, v), hinweis(2, 'ablesen.h2.' + id, v, { show: true })], meta: { ab: d.typ === 'bild' ? 'I' : 'II', competence: 'ablesen' } };
  };
  const ablesen = {
    generate(level, lp, rng) { return bauAblesen(level === 1 ? dAblesen(rng) : dRechnen(rng)); },
    bau: bauAblesen,
    check: (task, ans) => { const c = pruefeAblesen(task.data, ans); return c.ok ? { ok: true, praise: T('ablesen.ok', task.data.v) } : c; },
    brief: a => a.join(' | '), label: task => T('ablesen.kurz', task.data.v), praise: task => T('ablesen.ok', task.data.v),
    render(stage, task) { const d = task.data; mount(stage, d, d.typ === 'bild' ? [T('ablesen.geg.bild', d.v), 'bild'] : [T('ablesen.geg.' + d.typ, d.v)]); },
    input: (entry, task, submit) => eAblesen(entry, task.data, submit),
    applyHint(hi, task) { const d = task.data; if (d.typ === 'bild') markiere(k => k >= d.a && k <= d.b); }, afterOk: task => ablesen.applyHint({}, task),
    resultText: resultText('ablesen')
  };

  /* ---------- 4 deuten ---------- */
  function bauDeuten(d, art, lp, rng) {
    const E = (a, k) => ereignis(d, a, k), q = 1 - d.p;
    const z = { genau: { el: () => binomTerm(texte(TERM.genau(d))), right: E('genau', d.k), wrong: [[E('mind', d.k), 'MINDESTENS'], [E('genau', d.n - d.k), 'GEGENP'], [E('erste', d.k), 'REIHENFOLGE']] },
      mind1: { el: () => potTerm(texte([q, d.n]), true), right: E('mind1'), wrong: [[E('kein'), 'GEGENEREIGNIS'], [E('alle'), 'ALLE'], [E('genau', 1), 'MINDESTENS']] },
      nichtalle: { el: () => potTerm(texte([d.p, d.n]), true), right: E('nichtalle'), wrong: [[E('alle'), 'GEGENEREIGNIS'], [E('kein'), 'ALLE'], [E('mind1'), 'GEGENP']] },
      kein: { el: () => potTerm(texte([q, d.n]), false), right: E('kein'), wrong: [[E('alle'), 'GEGENP'], [E('nichtalle'), 'ALLE'], [E('mind1'), 'GEGENEREIGNIS']] } }[art];
    const wrong = z.wrong.slice(0, lp === 'F' ? 2 : 3), v = { ereignis: z.right };
    return { key: 'deu' + [d.ctx, d.n, d.p, d.k, art], prompt: T('deuten.p'), data: Object.assign({}, d, { art, codes: Object.fromEntries(wrong), v }), answerType: 'choice', solution: z.right,
      choices: rng.shuffle([z.right, ...wrong.map(x => x[0])]).map(x => ({ value: x, label: x })), hints: [hinweis(1, 'deuten.h1.' + art, { k: d.k, n: d.n, p: num(d.p), q: num(q) }), hinweis(2, 'deuten.h2', v, { show: true })], meta: { ab: 'II', competence: 'deuten' } };
  }
  const deutenTerm = d => (d.art === 'genau' ? binomTerm(texte(TERM.genau(d))) : potTerm(texte([d.art === 'nichtalle' ? d.p : 1 - d.p, d.n]), d.art !== 'kein'));
  const deuten = {
    generate(level, lp, rng) { return bauDeuten(dSach(rng), rng.pick(['genau', 'genau', 'mind1', 'nichtalle', 'kein']), lp, rng); },
    bau: bauDeuten,
    check: (task, ans) => (ans === task.solution ? { ok: true, praise: T('deuten.ok') } : fail(task.data.codes[ans] || 'WRONG', task.data.codes[ans] ? 'deuten.' + task.data.codes[ans] : null)),
    label: task => sach(task.data) + ' ' + task.data.v.ereignis, praise: () => T('deuten.ok'),
    render(stage, task) { mount(stage, task.data, [sach(task.data)]); cur.wrap.append(h('div', { class: 's24-frage' }, deutenTerm(task.data))); },
    applyHint(hi, task) { if (hi.stage === 2) notiere(h('b', { text: task.solution })); },
    resultText: resultText('deuten')
  };

  /* ---------- 5 aufgabe: Diagramm mit bekanntem n. Erwartungswert und p → Term → Intervall ---------- */
  function pruefeMuP(d, ans) {
    const [mu, p] = ans.map(lies);
    if (isNaN(mu) || isNaN(p)) return fail('SYNTAX');
    if (near(mu, d.mu) && near(p, d.p)) return { ok: true };
    if (!near(mu, d.mu)) return fail('MU_ABLESEN');
    return p > 1 ? fail('PROZENT') : near(p, 1 - d.p) ? fail('GEGENP', 'GEGENP_KENN') : fail('P_FALSCH');
  }
  const eMuP = (entry, d, submit) => eingabe(entry, f => h('span', { class: 's24-zeile' }, gleich('μ', f[0]), gleich('p', f[1])), ['mu', 'p'], submit, [num(d.mu), num(d.p)]);
  function dAufgabe(rng) {
    let a;
    do a = dAblesen(rng); while (a.art !== 'intervall');
    let k;
    do k = rng.int(2, a.n - 2); while (2 * k === a.n || pmf(a.n, a.p, k) < 0.01);
    return { a, k };
  }
  const bauMuP = d => {
    const v = { n: d.n, mu: d.mu, p: num(d.p) };
    return { key: 'mup' + [d.n, d.p], prompt: T('mup.p', v), data: { typ: 'bild', n: d.n, p: d.p, mu: d.mu, v }, answerType: 'mup', solution: [num(d.mu), num(d.p)], hints: [hinweis(1, 'mup.h1', v), hinweis(2, 'mup.h2', v, { show: true })], meta: { ab: 'II', competence: 'ablesen' } };
  };
  const mup = {      // Teilaufgabe von „aufgabe“ und S23, keine eigene Übung
    bau: bauMuP, check: (task, ans) => { const c = pruefeMuP(task.data, ans); return c.ok ? { ok: true, praise: T('mup.ok', task.data.v) } : c; },
    brief: a => a.join(' | '), label: task => T('mup.p', task.data.v), praise: task => T('mup.ok', task.data.v),
    render(stage, task) { mount(stage, task.data, [T('mup.geg', task.data.v), 'bild']); }, input: (entry, task, submit) => eMuP(entry, task.data, submit), applyHint(hi, task) { markiere(k => k === task.data.mu); }
  };
  const SCHRITTE = [
    { pruefe: d => w => pruefeMuP(d.a, w), ein: (e, d, s) => eMuP(e, d.a, s), loes: d => [num(d.a.mu), num(d.a.p)], h1: 'mup.h1', p: 'mup.p' },
    { pruefe: d => w => pruefeTerm(Object.assign({ art: 'genau', k: d.k }, { n: d.a.n, p: d.a.p }), w), ein: (e, d, s) => eTerm(e, { art: 'genau', n: d.a.n, p: d.a.p, k: d.k }, s), loes: d => texte(TERM.genau({ n: d.a.n, p: d.a.p, k: d.k })), h1: 'term.h1.genau', p: 'aufgabe.term' },
    { pruefe: d => w => pruefeAblesen(d.a, w), ein: (e, d, s) => eAblesen(e, d.a, s), loes: d => [num(rund(d.a.soll, 2))], h1: 'ablesen.h1.bild', p: 'ablesen.p.bild' }
  ];
  const aufgabe = {
    generate(level, lp, rng) {
      const d = dAufgabe(rng), A = d.a, v = { n: A.n, mu: A.mu, p: num(A.p), q: num(1 - A.p), k: d.k, nk: A.n - d.k, P: pName(A), soll: num(rund(A.soll, 2)), saeulen: 'k = ' + Array.from({ length: A.b - A.a + 1 }, (_, i) => A.a + i).join(', ') };
      return { key: 'auf' + [A.n, A.p, A.a, A.b, d.k], prompt: T('mup.p', v), data: Object.assign(d, { v }), answerType: 'schritte', solution: SCHRITTE.map(s => s.loes(d)),
        hints: [hinweis(1, 'mup.h1', v), hinweis(2, 'aufgabe.h2', v, { show: true })], meta: { ab: 'II', competence: 'aufgabe' } };
    },
    check(task, ans) { const c = SCHRITTE[ans.n].pruefe(task.data)(ans.wert); return c.ok ? { ok: true, praise: T('aufgabe.ok', task.data.v) } : c; },
    brief: a => a.wert.join(' | '), label: task => T('mup.p', task.data.v) + ' ' + termText(task.data.a.n, task.data.k, task.data.a.p), praise: task => T('aufgabe.ok', task.data.v),
    render(stage, task) { mount(stage, task.data.a, [T('mup.geg', task.data.v), 'bild']); },
    input(entry, task, submit) {
      const d = task.data, v = d.v, feld = h('div', { class: 's24-feld' });
      let n = 0, api = null;
      entry.append(feld);
      function zeige() {
        const S = SCHRITTE[n];
        feld.replaceChildren(h('p', { class: 's24-schritt', text: T('schritt', { n: n + 1, von: SCHRITTE.length }) }));
        LA.shell.promptEl.textContent = T(S.p, v);
        if (n) { task.hints[0] = hinweis(1, S.h1, v); notiere(h('span', { text: T('aufgabe.stand', v) })); }
        api = S.ein(feld, d, wert => {
          if (!S.pruefe(d)(wert).ok || n === SCHRITTE.length - 1) return submit({ n, wert });
          n++;
          LA.shell.coach.say(T('aufgabe.weiter.' + n, v), { state: 'ok', kind: 'ok' });
          zeige();
        });
        cur.n = n;
      }
      zeige();
      return { mark: k => api.mark(k), retry: () => api.retry(), lock: () => api.lock(), solution: () => { if (n < 2) { n = 2; zeige(); } api.solution(); } };
    },
    applyHint(hi, task) { const A = task.data.a; if (hi.stage === 2) { notiere(h('span', { text: T('aufgabe.stand', task.data.v) }), binomTerm(SCHRITTE[1].loes(task.data))); markiere(k => k >= A.a && k <= A.b); } else if (cur.n !== 1) markiere(k => (cur.n ? k >= A.a && k <= A.b : k === A.mu)); },
    afterOk(task) { aufgabe.applyHint({ stage: 2 }, task); },
    resultText: resultText('aufgabe')
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE (Format siehe S19) ---------- */
  const teilA = (modus, stufe, be, task) => ({ modus, stufe, be, task });
  const pruefung = {
    1: [
      rng => { const d = dSach(rng); return [teilA('term', 1, 2, bauTerm(d, 'genau')), teilA('deuten', 1, 3, bauDeuten(d, rng.pick(['mind1', 'nichtalle']), 'S', rng))]; },
      rng => { const { a } = dAufgabe(rng); return [teilA('mup', 1, 2, bauMuP(a)), teilA('ablesen', 1, 3, bauAblesen(a))]; }
    ],
    2: [
      rng => { const d = rng.pick(NICE.filter(x => x.n <= 100 && x.p !== 0.5)); let k; do k = rng.int(2, d.n - 2); while (2 * k === d.n); return [teilA('kenn', 2, 3, bauKenn(d, 'pn')), teilA('kterm', 1, 2, bauKterm(d, k))]; },
      rng => { let a, b; do { a = dRechnen(rng); b = dRechnen(rng); } while (a.typ !== 'differenz' || b.typ !== 'symmetrie'); return [teilA('ablesen', 2, 2, bauAblesen(a)), teilA('ablesen', 2, 3, bauAblesen(b))]; }
    ]
  };
  /** Term für P(X = k), wenn n und p erst aus μ und σ zu bestimmen sind (nur in der Prüfung) */
  function bauKterm(d, k) {
    const v = { k, n: d.n, nk: d.n - k, p: num(d.p), q: num(1 - d.p), mu: d.mu, sigma: d.sigma };
    return { key: 'kt' + [d.n, d.p, k], prompt: T('kterm.p', v), data: { art: 'genau', n: d.n, p: d.p, k, v }, answerType: 'term', solution: texte(TERM.genau({ n: d.n, p: d.p, k })), hints: [hinweis(1, 'term.h1.genau', v), hinweis(2, 'term.h2.genau', v, { show: true })], meta: { ab: 'II', competence: 'term' } };
  }
  const kterm = Object.assign({}, term, { label: task => T('kterm.p', task.data.v), render(stage, task) { mount(stage, task.data, [T('kterm.geg', task.data.v)]); } });

  LA.app = {
    modes: { term, kenn, ablesen, deuten, aufgabe }, pruefmodi: { mup, kterm }, pruefung,
    explanations: {
      binomial: {
        steps: () => ['kette', 'pfad', 'anzahl', 'bild', 'kenn'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const d = { n: 10, p: 0.4, mu: 4 }, vorher = cur; mount(stage, d, ['bild']); const eigen = cur; cur = vorher;      // die laufende Aufgabe behält ihr Material
          return { show(step, i) {
            const alt = cur; cur = eigen;
            cur.bild.hidden = i < 3; if (i >= 3) markiere(k => k === (i === 3 ? 3 : 4));
            notiere(i === 1 ? h('span', { class: 's24-term' }, h('span', { class: 's24-pot' }, '0,4', h('sup', { text: '3' })), h('span', { class: 's24-pot' }, '· 0,6', h('sup', { text: '7' }))) : i === 2 || i === 3 ? binomTerm(['10', '3', '0,4', '3', '0,6', '7']) : i === 4 ? h('span', { text: T('kenn.formel') }) : h('span', { text: 'n = 10,  p = 0,4' }));
            cur = alt;
          } };
        }
      }
    },
    _test: { pmf, summe, bereich, NICE, DIA, dAblesen, dRechnen, sach }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
