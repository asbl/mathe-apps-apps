/* S27 Vierfeldertafel (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben (Stochastik, Prüfungsteil A).
   Modi: ausfuellen (Tafel ergänzen) · rechnen (Ereignisse und bedingte Wahrscheinlichkeiten) · unabhaengig
   (prüfen oder Schnitt bestimmen) · term (Ereignis zu einem Term) · aufgabe (Tafel, Rückschluss und Unabhängigkeit).
   Eingabe: Lücken direkt in der Tafel bzw. „P = ▢“ mit LA.MathTasten; erlaubt sind Dezimalzahlen und Brüche.
   Reihenfolge der Felder überall: [A∩B, A∩B̄, A, Ā∩B, Ā∩B̄, Ā, B, B̄]. Texte in texts.json, Sachverhalte in data.js. */
(function (g) {
  'use strict';
  const LA = g.LA, SACH = LA.s27;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);

  /* ---------- Zahlen ---------- */
  const dez = n => String(Math.round(n * 1e6) / 1e6).replace('.', ',');
  const ggt = (a, b) => (b ? ggt(b, a % b) : a);
  const bruch = (z, n) => { const k = ggt(z, n); return z === n ? '1' : z / k + '/' + n / k; };
  const lies = s => LA.inputs.luecken.lies(s);            // „0,4“, „2/5“, „0,32/0,5“ → Zahl, sonst NaN

  /* ---------- Sachverhalt: d = { sach, stufe, n, z: [AB, AB̄, ĀB, ĀB̄] in Hundertsteln, a, c } ----------
     a = Anteil von A, c = Anteil von B unter A (beide in Zehnteln); n > 0: Tafel mit Anzahlen (Stufe 3). */
  function sachverhalt(stufe, rng, unabh) {
    for (;;) {
      const a = rng.int(2, 8), c = rng.int(1, 9), e = unabh ? c : rng.int(1, 9);
      const z = [a * c, a * (10 - c), (10 - a) * e, (10 - a) * (10 - e)], A = a * 10, B = z[0] + z[2];
      // verschiedene Werte, damit jeder Fehler eindeutig zu erkennen ist
      if (a === 5 || c === 5 || B === 50 || A === B || A + B === 100 || (!unabh && (e === c || Math.abs(z[0] * 100 - A * B) < 300))) continue;
      return { sach: rng.pick(Object.keys(SACH)), stufe, n: stufe === 3 ? rng.pick([200, 300, 400, 500]) : 0, z, a, c };
    }
  }
  const S = d => SACH[d.sach];
  /** die acht Felder in Hundertsteln */
  const felder = d => { const [p, q, r, s] = d.z; return [p, q, p + q, r, s, r + s, p + r, q + s]; };
  const gesamt = d => d.n || 1;
  const werte = d => felder(d).map(v => v * gesamt(d) / 100);
  const zeig = d => werte(d).map(dez);
  /** Wahrscheinlichkeiten P(A), P(B), P(A∩B) */
  const pr = d => ({ a: d.a / 10, b: (d.z[0] + d.z[2]) / 100, ab: d.z[0] / 100 });
  function text(d, art) {
    const f = felder(d), k = S(d).k, v = { A: k[0], B: k[1], a: f[2], b: f[6], ab: f[0], c: d.c * 10, n: d.n, nb: f[6] * d.n / 100 };
    return (T('sach.' + d.sach) + ' ' + T('text.' + (art || d.stufe), v)).replace(/ %/g, ' %');
  }
  const name = (d, k, neg) => S(d).namen[k] + (neg ? '̅' : '');       // Ā mit Überstrich
  /** Ereignis in Worten; art: und (i, j) · oder · genau · nichtbeide · bed (B unter A) · bedB (A unter B) · soloA · soloB */
  function ereignis(d, art, i = 0, j = 0) {
    const s = S(d);
    return T('e.' + art, { A: s.A[i], B: s.B[j] });
  }

  /* ---------- Tafel zeichnen ---------- */
  let cur = null;
  /** opts.luecken: alle acht Felder als Eingabe; sonst nur die Felder aus opts.zeige */
  function tafel(d, opts) {
    const tb = h('table', { class: 's27-tafel' }), w = zeig(d);
    const kopf = t => h('th', { scope: 'col', text: t });
    tb.append(h('tr', {}, h('th', {}), kopf(name(d, 1)), kopf(name(d, 1, 1)), kopf('gesamt')));
    cur.zellen = [];
    [name(d, 0), name(d, 0, 1), 'gesamt'].forEach((zeile, r) => {
      const tr = h('tr', {}, h('th', { scope: 'row', text: zeile }));
      for (let s = 0; s < 3; s++) {
        const k = r * 3 + s;
        if (k === 8) { tr.append(h('td', {}, h('span', { class: 's27-wert', text: String(gesamt(d)) }))); continue; }
        const el = opts.luecken ? h('button', { type: 'button', class: 'slot s27-luecke', 'aria-label': T('luecke', { z: zeile, s: s === 2 ? 'gesamt' : name(d, 1, s) }) })
          : h('span', { class: 's27-wert', text: opts.zeige.includes(k) ? w[k] : '' });
        cur.zellen[k] = el;
        tr.append(h('td', {}, el));
      }
      tb.append(tr);
    });
    return tb;
  }
  /** opts: luecken | zeige (Feldnummern) · nurText · art (Textart, sonst die Stufe) */
  function mount(stage, d, opts) {
    const wrap = h('div', { class: 's27-mat' });
    stage.append(wrap);
    cur = { wrap, d, zellen: [] };
    const intro = T('sach.' + d.sach), ganz = text(d, opts.art);      // die Einleitung ohne Zahlen entfällt auf dem Handy
    wrap.append(h('p', { class: 's27-text' }, h('span', { class: 's27-intro', text: intro + ' ' }), ganz.slice(intro.length + 1)));
    if (opts.nurText) return;      // Prüfung: Die Tafel würde eine andere Teilaufgabe lösen
    wrap.append(tafel(d, opts), h('p', { class: 's27-legende', text: T('legende', { A: name(d, 0), a: S(d).legende[0], B: name(d, 1), b: S(d).legende[1] }) }));
  }
  const fuellen = () => zeig(cur.d).forEach((w, k) => { const z = cur.zellen[k]; if (z) { z.textContent = w; z.classList.remove('is-falsch', 'is-active'); } });
  const markiere = nr => cur.zellen.forEach((z, k) => z && z.parentNode.classList.toggle('is-mark', nr.includes(k)));

  /* ---------- Eingabe ---------- */
  function eineLuecke(entry, submit) {
    const f = h('button', { type: 'button', class: 'slot s27-einzel', 'aria-label': 'P' }), box = h('div', { class: 'slots' }, h('div', { class: 'slot-row' }, h('span', { class: 'slot-op', text: 'P =' }), f));
    entry.append(box);
    const api = LA.inputs.luecken(entry, [f], w => submit(w[0]));
    return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: s => api.setze([s]) });
  }
  function tafelLuecken(entry, submit) {
    const zellen = cur.zellen.filter(Boolean), box = zellen[0].closest('table'), d = cur.d;
    const api = LA.inputs.luecken(entry, zellen, submit, { onTippen: i => zellen[i].classList.remove('is-falsch') });
    return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: () => api.setze(zeig(d)),
      zeigFehler: () => api.werte.forEach((w, i) => zellen[i].classList.toggle('is-falsch', !!w && !near(lies(w), werte(d)[i]))) });
  }

  /* ---------- Prüfungen ---------- */
  function pruefeTafel(d, ans) {
    const w = ans.map(lies), soll = werte(d), N = gesamt(d), p = pr(d);
    if (w.some(isNaN)) return fail('SYNTAX');
    if (w.some(x => x < 0)) return fail('NEGATIV');
    if (!d.n && w.some(x => x > 1)) return fail('PROZENT');
    if (d.n && w.every(x => x <= 1)) return fail('ANTEIL');
    if (w.every((x, i) => near(x, soll[i]))) return { ok: true };
    if (d.stufe > 1 && near(w[0], d.c / 10 * N)) return fail('BEDINGT_ALS_SCHNITT');
    if (near(w[2], p.b * N) && near(w[6], p.a * N)) return fail('VERTAUSCHT');
    const s = (i, j, k) => near(w[i] + w[j], k);
    if (!(s(0, 1, w[2]) && s(3, 4, w[5]) && s(0, 3, w[6]) && s(1, 4, w[7]) && s(2, 5, N) && s(6, 7, N))) return fail('SUMME');
    return fail('WRONG', 'WRONG_TAFEL');
  }
  /** z = { p: Ergebnis, codes: [[Wert, Code], …] } – bekannte falsche Rechnungen */
  function pruefeZahl(ans, z) {
    const w = lies(ans);
    if (isNaN(w)) return fail('SYNTAX');
    if (near(w, z.p)) return { ok: true };
    const c = z.codes.find(x => near(x[0], w));
    if (c) return fail(c[1]);
    if (w > 1) return fail('PROZENT');
    if (w < 0) return fail('NEGATIV');
    return Math.abs(w - z.p) < 0.006 ? fail('GERUNDET') : fail('WRONG');
  }
  const eindeutig = z => z.codes.every(c => !near(c[0], z.p));

  const key = d => d.sach + d.stufe + '_' + d.n + '_' + d.z.join('_');
  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });
  const basis = d => ({ A: name(d, 0), B: name(d, 1), Aq: name(d, 0, 1), Bq: name(d, 1, 1) });

  /* ---------- 1 ausfuellen ---------- */
  const ausfuellen = {
    generate(level, lp, rng) { return this.bau(sachverhalt(level, rng)); },
    bau(d) {
      const w = zeig(d), v = Object.assign(basis(d), { a: w[2], b: w[6], ab: w[0], c: d.c * 10, n: d.n, werte: w.slice(0, 2).join(' | ') + ' | ' + w[2] + '; ' + w.slice(3, 5).join(' | ') + ' | ' + w[5] + '; ' + w[6] + ' | ' + w[7] });
      return { key: 'tafel' + key(d), prompt: T('ausfuellen.p' + (d.n ? '.anzahl' : '')), data: d, answerType: 'tafel', solution: w,
        hints: [hinweis(1, 'ausfuellen.h1.' + d.stufe, v), hinweis(2, 'ausfuellen.h2', v, { show: true })], meta: { ab: d.stufe === 1 ? 'I' : 'II', competence: 'ausfuellen' } };
    },
    check: (task, ans) => { const c = pruefeTafel(task.data, ans); return c.ok ? { ok: true, praise: T('ausfuellen.ok') } : c; },
    brief: ans => [].concat(ans).join(' | '), label: task => text(task.data), praise: () => T('ausfuellen.ok'),
    render(stage, task) { mount(stage, task.data, { luecken: true }); },
    input(entry, task, submit) { return (cur.api = tafelLuecken(entry, submit)); },
    applyHint(hi) { if (hi.stage === 2) fuellen(); else if (cur.api) cur.api.zeigFehler(); },
    resultText: resultText('ausfuellen')
  };

  /* ---------- 2 rechnen ---------- */
  const GEGEBEN = [0, 2, 6];      // Felder, die der Text der Stufen 1 und 2 festlegt: A∩B, A, B
  function rechnung(d, art) {
    const { a, b, ab } = pr(d), oder = a + b - ab;
    if (art === 'nurA') { const p = a - ab; return { p, felder: [1], weg: dez(a) + ' − ' + dez(ab), codes: [[a, 'RAND'], [ab, 'FALSCHE_ZELLE'], [b - ab, 'FALSCHE_ZELLE'], [1 - p, 'GEGENEREIGNIS']] }; }
    if (art === 'oder') return { p: oder, felder: [0, 1, 3], weg: dez(a) + ' + ' + dez(b) + ' − ' + dez(ab), codes: [[a + b, 'ODER_ADDIERT'], [oder - ab, 'GENAU'], [ab, 'UND_ODER'], [1 - oder, 'GEGENEREIGNIS']] };
    if (art === 'genau') return { p: oder - ab, felder: [1, 3], weg: dez(a - ab) + ' + ' + dez(b - ab), codes: [[oder, 'GENAU'], [a + b, 'ODER_ADDIERT'], [1 - oder + ab, 'GEGENEREIGNIS']] };
    if (art === 'weder') return { p: 1 - oder, felder: [4], weg: '1 − (' + dez(a) + ' + ' + dez(b) + ' − ' + dez(ab) + ')', codes: [[1 - a - b, 'ODER_ADDIERT'], [1 - ab, 'UND_ODER'], [oder, 'GEGENEREIGNIS']] };
    // bedingte Wahrscheinlichkeit: bed = B unter A, bedB = A unter B
    const von = art === 'bed' ? a : b, andere = art === 'bed' ? b : a, N = gesamt(d), x = Math.round(ab * d.n || ab * 100), y = Math.round(von * d.n || von * 100);
    return { p: ab / von, s: bruch(x, y), felder: [0, art === 'bed' ? 2 : 6], weg: dez(ab * N) + ' : ' + dez(von * N), codes: [[ab, 'BEZUG_ALLE'], [ab / andere, 'UMGEKEHRT'], [andere, 'OHNE_BEDINGUNG'], [von, 'NUR_BEDINGUNG']] };
  }
  const ARTEN = { 1: ['nurA', 'oder', 'genau', 'weder'], 3: ['bed', 'bedB'] };
  /** Sachverhalt, bei dem jeder typische Fehler vom richtigen Ergebnis verschieden ist */
  function mitRechnung(stufe, rng, art) { let d; do d = sachverhalt(stufe, rng); while (!eindeutig(rechnung(d, art))); return d; }
  const rechnen = {
    generate(level, lp, rng) { const art = rng.pick(ARTEN[level]); return this.bau(mitRechnung(level, rng, art), art); },
    bau(d, art) {
      const z = rechnung(d, art), bed = art === 'bed' || art === 'bedB';
      const s = S(d), v = { weg: z.weg, p: z.s || dez(z.p) };
      if (bed) Object.assign(v, { bekannt: T('e.satz', { x: (art === 'bed' ? s.A : s.B)[0] }), frage: T('e.sie', { x: (art === 'bed' ? s.B : s.A)[0] }) });
      else v.ereignis = art === 'nurA' ? ereignis(d, 'und', 0, 1) : art === 'weder' ? ereignis(d, 'und', 1, 1) : ereignis(d, art);
      return { key: art + key(d), prompt: T(bed ? 'rechnen.bed' : 'rechnen.p', v), data: Object.assign({}, d, { erg: z, v, bed }), answerType: 'zahl', solution: v.p,
        hints: [hinweis(1, 'rechnen.h1.' + art, v), hinweis(2, 'rechnen.h2', v, { show: true })], meta: { ab: bed ? 'II' : 'I', competence: 'rechnen' } };
    },
    check: (task, ans) => { const c = pruefeZahl(ans, task.data.erg); return c.ok ? { ok: true, praise: T('rechnen.ok', task.data.v) } : c; },
    brief: String, label: task => T(task.data.bed ? 'rechnen.bed' : 'rechnen.p', task.data.v), praise: task => T('rechnen.ok', task.data.v),
    render(stage, task, ctx) { const d = task.data; mount(stage, d, { nurText: !!(ctx && ctx.pruefung), zeige: d.n ? [0, 1, 2, 3, 4, 5, 6, 7] : GEGEBEN }); },
    input(entry, task, submit) { const api = eineLuecke(entry, submit), sol = api.solution; api.solution = t => sol(t.solution); return api; },
    applyHint(hi, task) { if (hi.stage === 2) fuellen(); markiere(task.data.erg.felder); },
    afterOk(task) { fuellen(); markiere(task.data.erg.felder); },
    resultText: resultText('rechnen')
  };

  /* ---------- 3 unabhaengig: Stufe 1 entscheiden und begründen, Stufe 3 den Schnitt bestimmen ---------- */
  function produkt(d) {
    const { a, b } = pr(d), p = a * b;
    return { p, felder: [0, 2, 6], codes: [[a + b, 'ADDIERT'], [0, 'DISJUNKT'], [Math.min(a, b), 'KLEINER'], [Math.abs(a - b), 'DIFFERENZ']] };
  }
  const unabhaengig = {
    generate(level, lp, rng) {
      if (level === 3) { let d; do d = sachverhalt(2, rng); while (!eindeutig(produkt(d))); return this.bauWert(d); }
      return this.bauUrteil(sachverhalt(1, rng, rng.chance(0.5)), lp, rng);
    },
    bauUrteil(d, lp, rng) {
      const { a, b, ab } = pr(d), ja = near(a * b, ab), v = Object.assign(basis(d), { a: dez(a), b: dez(b), ab: dez(ab), prod: dez(a * b), sum: dez(a + b) });
      const richtig = T(ja ? 'u.ja' : 'u.nein', v);      // der falsche Schluss hat dieselbe Satzform, damit die Form nichts verrät
      let falsche = [[T(ja ? 'u.nein' : 'u.ja', v), 'FALSCHER_SCHLUSS'], [T('u.null', v), 'NICHT_NULL'], [T('u.summe', v), 'SUMME_STATT_PRODUKT']];
      if (lp === 'F') falsche = falsche.slice(0, 2);
      const codes = Object.fromEntries(falsche);
      return { key: 'urteil' + key(d), prompt: T('unabhaengig.p', v), data: Object.assign({}, d, { codes, v, art: 1 }), answerType: 'choice', solution: richtig,
        choices: rng.shuffle([richtig, ...falsche.map(x => x[0])]).map(x => ({ value: x, label: x })),
        hints: [hinweis(1, 'unabhaengig.h1', v), hinweis(2, 'unabhaengig.h2', Object.assign({ satz: richtig }, v), { show: true })], meta: { ab: 'II', competence: 'unabhaengig' } };
    },
    bauWert(d) {
      const z = produkt(d), { a, b } = pr(d), v = Object.assign(basis(d), { a: dez(a), b: dez(b), p: dez(z.p) });
      return { key: 'wert' + key(d), prompt: T('unabhaengig.wert', v), data: Object.assign({}, d, { erg: z, v, art: 3 }), answerType: 'zahl', solution: v.p,
        hints: [hinweis(1, 'unabhaengig.wert.h1', v), hinweis(2, 'unabhaengig.wert.h2', v, { show: true })], meta: { ab: 'II', competence: 'unabhaengig' } };
    },
    check(task, ans) {
      const d = task.data;
      if (d.art === 3) { const c = pruefeZahl(ans, d.erg); return c.ok ? { ok: true, praise: T('unabhaengig.ok') } : c; }
      return ans === task.solution ? { ok: true, praise: T('unabhaengig.ok') } : fail(d.codes[ans] || 'WRONG');
    },
    brief: String, label: task => task.prompt, praise: () => T('unabhaengig.ok'),
    render(stage, task, ctx) { const d = task.data; mount(stage, d, { nurText: !!(ctx && ctx.pruefung), art: d.art === 3 ? 'rand' : 1, zeige: d.art === 3 ? [2, 6] : GEGEBEN }); },
    input: rechnen.input,      // nur für die Zahl (Stufe 3); Auswahlknöpfe baut der Kern selbst
    applyHint(hi) { markiere([0, 2, 6]); },
    afterOk(task) { if (task.data.art !== 3) fuellen(); markiere([0, 2, 6]); },
    resultText: resultText('unabhaengig')
  };
  /* ---------- 4 term: Welches Ereignis gehört zum Term? ---------- */
  const TERME = {
    oder: { term: p => p.a + ' + ' + p.b + ' − ' + p.ab, felder: [0, 1, 3], wrong: [['genau', 'GENAU'], ['und', 'UND_ODER'], ['weder', 'GEGEN']] },
    nichtbeide: { term: p => '1 − ' + p.ab, felder: [1, 3, 4], wrong: [['weder', 'UND_ODER'], ['und', 'GEGEN'], ['oder', 'GENAU']] },
    weder: { term: p => '1 − (' + p.a + ' + ' + p.b + ' − ' + p.ab + ')', felder: [4], wrong: [['nichtbeide', 'UND_ODER'], ['oder', 'GEGEN'], ['und', 'GEGEN']] },
    bed: { term: p => p.ab + ' : ' + p.a, felder: [0, 2], wrong: [['und', 'BEDINGUNG'], ['bedB', 'UMGEKEHRT'], ['soloB', 'BEDINGUNG']] },
    bedB: { term: p => p.ab + ' : ' + p.b, felder: [0, 6], wrong: [['und', 'BEDINGUNG'], ['bed', 'UMGEKEHRT'], ['soloA', 'BEDINGUNG']] }
  };
  const aussage = (d, art) => (art === 'weder' ? ereignis(d, 'und', 1, 1) : ereignis(d, art));
  const term = {
    generate(level, lp, rng) { return this.bau(sachverhalt(level, rng), rng.pick(Object.keys(TERME)), lp, rng); },
    bau(d, art, lp, rng) {
      const t = TERME[art], p = pr(d), s = t.term({ a: dez(p.a), b: dez(p.b), ab: dez(p.ab) });
      const wrong = t.wrong.slice(0, lp === 'F' ? 2 : 3).map(([x, code]) => [aussage(d, x), code]), right = aussage(d, art), codes = Object.fromEntries(wrong), v = { term: s, ereignis: right };
      return { key: art + 't' + key(d), prompt: T('term.p', v), data: Object.assign({}, d, { felder: t.felder, codes, v, art }), answerType: 'choice', solution: right,
        choices: rng.shuffle([right, ...wrong.map(x => x[0])]).map(x => ({ value: x, label: x })),
        hints: [hinweis(1, 'term.h1.' + art, v), hinweis(2, 'term.h2', v, { show: true })], meta: { ab: 'II', competence: 'term' } };
    },
    check: (task, ans) => (ans === task.solution ? { ok: true, praise: T('term.ok') } : fail(task.data.codes[ans] || 'WRONG', task.data.codes[ans] ? 'term.' + task.data.codes[ans] : null)),
    label: task => T('term.p', task.data.v), praise: () => T('term.ok'),
    render(stage, task, ctx) { mount(stage, task.data, { nurText: !!(ctx && ctx.pruefung), zeige: GEGEBEN }); },
    applyHint(hi, task) { if (hi.stage === 2) { fuellen(); markiere(task.data.felder); } },
    afterOk(task) { fuellen(); markiere(task.data.felder); },
    resultText: resultText('term')
  };

  /* ---------- 5 aufgabe: Tafel → Rückschluss → Schnitt bei Unabhängigkeit. Falsche Schritte zählen als Fehlversuch. ---------- */
  const PRUEF = [(d, w) => pruefeTafel(d, w), (d, w) => pruefeZahl(w, d.z1), (d, w) => pruefeZahl(w, d.z2)];
  const aufgabe = {
    generate(level, lp, rng) {
      let d, z1, z2;
      do { d = sachverhalt(level, rng); z1 = rechnung(d, 'bedB'); z2 = produkt(d); } while (!eindeutig(z1) || !eindeutig(z2));
      const s = S(d), p = pr(d), v1 = { bekannt: T('e.satz', { x: s.B[0] }), frage: T('e.sie', { x: s.A[0] }), weg: z1.weg, p: z1.s };
      const v2 = Object.assign(basis(d), { a: dez(p.a), b: dez(p.b), p: dez(z2.p), ab: dez(p.ab) }), basisTask = ausfuellen.bau(d);
      return { key: 'aufg' + key(d), prompt: basisTask.prompt, data: Object.assign(d, { z1, z2, v1, v2 }), answerType: 'schritte', solution: [basisTask.solution, v1.p, v2.p],
        hints: [basisTask.hints[0], hinweis(2, 'aufgabe.h2', { p: v1.p, q: v2.p, weg: v1.weg, werte: basisTask.hints[1].text }, { show: true })], meta: { ab: 'II', competence: 'aufgabe' } };
    },
    check(task, ans) { const c = PRUEF[ans.n](task.data, ans.wert); return c.ok ? { ok: true, praise: T('aufgabe.ok', { p: task.data.v1.p, q: task.data.v2.p }) } : c; },
    brief: ans => [].concat(ans.wert).join(' | '), label: task => text(task.data), praise: task => T('aufgabe.ok', { p: task.data.v1.p, q: task.data.v2.p }),
    render(stage, task) { mount(stage, task.data, { luecken: true }); },
    input(entry, task, submit) {
      const d = task.data, feld = h('div', { class: 's27-feld' }), prompts = () => [T('ausfuellen.p' + (d.n ? '.anzahl' : '')), T('rechnen.bed', d.v1), T('unabhaengig.wert', d.v2)];
      let n = 0, api = null;
      entry.append(feld);
      function zeige() {
        feld.replaceChildren(h('p', { class: 's27-schritt', text: T('schritt', { n: n + 1, von: 3 }) }));
        LA.shell.promptEl.textContent = prompts()[n];
        if (n) task.hints[0] = hinweis(1, n === 1 ? 'rechnen.h1.bedB' : 'unabhaengig.wert.h1', n === 1 ? d.v1 : d.v2);
        const weiter = wert => {
          if (!PRUEF[n](d, wert).ok || n === 2) return submit({ n, wert });
          api.lock(); if (n === 0) { api.mark(''); fuellen(); }
          n++;
          LA.shell.coach.say(T('aufgabe.weiter.' + n, { p: d.v1.p }), { state: 'ok', kind: 'ok' });
          zeige();
        };
        api = n === 0 ? tafelLuecken(feld, weiter) : eineLuecke(feld, weiter);
        cur.api = n === 0 ? api : null;
      }
      zeige();
      return { mark: k => api.mark(k), retry: () => api.retry(), lock: () => api.lock(), solution: () => { fuellen(); cur.zellen.forEach(z => { z.disabled = true; }); if (n < 2) { n = 2; zeige(); } api.solution(d.v2.p); } };
    },
    applyHint(hi) { if (hi.stage === 2) { fuellen(); markiere([0, 6]); } else if (cur.api) cur.api.zeigFehler(); },
    afterOk() { markiere([0, 2, 6]); },
    resultText: resultText('aufgabe')
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE, Teilaufgaben am selben Sachverhalt (Format siehe S19) ---------- */
  const teilA = (modus, stufe, be, task) => ({ modus, stufe, be, task });
  /** Sachverhalt, der für jede der genannten Rechnungen eindeutig ist */
  const fuer = (stufe, rng, arten) => { let d; do d = sachverhalt(stufe, rng); while (!arten.every(a => eindeutig(a === 'prod' ? produkt(d) : rechnung(d, a)))); return d; };
  const pruefung = {
    1: [
      rng => { const art = rng.pick(ARTEN[1]), d = fuer(1, rng, [art]); return [teilA('ausfuellen', 1, 3, ausfuellen.bau(d)), teilA('rechnen', 1, 2, rechnen.bau(d, art))]; },
      rng => { const art = rng.pick(['nurA', 'genau']), d = fuer(1, rng, [art]); return [teilA('rechnen', 1, 2, rechnen.bau(d, art)), teilA('term', 1, 3, term.bau(d, rng.pick(['oder', 'nichtbeide', 'weder']), 'S', rng))]; }
    ],
    2: [
      rng => { const d = fuer(2, rng, ['bedB']); return [teilA('ausfuellen', 2, 3, ausfuellen.bau(d)), teilA('rechnen', 3, 2, rechnen.bau(d, 'bedB'))]; },
      rng => { const d = sachverhalt(1, rng, rng.chance(0.5)); return [teilA('unabhaengig', 1, 3, unabhaengig.bauUrteil(d, 'S', rng)), teilA('rechnen', 3, 2, rechnen.bau(d, 'bed'))]; }
    ]
  };

  /* ---------- Erklärung ---------- */
  const BSP = { sach: 'schule', stufe: 2, n: 0, z: [32, 8, 18, 42], a: 4, c: 8 };
  LA.app = {
    modes: { ausfuellen, rechnen, unabhaengig, term, aufgabe }, pruefung,
    explanations: {
      tafel: {
        steps: () => ['aufbau', 'ergaenzen', 'bedingt', 'unabhaengig'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const vorher = cur; mount(stage, BSP, { zeige: [0, 1, 2, 3, 4, 5, 6, 7] }); const eigen = cur; cur = vorher;      // die laufende Aufgabe behält ihr Material
          return { show(step, i) {
            const alt = cur; cur = eigen;
            const w = zeig(BSP);
            cur.zellen.forEach((z, k) => { z.textContent = i === 0 && !GEGEBEN.includes(k) ? '' : w[k]; });
            markiere(i === 0 ? GEGEBEN : i === 1 ? [1, 5, 7] : i === 2 ? [0, 6] : [0, 2, 6]);
            cur = alt;
          } };
        }
      }
    },
    _test: { lies, felder, sachverhalt, text, rechnung, produkt }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
