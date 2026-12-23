/* S28 Graphen von f, f′ und F (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben (Analysis, Teil A).
   Modi: ableitung (Graph von f′ wählen) · stamm (Graph einer Stammfunktion bzw. von f wählen) · ablesen (Stellen aus f′) ·
   aussagen (wahr/falsch mit Begründung) · aufgabe (zwei Stellen und der passende Graph von f).
   Alle Funktionen sind ganzrational mit ganzzahligen Stellen. Die y-Achse bleibt unbeschriftet: Es zählt nur der Verlauf.
   Module: plot, mathtasten. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);
  const zahl = x => String(x).replace('-', '−');
  const lies = s => LA.inputs.luecken.lies(s);

  /* ---------- Polynome: Koeffizienten [c0, c1, c2, …] ---------- */
  const wert = (c, x) => c.reduceRight((y, k) => y * x + k, 0);
  const ableiten = c => (c.length > 1 ? c.slice(1).map((k, i) => k * (i + 1)) : [0]);
  const integrieren = c => [0, ...c.map((k, i) => k / (i + 1))];
  const ausNullstellen = (a, ns) => ns.reduce((c, n) => [0, ...c].map((k, i) => k - n * (c[i] || 0)), [a]);

  /* ---------- Sachverhalt: d = { art, a: ±1, ns: Nullstellen von f′ (mit Vielfachheit) } ----------
     art: gerade (f′ linear) · parabel (f′ quadratisch) · drei (f′ 3. Grades, drei Stellen) · sattel (doppelte Nullstelle) */
  const VORRAT = {
    gerade: [[-2], [-1], [1], [2]],
    parabel: [[-3, -1], [-3, 1], [-2, 0], [-1, 1], [-1, 3], [0, 2], [1, 3]],
    drei: [[-3, -1, 1], [-2, 0, 2], [-1, 1, 3], [-3, -1, 2], [-3, 0, 2], [-2, 0, 3], [-2, 1, 3]],
    sattel: [[-2, -2, 1], [-1, -1, 2], [1, 1, -2], [2, 2, -1]]
  };
  const STUFE = { 1: ['gerade', 'parabel'], 2: ['parabel'], 3: ['drei', 'sattel'] };
  const sachverhalt = (art, rng) => ({ art, a: rng.pick([1, -1]), ns: rng.pick(VORRAT[art]) });
  const dfn = d => ausNullstellen(d.a, d.ns);          // f′
  const ffn = d => integrieren(dfn(d));                // f
  const key = d => d.art + d.a + '_' + d.ns.join('_');
  /** eine Kurve: c Koeffizienten, k Faktor, s Verschiebung nach rechts, von/bis Stellen, die sichtbar sein müssen */
  const kurve = (c, d, k = 1, s = 0) => ({ c, k, s, von: Math.min(...d.ns) + s, bis: Math.max(...d.ns) + s, rand: d.art === 'drei' || d.art === 'sattel' ? 0.7 : 1.2 });
  const fx = q => x => q.k * wert(q.c, x - q.s);

  /* ---------- Zeichnen ---------- */
  /** Ausschnitt in y so, dass alles Wichtige und die x-Achse zu sehen sind */
  function bereich(q) {
    const f = fx(q), a = Math.max(-4, q.von - q.rand), b = Math.min(4, q.bis + q.rand);
    let lo = 0, hi = 0;
    for (let i = 0; i <= 120; i++) { const y = f(a + (b - a) * i / 120); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const m = Math.max(hi - lo, 1) * 0.12;
    return [lo - m, hi + m];
  }
  function graph(q, name, klein) {
    const y = bereich(q), unit = klein ? 30 : 40, hoch = klein ? 190 : 250;
    const svg = LA.Plot.svg({ x: [-4, 4], y, unit, uy: hoch / (y[1] - y[0]), step: klein ? 2 : 1, ystep: 1e6, fns: [{ f: fx(q), width: klein ? 3.2 : 2.8 }], title: T('graph', { name }) });
    return h('figure', { class: 's28-graph' + (klein ? ' is-klein' : '') }, h('figcaption', { text: klein ? name : T('graph', { name }) }), svg);
  }
  let cur = null;
  /** d.bild: gegebene Kurve, d.name: ihr Name, d.wahl: [{ b: 'A', q }] */
  function mount(stage, d, spaeter) {
    const wrap = h('div', { class: 's28-mat' + (d.wahl && !spaeter ? ' is-wahl' : '') });
    stage.append(wrap);
    cur = { wrap, d };
    wrap.append(graph(d.bild, d.name));
    if (d.wahl) wrap.append(h('div', { class: 's28-wahl' }, d.wahl.map(o => graph(o.q, o.b, true))));
    cur.notiz = h('p', { class: 's28-notiz' });
    wrap.append(cur.notiz);
  }
  const zeigWahl = b => [...cur.wrap.querySelectorAll('.s28-wahl .s28-graph')].forEach((el, i) => el.classList.toggle('is-mark', cur.d.wahl[i].b === b));
  /** Hilfslinien an den genannten Stellen in den gegebenen Graphen */
  function markiere(stellen) {
    const alt = cur.wrap.querySelector('.s28-graph'), d = cur.d, y = bereich(d.bild);
    const svg = LA.Plot.svg({ x: [-4, 4], y, unit: 40, uy: 250 / (y[1] - y[0]), step: 1, ystep: 1e6, fns: [{ f: fx(d.bild), width: 2.8 }], vlines: stellen.map(x => ({ x })), points: stellen.map(x => ({ x, y: fx(d.bild)(x) })), title: T('graph', { name: d.name }) });
    alt.querySelector('svg').replaceWith(svg);
  }
  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });

  /* ---------- Eingabe „x = ▢“ ---------- */
  function eineLuecke(entry, submit) {
    const f = h('button', { type: 'button', class: 'slot s28-einzel', 'aria-label': 'x' }), box = h('div', { class: 'slots' }, h('div', { class: 'slot-row' }, h('span', { class: 'slot-op', text: 'x =' }), f));
    entry.append(box);
    const api = LA.inputs.luecken(entry, [f], w => submit(w[0]));
    return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: s => api.setze([s]) });
  }

  /* ---------- 1 ableitung und 2 stamm: welcher der drei Graphen passt? ---------- */
  const BUCHSTABEN = ['A', 'B', 'C'];
  function wahlTask(modus, d, namen, richtig, falsche, rng) {
    const alle = rng.shuffle([{ q: richtig, code: null }, ...rng.shuffle(falsche).slice(0, 2)]);
    const wahl = alle.map((o, i) => ({ b: BUCHSTABEN[i], q: o.q })), codes = {};
    alle.forEach((o, i) => { if (o.code) codes[BUCHSTABEN[i]] = o.code; });
    const loesung = BUCHSTABEN[alle.findIndex(o => !o.code)], v = { von: namen[0], nach: namen[1], b: loesung };
    return { key: modus + key(d) + namen[1] + Object.values(codes).join(''), prompt: T(modus + '.p', v), data: { d, bild: modus === 'ableitung' ? kurve(ffn(d), d) : kurve(dfn(d), d), name: namen[0], wahl, codes, v },
      answerType: 'choice', solution: loesung, choices: BUCHSTABEN.map(b => ({ value: b, label: T('wahl', { b }) })),
      hints: [hinweis(1, modus + '.h1', v), hinweis(2, modus + '.h2', Object.assign({ stellen: [...new Set(d.ns)].sort((x, y) => x - y).map(zahl).join(' und ') }, v), { show: true })], meta: { ab: 'II', competence: modus } };
  }
  const verschoben = d => [-2, 2, 1, -1].find(s => !d.ns.map(n => n + s).some(n => Math.abs(n) > 3) && s !== 0) || 1;
  const pruefWahl = (task, ans) => (ans === task.solution ? { ok: true, praise: T('wahl.ok') } : fail(task.data.codes[ans] || 'WRONG', task.data.codes[ans] ? task.data.codes[ans] : null));
  const wahlModus = (id, bau) => ({
    generate(level, lp, rng) { return this.bau(sachverhalt(rng.pick(STUFE[level]), rng), rng); },
    bau, check: pruefWahl, label: task => task.prompt, praise: () => T('wahl.ok'),
    render(stage, task) { mount(stage, task.data); },
    applyHint(hi, task) { if (hi.stage === 2) { markiere([...new Set(task.data.d.ns)]); zeigWahl(task.solution); } },
    afterOk(task) { markiere([...new Set(task.data.d.ns)]); zeigWahl(task.solution); },
    resultText: resultText(id)
  });
  const ableitung = wahlModus('ableitung', (d, rng) => {
    const df = dfn(d), falsche = [{ q: kurve(df, d, -1), code: 'VORZEICHEN' }, { q: kurve(df, d, 1, verschoben(d)), code: 'STELLE' }, { q: kurve(ableiten(df), d), code: 'ZWEIMAL' }];
    return wahlTask('ableitung', d, ['f', 'f′'], kurve(df, d), falsche, rng);
  });
  const stamm = wahlModus('stamm', (d, rng, namen) => {
    const f = ffn(d), falsche = [{ q: kurve(f, d, -1), code: 'VORZEICHEN' }, { q: kurve(f, d, 1, verschoben(d)), code: 'STELLE' }, { q: kurve(ableiten(dfn(d)), d), code: 'ABGELEITET' }];
    return wahlTask('stamm', d, namen || rng.pick([['f′', 'f'], ['f', 'F']]), kurve(f, d), falsche, rng);
  });

  /* ---------- 3 ablesen: Stellen aus dem Graphen von f′ ---------- */
  /** Art der Nullstelle n von f′: max, min oder sattel */
  function art(d, n) {
    const y = x => wert(dfn(d), x), l = y(n - 0.3), r = y(n + 0.3);
    return l > 0 && r < 0 ? 'max' : l < 0 && r > 0 ? 'min' : 'sattel';
  }
  const stellen = d => [...new Set(d.ns)].sort((x, y) => x - y);
  const vonArt = (d, a) => stellen(d).filter(n => art(d, n) === a);
  /** Stellen mit waagerechter Tangente an f′, soweit ganzzahlig (= mögliche Wendestellen) */
  function scheitel(d) { const c = ableiten(dfn(d)); return [-3, -2, -1, 0, 1, 2, 3].filter(x => near(wert(c, x), 0)); }
  /** Was lässt sich eindeutig fragen? */
  function fragen(d) {
    const out = ['max', 'min'].filter(a => vonArt(d, a).length === 1);
    if (d.art === 'parabel' && scheitel(d).length === 1) out.push('wende');
    if (d.art === 'sattel') out.push('sattel');
    return out;
  }
  function loesungVon(d, frage) { return frage === 'wende' ? scheitel(d)[0] : vonArt(d, frage)[0]; }
  function ablesenTask(d, frage) {
    const x = loesungVon(d, frage), codes = [], add = (w, c) => { if (w !== undefined && w !== x && !codes.some(y => y[0] === w)) codes.push([w, c]); };
    if (frage === 'wende') stellen(d).forEach(n => add(n, 'NULL_ABL'));
    else {
      vonArt(d, 'sattel').forEach(n => add(n, 'SATTEL'));
      stellen(d).forEach(n => add(n, frage === 'sattel' ? 'WECHSEL' : 'ART'));
      scheitel(d).forEach(n => add(n, 'EXTREM_ABL'));
    }
    add(-x, 'VORZEICHEN');
    const v = { x: zahl(x) };
    return { key: 'les' + frage + key(d), prompt: T('ablesen.p.' + frage), data: { d, frage, bild: kurve(dfn(d), d), name: 'f′', codes, v }, answerType: 'zahl', solution: zahl(x),
      hints: [hinweis(1, 'ablesen.h1.' + frage, v), hinweis(2, 'ablesen.h2.' + frage, v, { show: true })], meta: { ab: frage === 'max' || frage === 'min' ? 'I' : 'II', competence: 'ablesen' } };
  }
  function pruefeStelle(data, ans, x) {
    const w = lies(ans);
    if (isNaN(w)) return fail('SYNTAX');
    if (near(w, x)) return { ok: true };
    const c = data.codes.find(y => near(y[0], w));
    return c ? fail(c[1]) : fail('WRONG');
  }
  const ARTEN_JE_STUFE = { 1: ['gerade', 'parabel'], 2: ['parabel'], 3: ['drei', 'sattel'] };
  /** Sachverhalt, zu dem sich die gewünschte Frage stellen lässt */
  const mitFrage = (arten, rng, passt) => { let d; do d = sachverhalt(rng.pick(arten), rng); while (!fragen(d).some(passt)); return d; };
  const ablesen = {
    generate(level, lp, rng) {
      const d = mitFrage(ARTEN_JE_STUFE[level], rng, f => level !== 2 || f === 'wende'), moeglich = fragen(d);
      return this.bau(d, level === 2 ? (rng.chance(0.7) ? 'wende' : rng.pick(moeglich)) : rng.pick(moeglich));
    },
    bau: ablesenTask,
    check: (task, ans) => { const c = pruefeStelle(task.data, ans, loesungVon(task.data.d, task.data.frage)); return c.ok ? { ok: true, praise: T('ablesen.ok.' + task.data.frage, task.data.v) } : c; },
    brief: String, label: task => task.prompt, praise: task => T('ablesen.ok.' + task.data.frage, task.data.v),
    render(stage, task) { mount(stage, task.data); },
    input(entry, task, submit) { const api = eineLuecke(entry, submit), sol = api.solution; api.solution = t => sol(t.solution); return api; },
    applyHint(hi, task) { if (hi.stage === 2) markiere([loesungVon(task.data.d, task.data.frage)]); },
    afterOk(task) { markiere([loesungVon(task.data.d, task.data.frage)]); },
    resultText: resultText('ablesen')
  };

  /* ---------- 4 aussagen: wahr oder falsch, mit Begründung ---------- */
  const janein = w => T(w ? 'wahr' : 'falsch');
  /** Intervall der Länge 1, auf dem f′ weder Vorzeichen noch Steigrichtung wechselt */
  function intervall(d, rng) {
    const sperr = [...d.ns, ...[-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3].filter(x => near(wert(ableiten(dfn(d)), x), 0))];
    const c2 = ableiten(dfn(d)), frei = [-3, -2, -1, 0, 1, 2].filter(a => !sperr.some(x => x > a && x < a + 1)
      && Math.sign(wert(c2, a + 0.05)) === Math.sign(wert(c2, a + 0.95)) && Math.sign(wert(c2, a + 0.05)) === Math.sign(wert(c2, a + 0.5)) && wert(c2, a + 0.5) !== 0);
    const a = rng.pick(frei);
    return [a, a + 1];
  }
  /** typ: mono (f steigt/fällt) · kruemm (links/rechts) · extrem (Max/Min bei x0) · wende (Wendepunkt bei x0) */
  function aussageTask(d, typ, lp, rng) {
    const df = dfn(d), c2 = ableiten(df);
    let v, richtig, falsche, wahr;
    if (typ === 'mono' || typ === 'kruemm') {
      const [a, b] = intervall(d, rng), m = a + 0.5, pos = wert(df, m) > 0, steigt = wert(c2, m) > 0, behauptet = rng.chance(0.5);
      wahr = behauptet === (typ === 'mono' ? pos : steigt);
      const gut = T(typ === 'mono' ? (pos ? 'g.positiv' : 'g.negativ') : (steigt ? 'g.steigt' : 'g.faellt'));
      const anders = typ === 'mono' ? ['g.steigt', 'g.faellt'] : ['g.positiv', 'g.negativ'];
      v = { a: zahl(a), b: zahl(b), was: T(typ === 'mono' ? (behauptet ? 'w.steigend' : 'w.fallend') : (behauptet ? 'w.links' : 'w.rechts')) };
      richtig = T('u', { u: janein(wahr), g: gut });
      falsche = [[T('u', { u: janein(!wahr), g: gut }), 'SCHLUSS'], [T('u', { u: janein(true), g: T(anders[0]) }), 'STEIGUNG'], [T('u', { u: janein(false), g: T(anders[1]) }), 'STEIGUNG']];
    } else if (typ === 'extrem') {
      const kandidaten = [...stellen(d), ...scheitel(d)], x0 = rng.pick(kandidaten), was = rng.pick(['max', 'min']);
      const ist = stellen(d).includes(x0) ? art(d, x0) : 'keine';
      wahr = ist === was;
      const fakt = { max: T('u', { u: janein(was === 'max'), g: T('g.plusminus') }), min: T('u', { u: janein(was === 'min'), g: T('g.minusplus') }),
        keine: T('u', { u: janein(false), g: T('g.nichtnull') }), sattel: T('u', { u: janein(false), g: T('g.keinwechsel') }) };
      v = { x: zahl(x0), was: T('w.' + was) };
      richtig = fakt[ist];
      falsche = Object.entries(fakt).filter(([k]) => k !== ist).map(([k, s]) => [s, k === 'keine' ? 'NICHT_NULL' : k === 'sattel' ? 'WECHSEL' : 'RICHTUNG']);
      falsche.push([T('u', { u: janein(true), g: T(was === 'max' ? 'g.hochpunkt' : 'g.tiefpunkt') }), 'STEIGUNG']);
    } else {
      const x0 = rng.pick([...stellen(d), ...scheitel(d)]);
      wahr = scheitel(d).includes(x0);
      v = { x: zahl(x0) };
      richtig = T('u', { u: janein(wahr), g: T(wahr ? 'g.extremum' : 'g.keinextremum') });
      falsche = [[T('u', { u: janein(!wahr), g: T(wahr ? 'g.keinextremum' : 'g.extremum') }), 'SCHLUSS'], [T('u', { u: janein(true), g: T('g.null') }), 'NULL_WENDE'], [T('u', { u: janein(false), g: T('g.nichtnull') }), 'NULL_WENDE']];
    }
    falsche = rng.shuffle(falsche.filter(f => f[0] !== richtig)).slice(0, lp === 'F' ? 2 : 3);
    const codes = Object.fromEntries(falsche);
    v.satz = T('a.' + typ, v);
    v.richtig = richtig;
    return { key: 'aus' + typ + key(d) + (v.a || v.x) + (v.was || ''), prompt: T('aussagen.p', v), data: { d, typ, bild: kurve(df, d), name: 'f′', codes, v }, answerType: 'choice', solution: richtig,
      choices: rng.shuffle([richtig, ...falsche.map(x => x[0])]).map(x => ({ value: x, label: x })),
      hints: [hinweis(1, 'aussagen.h1.' + typ, v), hinweis(2, 'aussagen.h2', v, { show: true })], meta: { ab: 'II', competence: 'aussagen' } };
  }
  const markeVon = data => (data.v.a !== undefined ? [lies(data.v.a), lies(data.v.b)] : [lies(data.v.x)]);
  const aussagen = {
    generate(level, lp, rng) {
      const d = sachverhalt(rng.pick(level === 1 ? ['parabel'] : ['parabel', 'drei', 'sattel']), rng);
      const typen = level === 1 ? ['mono', 'extrem'] : d.art === 'drei' ? ['mono', 'kruemm', 'extrem'] : ['kruemm', 'extrem', 'wende'];
      return this.bau(d, rng.pick(typen), lp, rng);
    },
    bau: aussageTask,
    check: (task, ans) => (ans === task.solution ? { ok: true, praise: T('aussagen.ok') } : fail(task.data.codes[ans] || 'WRONG', task.data.codes[ans] ? 'a.' + task.data.codes[ans] : null)),
    label: task => task.prompt, praise: () => T('aussagen.ok'),
    render(stage, task) { mount(stage, task.data); },
    applyHint(hi, task) { if (hi.stage === 2) markiere(markeVon(task.data)); },
    afterOk(task) { markiere(markeVon(task.data)); },
    resultText: resultText('aussagen')
  };

  /* ---------- 5 aufgabe: zwei Stellen aus f′, dann der Graph von f. Falsche Schritte zählen als Fehlversuch. ---------- */
  const aufgabe = {
    generate(level, lp, rng) {
      const kind = level === 2 ? 'parabel' : 'sattel', zweite = level === 2 ? 'wende' : 'sattel';
      const d = mitFrage([kind], rng, f => f === zweite), erste = rng.pick(fragen(d).filter(f => f === 'max' || f === 'min'));
      const t1 = ablesenTask(d, erste), t2 = ablesenTask(d, zweite), t3 = stamm.bau(d, rng, ['f′', 'f']);
      return { key: 'aufg' + t1.key + t3.key, prompt: t1.prompt, data: { d, bild: t1.data.bild, name: 'f′', wahl: t3.data.wahl, t1: t1.data, t2: t2.data, t3: t3.data, p: [t1.prompt, t2.prompt, T('aufgabe.p3')] },
        answerType: 'schritte', solution: [t1.solution, t2.solution, t3.solution], hints: [t1.hints[0], hinweis(2, 'aufgabe.h2', { a: t1.hints[1].text, b: t2.hints[1].text, c: t3.solution }, { show: true })], meta: { ab: 'II', competence: 'aufgabe' } };
    },
    check(task, ans) {
      const d = task.data;
      const c = ans.n < 2 ? pruefeStelle([d.t1, d.t2][ans.n], ans.wert, loesungVon(d.d, [d.t1, d.t2][ans.n].frage)) : pruefWahl({ solution: task.solution[2], data: d.t3 }, ans.wert);
      return c.ok ? { ok: true, praise: T('aufgabe.ok') } : c;
    },
    brief: ans => String(ans.wert), label: task => task.data.p.join(' '), praise: () => T('aufgabe.ok'),
    render(stage, task) { mount(stage, task.data, true); },
    input(entry, task, submit) {
      const d = task.data, feld = h('div', { class: 's28-feld' });
      let n = 0, api = null;
      entry.append(feld);
      const wahl = cur.wrap.querySelector('.s28-wahl');
      wahl.hidden = true;      // die drei Graphen von f würden die ersten beiden Schritte verraten
      function knoepfe() {
        wahl.hidden = false; cur.wrap.classList.add('is-wahl');
        const bs = BUCHSTABEN.map(b => h('button', { type: 'button', class: 'btn choice', text: T('wahl', { b }), onclick: () => submit({ n: 2, wert: b }) }));
        // Die Zahlentastatur abbauen, sonst setzt der Kern „Weiter“ in die nicht mehr angezeigte Tastatur
        if (LA.shell.numpad) { LA.shell.numpad.destroy(); LA.shell.numpad = null; }
        LA.shell.choiceBtns = bs;
        feld.append(h('div', { class: 'choices' }, bs));
        return { mark() {}, retry() {}, lock: () => bs.forEach(x => { x.disabled = true; }), solution: s => bs.forEach((x, i) => x.classList.toggle('is-sel', BUCHSTABEN[i] === s)) };
      }
      function zeige() {
        feld.replaceChildren(h('p', { class: 's28-schritt', text: T('schritt', { n: n + 1, von: 3 }) }));
        LA.shell.promptEl.textContent = d.p[n];
        if (n) task.hints[0] = n === 1 ? hinweis(1, 'ablesen.h1.' + d.t2.frage, d.t2.v) : hinweis(1, 'stamm.h1', d.t3.v);
        const weiter = wert => {
          if (!aufgabe.check(task, { n, wert }).ok) return submit({ n, wert });
          api.lock(); n++;
          LA.shell.coach.say(T('aufgabe.weiter.' + n, { x: wert }), { state: 'ok', kind: 'ok' });
          zeige();
        };
        api = n < 2 ? eineLuecke(feld, weiter) : knoepfe();
      }
      zeige();
      return { mark: k => api.mark(k), retry: () => api.retry(), lock: () => api.lock(), solution: () => { if (n < 2) { n = 2; zeige(); } api.solution(task.solution[2]); } };
    },
    applyHint(hi, task) { if (hi.stage === 2) { markiere(stellen(task.data.d)); zeigWahl(task.solution[2]); } },
    afterOk(task) { markiere(stellen(task.data.d)); zeigWahl(task.solution[2]); },
    resultText: resultText('aufgabe')
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE, Teilaufgaben an derselben Funktion (Format siehe S19) ---------- */
  const teilA = (modus, stufe, be, task) => ({ modus, stufe, be, task });
  const pruefung = {
    1: [
      rng => { const d = sachverhalt('parabel', rng); return [teilA('ablesen', 1, 2, ablesen.bau(d, rng.pick(['max', 'min']))), teilA('stamm', 2, 3, stamm.bau(d, rng, ['f′', 'f']))]; },
      rng => { const d = sachverhalt('parabel', rng); return [teilA('aussagen', 1, 2, aussagen.bau(d, 'mono', 'S', rng)), teilA('aussagen', 1, 3, aussagen.bau(d, 'extrem', 'S', rng))]; }
    ],
    2: [
      rng => { const d = mitFrage(['parabel'], rng, f => f === 'wende'); return [teilA('ablesen', 2, 2, ablesen.bau(d, 'wende')), teilA('aussagen', 2, 3, aussagen.bau(d, 'kruemm', 'S', rng))]; },
      rng => { const d = sachverhalt('sattel', rng); return [teilA('ablesen', 3, 2, ablesen.bau(d, 'sattel')), teilA('stamm', 3, 3, stamm.bau(d, rng, ['f′', 'f']))]; }
    ]
  };

  /* ---------- Erklärung ---------- */
  const BSP = { art: 'parabel', a: 1, ns: [-1, 3] };
  LA.app = {
    modes: { ableitung, stamm, ablesen, aussagen, aufgabe }, pruefung,
    explanations: {
      graphen: {
        steps: () => ['steigung', 'extrem', 'wende', 'zurueck'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const vorher = cur, bilder = [{ bild: kurve(ffn(BSP), BSP), name: 'f' }, { bild: kurve(dfn(BSP), BSP), name: 'f′' }];
          const kisten = bilder.map(b => { const box = h('div', { class: 's28-erk' }); mount(box, b); return { box, cur }; });
          cur = vorher;      // die laufende Aufgabe behält ihr Material
          stage.append(h('div', { class: 's28-paar' }, kisten.map(k => k.box)));
          return { show(step, i) {
            const alt = cur;
            for (const k of kisten) { cur = k.cur; markiere(i === 1 ? [-1, 3] : i === 2 ? [1] : []); }
            cur = alt;
          } };
        }
      }
    },
    _test: { wert, dfn, ffn, ableiten, fx, art, scheitel, fragen, loesungVon, sachverhalt, VORRAT }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
