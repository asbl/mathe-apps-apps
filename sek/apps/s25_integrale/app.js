/* S25 Integrale (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben (Analysis, Prüfungsteil A).
   Modi: stamm (Stammfunktion, auch durch einen Punkt) · integral (Hauptsatz) · flaeche (mit der x-Achse, zwischen zwei Graphen) ·
   deuten (Flächenbilanz, Integral einer Rate) · aufgabe (Stammfunktion, Integral, Flächeninhalt an einer Funktion).
   Module: plot, algebra, mathtasten, mathfield. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a), lies = s => LA.inputs.luecken.lies(s);
  const BLAU = '#1565c0', ROT = '#b32635';
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);

  /* ---------- Funktionen: { k: [a₀, a₁, …] } ganzrational oder { e, r, c } für e·e^(r·x) + c ---------- */
  const wert = (f, x) => (f.k ? f.k.reduce((s, a, i) => s + a * x ** i, 0) : f.e * Math.exp(f.r * x) + f.c * (f.lin ? x : 1) + (f.d || 0));
  const ableitung = f => (f.k ? { k: f.k.slice(1).map((a, i) => a * (i + 1)) } : { e: f.e * f.r, r: f.r, c: 0 });
  /** Stammfunktion ohne Konstante; bei e-Funktionen mit linearem Glied c·x (lin) */
  const stammf = f => (f.k ? { k: [0].concat(f.k.map((a, i) => a / (i + 1))) } : { e: f.e / f.r, r: f.r, c: f.c, lin: true });
  const mal = (s, f) => ({ k: f.k.map(a => s * a) }), minus = (f, q) => ({ k: Array.from({ length: Math.max(f.k.length, q.k.length) }, (_, i) => (f.k[i] || 0) - (q.k[i] || 0)) });
  const produkt = (a, b) => { const k = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { k[i + j] += x * y; })); return k; };
  const integral = (f, a, b) => wert(stammf(f), b) - wert(stammf(f), a);
  /** Zähler und Nenner (bis 24), sonst null */
  function bruch(n) { for (let q = 1; q <= 24; q++) if (near(n * q, Math.round(n * q))) return [Math.round(n * q), q]; return null; }
  const zahlTex = n => { const b = bruch(Math.abs(n)), v = n < 0 && !near(n, 0) ? '-' : ''; return v + (b[1] === 1 ? b[0] : '\\frac{' + b[0] + '}{' + b[1] + '}'); };
  const num = n => { const b = bruch(Math.abs(n)); return (n < 0 && !near(n, 0) ? '−' : '') + (b[1] === 1 ? b[0] : b[0] + '/' + b[1]); };
  function summeTex(teile) {
    let s = '';
    for (const [a, rest] of teile) { if (near(a, 0)) continue; const z = zahlTex(Math.abs(a)); s += (a < 0 ? '-' : s ? '+' : '') + (rest && z === '1' ? '' : z) + rest; }
    return s || '0';
  }
  const pot = i => (i === 0 ? '' : i === 1 ? 'x' : 'x^{' + i + '}');
  const tex = f => (f.k ? summeTex(f.k.map((a, i) => [a, pot(i)]).reverse()) : summeTex([[f.e, 'e^{' + summeTex([[f.r, 'x']]) + '}'], [f.c, f.lin ? 'x' : ''], [f.d || 0, '']]));
  const mitC = (F, c) => (F.k ? { k: [c].concat(F.k.slice(1)) } : Object.assign({}, F, { d: c }));
  const klartext = s => s.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '$1/$2').replace(/\^\{([^}]*)\}/g, (_, e) => ({ 2: '²', 3: '³', 4: '⁴' }[e] || '^(' + e + ')')).replace(/-/g, '−');

  /* ---------- Vorrat: Funktionen, bei denen alle Ergebnisse „schön“ sind (Nenner höchstens 6) ---------- */
  const schoen = (n, q) => { const b = bruch(n); return b && b[1] <= (q || 4); };
  const vorrat = {};
  const einmal = (name, bau) => vorrat[name] || (vorrat[name] = bau());
  /** Parabeln k·(x − p)(x − q): eine Fläche mit der x-Achse */
  const PARABEL = () => einmal('parabel', () => {
    const out = [];
    for (const k of [1, -1, 2, -2, 0.5, -0.5, 3, -3]) for (let p = -4; p <= 3; p++) for (let q = p + 1; q <= p + 4 && q <= 5; q++) { const f = { k: produkt([-p, 1], [-q, 1]).map(a => k * a) }, i = integral(f, p, q); if (schoen(i, 3) && Math.abs(i) >= 0.5 && Math.abs(i) <= 24) out.push({ f, a: p, b: q, i, A: Math.abs(i) }); }
    return out;
  });
  /** k·x·(x − p)(x − q) mit p < 0 < q: zwei Flächenstücke mit verschiedenem Vorzeichen */
  const KUBISCH = () => einmal('kubisch', () => {
    const out = [];
    for (const k of [1, 2, 3, 4, 6, 0.5, 0.25, 0.75, 1.5].flatMap(x => [x, -x])) for (let p = -4; p <= -1; p++) for (let q = 1; q <= 4; q++) {
      const f = { k: produkt(produkt([-p, 1], [-q, 1]), [0, k]) }, i1 = integral(f, p, 0), i2 = integral(f, 0, q);
      if (schoen(i1, 6) && schoen(i2, 6) && schoen(i1 - i2, 6) && !near(i1, -i2) && Math.max(Math.abs(i1), Math.abs(i2)) <= 32 && Math.min(Math.abs(i1), Math.abs(i2)) >= 0.5) out.push({ f, p, q, i1, i2, A: Math.abs(i1) + Math.abs(i2), i: i1 + i2 });
    }
    return out;
  });
  const GRENZEN = () => einmal('grenzen', () => {
    const out = [];
    for (const a2 of [3, 6, -3, 1.5]) for (const a1 of [-4, -2, 0, 2, 4]) for (const a0 of [-3, -1, 0, 2, 5]) for (let a = -2; a <= 2; a++) for (let b = a + 1; b <= a + 3; b++) {
      const f = { k: [a0, a1, a2] }, i = integral(f, a, b), F = stammf(f), falsch = [-i, wert(F, b), wert(F, b) + wert(F, a), wert(f, b) - wert(f, a)];
      if (schoen(i, 2) && Math.abs(i) >= 1 && Math.abs(i) <= 60 && a !== 0 && !falsch.some(x => near(x, i))) out.push({ f, a, b, i });
    }
    return out;
  });
  const DRITTEL = () => einmal('drittel', () => {
    const out = [];
    for (const a3 of [0, 1, 2, -1]) for (const a2 of [1, 2, -1, -2]) for (const a1 of [-2, 0, 1, 3]) for (const a0 of [-1, 0, 2]) for (let a = -2; a <= 1; a++) for (let b = Math.max(1, a + 1); b <= a + 3; b++) {
      const f = { k: a3 ? [a0, a1, a2, a3] : [a0, a1, a2] }, i = integral(f, a, b), F = stammf(f), br = bruch(i);
      if (br && br[1] > 1 && br[1] <= 6 && Math.abs(i) <= 30 && ![-i, wert(F, b), wert(F, b) + wert(F, a), wert(f, b) - wert(f, a)].some(x => near(x, i))) out.push({ f, a, b, i });
    }
    return out;
  });
  /** Fläche zwischen Parabel f und Gerade q: f − q = k·(x − a)(x − b) */
  const ZWISCHEN = () => einmal('zwischen', () => {
    const out = [];
    for (const d of PARABEL()) for (const m of [1, -1, 2, -2]) for (const n of [-1, 0, 1, 2, 3]) { const q = { k: [n, m] }, f = minus(d.f, mal(-1, q)); if (f.k[1] !== 0 && Math.max(...[d.a, d.b].map(x => Math.abs(wert(q, x)))) <= 8) out.push({ f, q, a: d.a, b: d.b, i: d.i, A: d.A }); }
    return out;
  });

  /* ---------- Darstellung ---------- */
  let cur = null;
  function formel(latex, cls) { const el = h('div', { class: 's25-formel' + (cls ? ' ' + cls : ''), role: 'img', 'aria-label': klartext(latex.replace(/\\int_\{(.*?)\}\^\{(.*?)\}/, 'Integral von $1 bis $2 über ').replace(/\\,|\\left|\\right|\\mathrm\{d\}x/g, m => (/mathrm/.test(m) ? ' dx' : ''))) }); LA.mathfield.renderStatic(el, latex); return el; }
  const intTex = (d, name) => '\\int_{' + d.a + '}^{' + d.b + '} ' + (name || 'f(x)') + '\\,\\mathrm{d}x';
  const stufe = roh => { for (const s of [1, 2, 5, 10, 20, 50]) if (s >= roh) return s; return 100; };
  /** Graph von f (und q); flaechen: [{ a, b, cls, text }] färbt zwischen f und q bzw. der x-Achse */
  function graph(d, von, bis, flaechen) {
    const x0 = Math.min(0, von) - 1, x1 = Math.max(0, bis) + 1, ys = [0], q = d.q || { k: [0] };
    for (let x = von; x <= bis + 1e-9; x += (bis - von) / 40) ys.push(wert(d.f, x), wert(q, x));
    const y0 = Math.floor(Math.min(...ys)) - 1, y1 = Math.ceil(Math.max(...ys)) + 1, unit = 340 / (x1 - x0), uy = 260 / (y1 - y0);
    const svg = LA.Plot.svg({ x: [x0, x1], y: [y0, y1], unit, uy, ystep: stufe((y1 - y0) / 9), title: T('graph'), fns: [{ f: x => wert(d.f, x), color: BLAU, label: 'f' }].concat(d.q ? [{ f: x => wert(q, x), color: ROT, label: 'g' }] : []) });
    const vb = svg.viewBox.baseVal, X = x => vb.width / 2 + (x - (x0 + x1) / 2) * unit, Y = y => vb.height / 2 - (y - (y0 + y1) / 2) * uy, NS = 'http://www.w3.org/2000/svg';
    for (const { a, b, cls, text } of flaechen || []) {
      const p = []; for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40; p.push(X(x).toFixed(1) + ',' + Y(wert(d.f, x)).toFixed(1)); } for (let i = 40; i >= 0; i--) { const x = a + (b - a) * i / 40; p.push(X(x).toFixed(1) + ',' + Y(wert(q, x)).toFixed(1)); }
      const el = document.createElementNS(NS, 'path'); el.setAttribute('d', 'M' + p.join('L') + 'Z'); el.setAttribute('class', 's25-flaeche ' + (cls || '')); svg.insertBefore(el, svg.firstChild.nextSibling);
      if (text) { const m = (a + b) / 2, t = document.createElementNS(NS, 'text'); t.setAttribute('x', X(m)); t.setAttribute('y', Y((wert(d.f, m) + wert(q, m)) / 2) + 5); t.setAttribute('class', 's25-ftext'); t.textContent = text; svg.append(t); }
    }
    return svg;
  }
  function mount(stage, d, teile, bild) {
    const wrap = h('div', { class: 's25-mat' });
    stage.append(wrap);
    cur = { wrap, d, bild: h('div', { class: 's25-bild' }), notiz: h('div', { class: 's25-notiz' }) };
    wrap.append(...teile.map(x => (typeof x === 'string' ? formel(x) : x)));
    if (bild) { cur.bild.append(bild()); wrap.append(cur.bild); }
    wrap.append(cur.notiz);
  }
  const zeigBild = svg => cur.bild.replaceChildren(svg), notiere = (...x) => cur.notiz.replaceChildren(...x.map(s => formel(s, 'is-zweit')));
  const fTex = d => 'f(x)=' + tex(d.f);

  /* ---------- Eingaben ---------- */
  function eZahl(name) {
    return (entry, d, submit, loesung) => {
      const f = h('button', { type: 'button', class: 'slot s25-luecke', 'aria-label': T('feld.zahl') }), box = h('div', { class: 'slots' }, h('div', { class: 'slot-row' }, h('span', { class: 'slot-op', text: name ? name + ' =' : '=' }), f));
      entry.append(box);
      const api = LA.inputs.luecken(entry, [f], w => submit(w[0]));
      return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: () => api.setze([loesung]) });
    };
  }
  const eTerm = (entry, d, submit, loesung) => { const api = LA.inputs.mathfield(entry, submit, d.f.k ? { label: T('feld.term') } : { label: T('feld.term'), ohne: ['gleich'], dazu: ['ehoch'] }), sol = api.solution; api.solution = () => sol(loesung); return api; };

  /* ---------- Prüfungen ---------- */
  const verschiebe = s => s.replace(/\\[a-zA-Z]+|x/g, m => (m === 'x' ? '(x+1)' : m));
  /** Unterscheiden sich zwei Terme nur um eine Konstante? (Differenz bleibt gleich, wenn x um 1 verschoben wird) */
  function bisAufKonstante(a, b) { const D = '(' + a + ')-(' + b + ')'; return LA.algebra.equivalent(a, b) || LA.algebra.numericEqual(D, verschiebe(D)) === true; }
  function pruefeStamm(d, ans) {
    const A = LA.algebra, roh = String(ans).replace(/^F(\(x\)|\\left\(x\\right\))?=/, ''), s = roh.replace(/\+[cC]$/, ''), F = stammf(d.f);      // „+ c“ ist erlaubt
    if (A.diagnose(s)) return fail('SYNTAX');
    const passt = f => bisAufKonstante(s, tex(f));
    if (passt(F)) {
      if (d.c == null) return { ok: true };
      if (roh !== s) return fail('C_FEHLT', 'C_OFFEN');
      return A.equivalent(s, tex(mitC(F, d.c))) ? { ok: true } : fail('C_FEHLT');
    }
    if (A.equivalent(s, tex(ableitung(d.f)))) return fail('ABLEITUNG');
    if (A.equivalent(s, tex(d.f))) return fail('FUNKTION');
    if (d.f.k) {
      if (passt({ k: [0].concat(d.f.k) })) return fail('FAKTOR');                                                       // nur Exponent erhöht
      if (passt({ k: [0].concat(d.f.k.map((a, i) => a * (i + 1))) })) return fail('FAKTOR', 'FAKTOR_MAL');
      if (d.f.k[0] && passt({ k: [0, 0].concat(F.k.slice(2)) })) return fail('KONSTANTE');                               // Zahl ohne x übersehen
      return fail('WRONG', 'WRONG_STAMM');
    }
    if (passt(Object.assign({}, F, { e: d.f.e })) || passt(Object.assign({}, F, { e: d.f.e * d.f.r }))) return fail('INNERE');
    if (d.f.c && [F.e, d.f.e, d.f.e * d.f.r].some(e => passt({ e, r: d.f.r, c: 0 }))) return fail('KONSTANTE');
    return fail('WRONG', 'WRONG_STAMM');
  }
  function pruefeZahl(ans, soll, codes) {
    const x = lies(ans);
    if (isNaN(x)) return fail('SYNTAX');
    if (near(x, soll)) return { ok: true };
    const c = codes.find(z => near(z[0], x));
    if (c) return fail(c[1], c[2]);
    return Math.abs(x - soll) < 0.02 ? fail('GERUNDET') : fail('WRONG');
  }
  const codesIntegral = d => { const F = stammf(d.f), o = wert(F, d.b), u = wert(F, d.a); return [[-d.i, 'GRENZEN'], [o, 'NUR_OBEN'], [o + u, 'ADDIERT'], [wert(d.f, d.b) - wert(d.f, d.a), 'OHNE_STAMM']]; };
  const codesFlaeche = d => (d.i1 == null ? [[-d.A, 'NEGATIV']] : [[d.i, 'BILANZ'], [Math.abs(d.i), 'BILANZ'], [Math.abs(d.i1), 'EIN_TEIL'], [Math.abs(d.i2), 'EIN_TEIL'], [-d.A, 'NEGATIV']]);
  const codesBilanz = d => (d.frage === 'integral' ? [[d.A, 'BETRAG'], [-d.i, 'VORZEICHEN'], [Math.abs(d.i1), 'EIN_TEIL', 'EIN_TEIL_I'], [Math.abs(d.i2), 'EIN_TEIL', 'EIN_TEIL_I'], [d.i1, 'EIN_TEIL', 'EIN_TEIL_I'], [d.i2, 'EIN_TEIL', 'EIN_TEIL_I']] : codesFlaeche(d));

  /* ---------- Aufgabenbau ---------- */
  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });
  const meta = (ab, competence) => ({ ab, competence });
  const bauStamm = d => {
    const F = stammf(d.f), L = d.c == null ? F : mitC(F, d.c), v = { F: klartext(tex(L)), F0: klartext(tex(F)), P: d.c == null ? '' : 'P(' + num(d.px) + ' | ' + num(d.py) + ')', c: num(d.c || 0), wert: d.c == null ? '' : num(wert(F, d.px)), py: num(d.py || 0) }, art = d.c == null ? (d.f.k ? 'poly' : 'e') : 'punkt';
    return { key: 'stamm' + tex(d.f) + '@' + d.px, prompt: T('stamm.p' + (d.c == null ? '' : '.punkt'), v), data: Object.assign({}, d, { v }), answerType: 'term', solution: tex(L), hints: [hinweis(1, 'stamm.h1.' + art, v), hinweis(2, 'stamm.h2' + (d.c == null ? '' : '.punkt'), v, { show: true })], meta: meta(d.c == null ? 'I' : 'II', 'stamm') };
  };
  function dStamm(level, rng) {
    if (level === 2) { const r = rng.pick([2, 3, -1, -2, 0.5]), e = rng.pick([1, 2, 3, 4, 6, -2]); return ganz(e / r) ? { f: { e, r, c: rng.pick([0, 1, 3, -2, 5]) } } : dStamm(level, rng); }
    const F = [0, rng.int(-5, 5), rng.pick([-3, -2, -1, 0, 1, 2, 3]), rng.pick([-2, -1, 1, 2]), rng.chance(0.3) ? rng.pick([-1, 1]) : 0].map((a, i) => (level === 1 && i > 1 && rng.chance(0.25) ? a / 2 : a));      // Stammfunktion vorgeben, dann sind die Brüche einfach
    while (F[F.length - 1] === 0) F.pop();
    const f = ableitung({ k: F });
    if (f.k.filter(a => a).length < 2) return dStamm(level, rng);
    if (level === 1) return { f };
    const px = rng.pick([-2, -1, 1, 2]), py = rng.int(-4, 6), c = py - wert({ k: F }, px);
    return c && Math.abs(c) <= 20 ? { f, px, py, c } : dStamm(level, rng);
  }
  const ganz = x => near(x, Math.round(x));
  const stamm = {
    generate(level, lp, rng) { return bauStamm(dStamm(level, rng)); }, bau: bauStamm,
    check: (task, ans) => { const c = pruefeStamm(task.data, ans); return c.ok ? { ok: true, praise: T('stamm.ok', task.data.v) } : c; },
    brief: s => klartext(String(s)), label: task => klartext(fTex(task.data)) + ' ' + task.data.v.P, praise: task => T('stamm.ok', task.data.v),
    render(stage, task) { mount(stage, task.data, [fTex(task.data)]); }, input: (entry, task, submit) => eTerm(entry, task.data, submit, task.solution),
    applyHint(hi, task) { if (hi.stage === 2) notiere('F(x)=' + task.solution); }, afterOk: task => notiere('F(x)=' + task.solution), resultText: resultText('stamm')
  };

  const klammer = s => (s[0] === '−' ? '(' + s + ')' : s);
  const bauIntegral = d => {
    const F = stammf(d.f), v = { a: num(d.a), b: num(d.b), F: klartext(tex(F)), Fb: num(wert(F, d.b)), Fa: klammer(num(wert(F, d.a))), i: num(d.i) };
    return { key: 'int' + tex(d.f) + d.a + '_' + d.b, prompt: T('integral.p'), data: Object.assign({}, d, { v }), answerType: 'zahl', solution: num(d.i), hints: [hinweis(1, 'integral.h1', v), hinweis(2, 'integral.h2', v, { show: true })], meta: meta('I', 'integral') };
  };
  const integralM = {
    generate(level, lp, rng) { return bauIntegral(rng.pick(level === 1 ? GRENZEN() : DRITTEL())); }, bau: bauIntegral,
    check: (task, ans) => { const c = pruefeZahl(ans, task.data.i, codesIntegral(task.data)); return c.ok ? { ok: true, praise: T('integral.ok', task.data.v) } : c; },
    brief: String, label: task => klartext(fTex(task.data)) + ', ' + task.data.v.a + ' … ' + task.data.v.b, praise: task => T('integral.ok', task.data.v),
    render(stage, task) { mount(stage, task.data, [fTex(task.data), intTex(task.data)]); }, input: (entry, task, submit) => eZahl('')(entry, task.data, submit, task.solution),
    applyHint(hi, task) { notiere('F(x)=' + tex(stammf(task.data.f))); }, afterOk: task => notiere('F(x)=' + tex(stammf(task.data.f))), resultText: resultText('integral')
  };

  const teile = d => (d.i1 == null ? [{ a: d.a, b: d.b }] : [{ a: d.p, b: 0, cls: d.i1 < 0 ? 'is-unten' : '' }, { a: 0, b: d.q0, cls: d.i2 < 0 ? 'is-unten' : '' }]);
  const kub = d => ({ f: d.f, p: d.p, q0: d.q, i1: d.i1, i2: d.i2, A: d.A, i: d.i });      // q ist bei ZWISCHEN die zweite Funktion
  const spanne = d => (d.i1 == null ? [d.a, d.b] : [d.p, d.q0]);
  const bauFlaeche = d => {
    const art = d.i1 != null ? 'zwei' : d.q ? 'zwischen' : 'eine', v = { a: num(d.a || 0), b: num(d.b || 0), p: num(d.p || 0), q: num(d.q0 || 0), i: num(d.i), i1: num(d.i1 || 0), i2: num(d.i2 || 0), b1: num(Math.abs(d.i1 || 0)), b2: num(Math.abs(d.i2 || 0)), A: num(d.A) };
    return { key: 'fl' + tex(d.f) + (d.q ? tex(d.q) : ''), prompt: T('flaeche.p.' + art, v), data: Object.assign({}, d, { v }), answerType: 'zahl', solution: num(d.A), hints: [hinweis(1, 'flaeche.h1.' + art, v), hinweis(2, 'flaeche.h2.' + art, v, { show: true })], meta: meta('II', 'flaeche') };
  };
  const flaeche = {
    generate(level, lp, rng) { return bauFlaeche(level === 1 ? rng.pick(PARABEL()) : level === 2 ? kub(rng.pick(KUBISCH())) : rng.pick(ZWISCHEN())); }, bau: bauFlaeche,
    check: (task, ans) => { const c = pruefeZahl(ans, task.data.A, codesFlaeche(task.data)); return c.ok ? { ok: true, praise: T('flaeche.ok', task.data.v) } : c; },
    brief: String, label: task => klartext(fTex(task.data)) + (task.data.q ? ', ' + klartext('g(x)=' + tex(task.data.q)) : ''), praise: task => T('flaeche.ok', task.data.v),
    render(stage, task) { const d = task.data; mount(stage, d, [fTex(d)].concat(d.q ? ['g(x)=' + tex(d.q)] : []), () => graph(d, ...spanne(d))); }, input: (entry, task, submit) => eZahl('A')(entry, task.data, submit, task.solution),
    applyHint(hi, task) { const d = task.data; zeigBild(graph(d, ...spanne(d), teile(d))); }, afterOk: task => flaeche.applyHint({}, task), resultText: resultText('flaeche')
  };

  /* ---------- deuten: Flächenbilanz (Zahl) und Integral einer Rate (Auswahl) ---------- */
  const bauBilanz = (d, frage) => {
    const v = { p: num(d.p), q: num(d.q0), b1: num(Math.abs(d.i1)), b2: num(Math.abs(d.i2)), i1: num(d.i1), i2: klammer(num(d.i2)), i: num(d.i), A: num(d.A) };
    return { key: 'bil' + frage + tex(d.f), prompt: T('bilanz.p.' + frage, v), data: Object.assign({}, d, { frage, v }), answerType: 'zahl', solution: num(frage === 'integral' ? d.i : d.A), hints: [hinweis(1, 'bilanz.h1.' + frage, v), hinweis(2, 'bilanz.h2.' + frage, v, { show: true })], meta: meta('II', 'deuten') };
  };
  const RATEN = ['tank', 'rad', 'pflanze', 'strom'];
  const bauRate = (ctx, a, b, lp, rng) => {
    const v = { a, b }, right = T('rate.' + ctx + '.richtig', v), wrong = [[T('rate.' + ctx + '.bestand', v), 'BESTAND'], [T('rate.' + ctx + '.rate', v), 'RATE'], [T('rate.' + ctx + '.mittel', v), 'MITTEL']].slice(0, lp === 'F' ? 2 : 3);
    return { key: 'rate' + ctx + a + '_' + b, prompt: T('rate.p'), data: { ctx, a, b, codes: Object.fromEntries(wrong), v }, answerType: 'choice', solution: right, choices: rng.shuffle([right, ...wrong.map(x => x[0])]).map(x => ({ value: x, label: x })), hints: [hinweis(1, 'rate.h1', v), hinweis(2, 'rate.h2', { richtig: right }, { show: true })], meta: meta('II', 'deuten') };
  };
  const dRate = (lp, rng) => { const a = rng.int(0, 5), b = a + rng.int(2, 5); return bauRate(rng.pick(RATEN), a, b, lp, rng); };
  const deuten = {
    generate(level, lp, rng) { return level === 2 ? dRate(lp, rng) : bauBilanz(kub(rng.pick(KUBISCH())), rng.pick(['integral', 'integral', 'flaeche'])); },
    check(task, ans) {
      const d = task.data;
      if (d.ctx) return ans === task.solution ? { ok: true, praise: T('rate.ok') } : fail(d.codes[ans] || 'WRONG');
      const c = pruefeZahl(ans, d.frage === 'integral' ? d.i : d.A, codesBilanz(d));
      return c.ok ? { ok: true, praise: T('bilanz.ok.' + d.frage, d.v) } : c;
    },
    brief: String, label: task => (task.data.ctx ? T('rate.' + task.data.ctx + '.text') : klartext(fTex(task.data))), praise: task => (task.data.ctx ? T('rate.ok') : T('bilanz.ok.' + task.data.frage, task.data.v)),
    render(stage, task) {
      const d = task.data;
      if (d.ctx) return mount(stage, d, [h('p', { class: 's25-text', text: T('rate.' + d.ctx + '.text') }), intTex(d, T('rate.' + d.ctx + '.name') + '(t)').replace('}x', '}t')]);
      const [a, b] = teile(d); mount(stage, d, d.frage === 'integral' ? [intTex({ a: d.p, b: d.q0 })] : [], () => graph(d, d.p, d.q0, [Object.assign({ text: d.v.b1 }, a), Object.assign({ text: d.v.b2 }, b)]));
    },
    input: (entry, task, submit) => eZahl(task.data.frage === 'flaeche' ? 'A' : '')(entry, task.data, submit, task.solution),
    applyHint(hi, task) { if (hi.stage === 2 && !task.data.ctx && task.data.frage === 'integral') notiere(zahlTex(task.data.i1) + (task.data.i2 < 0 ? '' : '+') + zahlTex(task.data.i2) + '=' + zahlTex(task.data.i)); }, resultText: resultText('deuten')
  };

  /* ---------- aufgabe: Stammfunktion → Integral über ein Flächenstück → Flächeninhalt. Falsche Schritte zählen als Fehlversuch. ---------- */
  const SCHRITTE = [
    { pruefe: (d, w) => pruefeStamm({ f: d.f }, w), ein: (e, d, s) => eTerm(e, { f: d.f }, s, tex(stammf(d.f))), loes: d => tex(stammf(d.f)), h1: 'stamm.h1.poly', p: 'stamm.p' },
    { pruefe: (d, w) => pruefeZahl(w, d.i1, codesIntegral({ f: d.f, a: d.p, b: 0, i: d.i1 })), ein: (e, d, s) => eZahl('')(e, d, s, num(d.i1)), loes: d => num(d.i1), h1: 'integral.h1', p: 'integral.p' },
    { pruefe: (d, w) => pruefeZahl(w, d.A, codesFlaeche(d)), ein: (e, d, s) => eZahl('A')(e, d, s, num(d.A)), loes: d => num(d.A), h1: 'flaeche.h1.zwei', p: 'flaeche.p.zwei' }
  ];
  const aufgabe = {
    generate(level, lp, rng) {
      const d = kub(rng.pick(KUBISCH())), v = { F: klartext(tex(stammf(d.f))), p: num(d.p), q: num(d.q0), i1: num(d.i1), i2: num(d.i2), b1: num(Math.abs(d.i1)), b2: num(Math.abs(d.i2)), A: num(d.A) };
      return { key: 'auf' + tex(d.f), prompt: T('stamm.p', v), data: Object.assign(d, { v }), answerType: 'schritte', solution: SCHRITTE.map(s => s.loes(d)), hints: [hinweis(1, 'stamm.h1.poly', v), hinweis(2, 'aufgabe.h2', v, { show: true })], meta: meta('II', 'aufgabe') };
    },
    check(task, ans) { const c = SCHRITTE[ans.n].pruefe(task.data, ans.wert); return c.ok ? { ok: true, praise: T('aufgabe.ok', task.data.v) } : c; },
    brief: a => klartext(String(a.wert)), label: task => klartext(fTex(task.data)), praise: task => T('aufgabe.ok', task.data.v),
    render(stage, task) { const d = task.data; mount(stage, d, [fTex(d)], () => graph(d, d.p, d.q0)); },
    input(entry, task, submit) {
      const d = task.data, v = d.v, feld = h('div', { class: 's25-feld' });
      let n = 0, api = null;
      entry.append(feld);
      function zeige() {
        const S = SCHRITTE[n];
        if (LA.shell.numpad) { LA.shell.numpad.destroy(); LA.shell.numpad = null; }
        feld.replaceChildren(h('p', { class: 's25-schritt', text: T('schritt', { n: n + 1, von: 3 }) }));
        LA.shell.promptEl.textContent = T(S.p, v);
        task.hints[0] = hinweis(1, S.h1, v);
        if (n === 1) notiere('F(x)=' + tex(stammf(d.f)), intTex({ a: d.p, b: 0 }));
        if (n === 2) notiere('F(x)=' + tex(stammf(d.f)), intTex({ a: d.p, b: 0 }) + '=' + zahlTex(d.i1));
        api = S.ein(feld, d, w => {
          if (!S.pruefe(d, w).ok || n === 2) return submit({ n, wert: w });
          n++;
          LA.shell.coach.say(T('aufgabe.weiter.' + n, v), { state: 'ok', kind: 'ok' });
          zeige();
        });
      }
      zeige();
      return { mark: k => api.mark(k), retry: () => api.retry(), lock: () => api.lock(), solution: () => { if (n < 2) { n = 2; zeige(); } api.solution(); } };
    },
    applyHint(hi, task) { const d = task.data; if (hi.stage === 2) { zeigBild(graph(d, d.p, d.q0, teile(d))); notiere('F(x)=' + tex(stammf(d.f))); } },
    afterOk(task) { aufgabe.applyHint({ stage: 2 }, task); }, resultText: resultText('aufgabe')
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE (Format siehe S19) ---------- */
  const teilA = (modus, st, be, task) => ({ modus, stufe: st, be, task });
  const pruefung = {
    1: [
      rng => { const d = dStamm(3, rng); let a, b, i; do { a = rng.int(-2, 1); b = a + rng.int(1, 3); i = integral(d.f, a, b); } while (!i || !schoen(i, 2)); return [teilA('stamm', 3, 3, bauStamm(d)), teilA('integral', 1, 2, bauIntegral({ f: d.f, a, b, i }))]; },
      rng => { const d = rng.pick(PARABEL().filter(x => x.i < 0)); return [teilA('integral', 1, 3, bauIntegral(d)), teilA('flaeche', 1, 2, bauFlaeche(d))]; }
    ],
    2: [
      rng => { const d = kub(rng.pick(KUBISCH())); return [teilA('stamm', 1, 2, bauStamm({ f: d.f })), teilA('flaeche', 2, 3, bauFlaeche(d))]; },
      rng => [teilA('deuten', 1, 2, bauBilanz(kub(rng.pick(KUBISCH())), 'integral')), teilA('flaeche', 3, 3, bauFlaeche(rng.pick(ZWISCHEN())))]
    ]
  };

  /* ---------- Erklärung ---------- */
  LA.app = {
    modes: { stamm, integral: integralM, flaeche, deuten, aufgabe }, pruefung,
    explanations: {
      integral: {
        steps: () => ['stamm', 'hauptsatz', 'vorzeichen', 'flaeche', 'deuten'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const f = { k: [0, -12, 6, 6] }, i1 = 16, i2 = -2.5, vorher = cur;      // f(x) = 6x(x + 2)(x − 1)
          mount(stage, { f }, [fTex({ f })], () => graph({ f }, -2, 1)); const eigen = cur; cur = vorher;      // die laufende Aufgabe behält ihr Material
          return { show(step, i) {
            const alt = cur; cur = eigen;
            zeigBild(graph({ f }, -2, 1, i === 1 ? [{ a: -2, b: 0 }] : i >= 2 ? [{ a: -2, b: 0 }, { a: 0, b: 1, cls: 'is-unten' }] : []));
            const F = 'F(x)=' + tex(stammf(f)), I1 = intTex({ a: -2, b: 0 }) + '=' + zahlTex(i1), I2 = intTex({ a: 0, b: 1 }) + '=' + zahlTex(i2);
            notiere(...[[F], [F, I1], [I1, I2], ['A=' + zahlTex(i1) + '+' + zahlTex(-i2) + '=' + zahlTex(i1 - i2)], [intTex({ a: -2, b: 1 }) + '=' + zahlTex(i1 + i2)]][i]);
            cur = alt;
          } };
        }
      }
    },
    _test: { wert, tex, integral, PARABEL, KUBISCH, ZWISCHEN, bauBilanz, bauRate, bruch, num }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
