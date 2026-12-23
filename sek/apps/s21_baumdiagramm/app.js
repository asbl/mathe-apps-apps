/* S21 Baumdiagramm (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben (Stochastik, Prüfungsteil A).
   Modi: ausfuellen (alle Zweige beschriften) · rechnen (Pfad- und Summenregel) · term (Ereignis zu einem Term) ·
   bedingt (Rückschluss: Schnitt durch Gesamtwahrscheinlichkeit) · aufgabe (Baum, Rechnung und Rückschluss an einem Sachverhalt).
   Eingabe: Lücken direkt im Baum bzw. „P = ▢“ mit LA.MathTasten; erlaubt sind Dezimalzahlen und Brüche („3/5“, „0,32/0,5“).
   Reihenfolge der Zweige überall: [A, Ā, C|A, C̄|A, C|Ā, C̄|Ā]. Texte in texts.json, Sachverhalte in data.js. */
(function (g) {
  'use strict';
  const LA = g.LA, SACH = LA.s21;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);

  /* ---------- Zahlen ---------- */
  const dez = n => String(Math.round(n * 1e6) / 1e6).replace('.', ',');
  const proz = n => dez(n * 100);
  const ggt = (a, b) => (b ? ggt(b, a % b) : a);
  const bruch = (z, n) => { const k = ggt(z, n); return z === n ? '1' : z / k + '/' + n / k; };
  /** „0,4“, „2/5“, „0,32/0,5“ → Zahl, sonst NaN */
  function lies(s) {
    const teile = String(s).split('/');
    if (teile.length > 2 || !teile.every(t => /^−?\d+(,\d+)?$/.test(t))) return NaN;
    const [z, n] = teile.map(t => Number(t.replace('−', '-').replace(',', '.')));
    return teile.length === 2 ? (n ? z / n : NaN) : z;
  }

  /* ---------- Aufgaben: d = { sach, urne?, w: [6 Zweige], s: [6 Zweige als Text] } ---------- */
  const zweige = (a, c, d) => [a, 1 - a, c, 1 - c, d, 1 - d];
  const blatt = d => [d.w[0] * d.w[2], d.w[0] * d.w[3], d.w[1] * d.w[4], d.w[1] * d.w[5]];
  const gesamt = d => blatt(d)[0] + blatt(d)[2];
  function sachverhalt(level, rng) {
    if (level === 3) {
      const [r, b] = rng.pick([[3, 2], [2, 3], [4, 2], [2, 4], [3, 4], [4, 3], [5, 2], [6, 4], [4, 6], [3, 5], [5, 3], [3, 7], [7, 3]]), n = r + b;
      return { sach: 'urne', urne: { r, b }, w: zweige(r / n, (r - 1) / (n - 1), r / (n - 1)),
        s: [bruch(r, n), bruch(b, n), bruch(r - 1, n - 1), bruch(b, n - 1), bruch(r, n - 1), bruch(b - 1, n - 1)] };
    }
    for (;;) {
      const [a, c, d] = [rng.int(2, 8) / 10, rng.int(1, 9) / 10, rng.int(1, 9) / 10];
      // verschiedene Werte, damit jeder Fehler eindeutig zu erkennen ist
      if (near(a, 0.5) || near(c, d) || near(c + d, 1) || near(c, 0.5) || near(d, 0.5) || near(a, c) || near(a, d) || near(a + c, 1) || near(a + d, 1)) continue;
      const w = zweige(a, c, d);
      return { sach: rng.pick(Object.keys(SACH).filter(k => k !== 'urne')), w, s: w.map(dez), schnitt: level === 2 };
    }
  }
  const S = d => SACH[d.sach];
  const text = d => roh(d).replace(/ %/g, '\u00a0%');
  const roh = d => (d.urne ? T('urne.text', d.urne) : T('sach.' + d.sach + (d.schnitt ? '.schnitt' : ''), { a: proz(d.w[0]), c: proz(d.w[2]), d: proz(d.w[4]), ac: proz(blatt(d)[0]) }));
  /** Ergebnis als Text: Urne als gekürzter Bruch, sonst Dezimalzahl */
  function zeig(d, p) {
    if (!d.urne) return dez(p);
    const n = (d.urne.r + d.urne.b) * (d.urne.r + d.urne.b - 1);
    return bruch(Math.round(p * n), n);
  }
  /** Ereignis in Worten: i = 0/1 für A/Ā (null: egal), j = 0/1 für C/C̄ */
  const ereignis = (d, i, j) => { const s = S(d); return (i == null ? s.C[j] : j == null ? s.A[i] : s.A[i] + ' und ' + s.und[j]) + '.'; };
  const name = (d, k, neg) => S(d).namen[k] + (neg ? '̅' : '');       // Ā mit Überstrich

  /* ---------- Baum zeichnen ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const X = [4, 38, 80], Y1 = [25, 75], Y2 = [12.5, 37.5, 62.5, 87.5];
  /** Lage der Zweigbeschriftungen in % der Fläche, zu den Knoten hin verschoben, damit sich die Lücken nicht berühren */
  const ORT = [[21, 33], [21, 67], [61, 14], [61, 36], [61, 64], [61, 86]];
  let cur = null;
  function baum(d, opts) {
    const box = h('div', { class: 's21-baum' + (opts.luecken ? '' : ' is-fest') }), svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    const linie = (x1, y1, x2, y2) => { const l = document.createElementNS(NS, 'line'); for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) l.setAttribute(k, v); svg.append(l); };
    Y1.forEach((y, i) => { linie(X[0], 50, X[1], y); [0, 1].forEach(j => linie(X[1], y, X[2], Y2[2 * i + j])); });
    box.append(svg);
    const setz = (el, x, y) => { el.style.left = x + '%'; el.style.top = y + '%'; box.append(el); return el; };
    setz(h('span', { class: 's21-wurzel' }), X[0], 50);
    Y1.forEach((y, i) => { setz(h('span', { class: 's21-knoten', text: name(d, 0, i) }), X[1], y); [0, 1].forEach(j => setz(h('span', { class: 's21-knoten', text: name(d, 1, j) }), X[2], Y2[2 * i + j])); });
    cur.zweige = ORT.map(([x, y], k) => setz(h(opts.luecken ? 'button' : 'span', Object.assign({ class: opts.luecken ? 'slot s21-luecke' : 's21-wert', text: opts.luecken ? '' : d.s[k] }, opts.luecken ? { type: 'button' } : {})), x, y));
    cur.blaetter = Y2.map(y => setz(h('span', { class: 's21-blatt' }), 93, y));
    return box;
  }
  function mount(stage, d, opts) {
    const wrap = h('div', { class: 's21-mat' });
    stage.append(wrap);
    cur = { wrap, d };
    wrap.append(h('p', { class: 's21-text', text: text(d) }));
    if (opts && opts.nurText) { cur.zweige = []; cur.blaetter = []; return; }      // Prüfung: Der fertige Baum würde die erste Teilaufgabe lösen
    wrap.append(baum(d, opts || {}), h('p', { class: 's21-legende', text: T('legende', { A: name(d, 0), a: S(d).legende[0], C: name(d, 1), c: S(d).legende[1] }) }));
  }
  const zeigBlaetter = () => blatt(cur.d).forEach((p, k) => { cur.blaetter[k].textContent = zeig(cur.d, p); });
  const zeigBaum = () => { cur.zweige.forEach((z, k) => { z.textContent = cur.d.s[k]; z.classList.remove('is-falsch', 'is-active'); }); };
  /** Pfade hervorheben, die zum Ergebnis gehören */
  const markiere = nr => cur.blaetter.forEach((b, k) => b.classList.toggle('is-pfad', nr.includes(k)));

  /* ---------- Eingabe: Lücken (im Baum oder darunter) mit gemeinsamer Tastatur ---------- */
  function luecken(entry, felder, submit) {
    const werte = felder.map(() => '');
    let aktiv = 0, neu = false, zu = false;
    const zeige = i => { felder[i].textContent = werte[i]; felder[i].setAttribute('aria-label', T('luecke', { n: i + 1 }) + (werte[i] ? ': ' + werte[i] : '')); };
    const waehle = i => { if (zu) return; aktiv = i; neu = !!werte[i]; felder.forEach((f, k) => f.classList.toggle('is-active', k === i)); };
    felder.forEach((f, i) => { zeige(i); f.onclick = () => waehle(i); });
    const taste = n => {
      if (zu) return;
      let s = werte[aktiv];
      if (neu && n !== 'del') s = '';
      neu = false;
      if (n === 'del') s = s.slice(0, -1);
      else if (s.length < 9) {
        if (n === 'bruch') { if (/\d$/.test(s) && !s.includes('/')) s += '/'; }
        else if (n === 'komma') { if (/(^|\/)−?\d+$/.test(s)) s += ','; }
        else if (n === 'minus') { if (!s) s = '−'; }
        else s += n;
      }
      werte[aktiv] = s; zeige(aktiv);
      felder[aktiv].classList.remove('is-falsch', 's21-nudge');
    };
    const pad = new LA.MathTasten(entry, { satz: 'zahl', ohne: ['pm'], dazu: ['bruch'], tastatur: true, onTaste: taste, onOk: () => {
      const leer = werte.findIndex(w => isNaN(lies(w)));
      if (leer >= 0) { waehle(leer); neu = false; const f = felder[leer]; f.classList.remove('s21-nudge'); void f.offsetWidth; f.classList.add('s21-nudge'); return; }
      submit(werte.slice());
    } });
    // „/“ für Brüche; Enter in einer Lücke heißt OK (sonst löst es nur den Klick auf die Lücke aus)
    const strich = e => {
      if (e.ctrlKey || document.querySelector('.overlay')) return;
      if (e.key === '/') { taste('bruch'); e.preventDefault(); } else if (e.key === 'Enter' && felder.includes(e.target)) { pad.submit(); e.preventDefault(); }
    };
    document.addEventListener('keydown', strich);
    const zerstoere = pad.destroy.bind(pad);
    pad.destroy = () => { document.removeEventListener('keydown', strich); zerstoere(); };
    if (LA.shell.numpad) LA.shell.numpad.destroy();
    LA.shell.numpad = pad;
    waehle(0);
    return {
      werte,
      retry: () => { neu = !!werte[aktiv]; },
      setze: liste => liste.forEach((w, i) => { werte[i] = w; zeige(i); }),
      lock: () => { zu = true; felder.forEach(f => { f.disabled = true; f.classList.remove('is-active'); }); }
    };
  }
  function eineLuecke(entry, submit) {
    const f = h('button', { type: 'button', class: 'slot s21-einzel' }), box = h('div', { class: 'slots' }, h('div', { class: 'slot-row' }, h('span', { class: 'slot-op', text: 'P =' }), f));
    entry.append(box);
    const api = luecken(entry, [f], w => submit(w[0]));
    return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: s => api.setze([s]) });
  }
  function baumLuecken(entry, submit) {
    const box = cur.zweige[0].parentNode, d = cur.d, api = luecken(entry, cur.zweige, submit);
    return Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); }, solution: () => api.setze(d.s),
      zeigFehler: () => api.werte.forEach((w, i) => cur.zweige[i].classList.toggle('is-falsch', !!w && !near(lies(w), d.w[i]))) });
  }

  /* ---------- Prüfungen ---------- */
  function grenzen(werte) {
    if (werte.some(isNaN)) return fail('SYNTAX');
    if (werte.some(w => w > 1)) return fail('PROZENT');
    return werte.some(w => w < 0) ? fail('NEGATIV') : null;
  }
  function pruefeBaum(d, ans) {
    const w = ans.map(lies), f = grenzen(w), b = blatt(d), falsch = w.map((x, i) => !near(x, d.w[i]));
    if (f) return f;
    if (!falsch.includes(true)) return { ok: true };
    if ([2, 3, 4, 5].some(i => falsch[i] && near(w[i], b[i - 2]))) return fail('SCHNITT_ALS_ZWEIG');
    if (d.urne && (near(w[2], d.w[0]) || near(w[4], d.w[0]))) return fail('ZURUECKLEGEN');
    if (near(w[2], d.w[4]) && near(w[4], d.w[2])) return fail('VERTAUSCHT');
    if ([0, 2, 4].some(i => !near(w[i] + w[i + 1], 1))) return fail('SUMME');
    return fail('WRONG', 'WRONG_BAUM');
  }
  /** z = { p: Ergebnis, codes: [[Wert, Code], …] } – bekannte falsche Rechnungen */
  function pruefeZahl(ans, z) {
    const w = lies(ans), f = grenzen([w]);
    if (near(w, z.p)) return { ok: true };
    if (f) { const c = !isNaN(w) && z.codes.find(x => near(x[0], w)); return c ? fail(c[1]) : f; }
    const c = z.codes.find(x => near(x[0], w));
    if (c) return fail(c[1]);
    return Math.abs(w - z.p) < 0.006 ? fail('GERUNDET') : fail('WRONG');
  }

  const key = d => d.sach + d.w.map(dez).join('_');
  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });
  const basis = d => ({ A: name(d, 0), C: name(d, 1), Aq: name(d, 0, 1), Cq: name(d, 1, 1), a: d.s[0], aq: d.s[1], c: d.s[2], cq: d.s[3], d: d.s[4], dq: d.s[5] });

  /* ---------- 1 ausfuellen ---------- */
  const ausfuellen = {
    generate(level, lp, rng) {
      return this.bau(level, sachverhalt(level, rng));
    },
    bau(level, d) {
      const v = Object.assign(basis(d), { ac: zeig(d, blatt(d)[0]) });
      return { key: 'baum' + level + key(d), prompt: T('ausfuellen.p'), data: d, answerType: 'baum', solution: d.s,
        hints: [hinweis(1, 'ausfuellen.h1.' + level, v), hinweis(2, 'ausfuellen.h2' + (level === 2 ? '.schnitt' : ''), v, { show: true })], meta: { ab: level === 1 ? 'I' : 'II', competence: 'ausfuellen' } };
    },
    check: (task, ans) => { const c = pruefeBaum(task.data, ans); return c.ok ? { ok: true, praise: T('ausfuellen.ok') } : c; },
    brief: ans => [].concat(ans).join(' | '), label: task => text(task.data), praise: () => T('ausfuellen.ok'),
    render(stage, task) { mount(stage, task.data, { luecken: true }); },
    input(entry, task, submit) { return (cur.api = baumLuecken(entry, submit)); },
    applyHint(hi) { if (hi.stage === 2) { zeigBaum(); zeigBlaetter(); } else if (cur.api) cur.api.zeigFehler(); },
    afterOk() { zeigBlaetter(); },
    resultText: resultText('ausfuellen')
  };

  /* ---------- 2 rechnen: Pfadregel oder Summenregel ---------- */
  function rechnung(d, art, i, j) {
    const b = blatt(d), k = 2 * i + j;
    if (art === 'pfad') {
      const erst = d.w[i], zweit = d.w[2 + k];
      return { p: b[k], pfade: [k], weg: d.s[i] + ' · ' + d.s[2 + k], codes: [[erst + zweit, 'ADDIERT'], [zweit, 'NUR_ZWEIG'], [b[j] + b[2 + j], 'SUMMENREGEL_ZUVIEL'], [1 - b[k], 'GEGENEREIGNIS']] };
    }
    return { p: b[j] + b[2 + j], pfade: [j, 2 + j], weg: d.s[0] + ' · ' + d.s[2 + j] + ' + ' + d.s[1] + ' · ' + d.s[4 + j],
      codes: [[b[j], 'EIN_PFAD'], [b[2 + j], 'EIN_PFAD'], [d.w[2 + j] + d.w[4 + j], 'ZWEIGE_ADDIERT'], [(d.w[2 + j] + d.w[4 + j]) / 2, 'ZWEIGE_ADDIERT'], [1 - b[j] - b[2 + j], 'GEGENEREIGNIS']] };
  }
  const rechnen = {
    generate(level, lp, rng) {
      return this.bau(sachverhalt(level, rng), rng.chance(0.4) ? 'pfad' : 'summe', rng.int(0, 1), rng.int(0, 1));
    },
    bau(d, art, i, j) {
      const z = rechnung(d, art, i, j);
      const v = { ereignis: ereignis(d, art === 'pfad' ? i : null, j), weg: z.weg, p: zeig(d, z.p) };
      return { key: art + i + j + key(d), prompt: T('rechnen.p', v), data: Object.assign({}, d, { z, v }), answerType: 'zahl', solution: v.p,
        hints: [hinweis(1, 'rechnen.h1.' + art, v), hinweis(2, 'rechnen.h2', v, { show: true })], meta: { ab: art === 'pfad' ? 'I' : 'II', competence: 'rechnen' } };
    },
    check: (task, ans) => { const c = pruefeZahl(ans, task.data.z); return c.ok ? { ok: true, praise: T('rechnen.ok', task.data.v) } : c; },
    brief: String, label: task => T('rechnen.p', task.data.v), praise: task => T('rechnen.ok', task.data.v),
    render(stage, task, ctx) { mount(stage, task.data, { nurText: !!(ctx && ctx.pruefung) }); },
    input(entry, task, submit) { const api = eineLuecke(entry, submit), sol = api.solution; api.solution = t => sol(t.solution); return api; },
    applyHint(hi, task) { markiere(task.data.z.pfade); if (hi.stage === 2) zeigBlaetter(); },
    afterOk(task) { zeigBlaetter(); markiere(task.data.z.pfade); },
    resultText: resultText('rechnen')
  };

  /* ---------- 3 term: Welches Ereignis gehört zum Term? ---------- */
  function termAufgabe(d, art, j) {
    const p1 = d.s[0] + ' · ' + d.s[2 + j], p2 = d.s[1] + ' · ' + d.s[4 + j], E = (i, k) => ereignis(d, i, k), s = S(d), oder = s.A[1] + ' oder ' + s.und[1 - j] + '.';
    if (art === 'pfad') return { term: p1, right: E(0, j), pfade: [j], wrong: [[E(null, j), 'NUR_EIN_MERKMAL'], [E(0, 1 - j), 'FALSCHER_ZWEIG'], [E(0, null), 'NUR_EIN_MERKMAL']] };
    if (art === 'summe') return { term: p1 + ' + ' + p2, right: E(null, j), pfade: [j, 2 + j], wrong: [[E(0, j), 'EIN_PFAD'], [E(null, 1 - j), 'FALSCHER_ZWEIG'], [E(0, null), 'EIN_PFAD']] };
    if (art === 'gegenpfad') return { term: '1 − ' + p1, right: oder, pfade: [1 - j, 2, 3], wrong: [[E(1, 1 - j), 'UND_ODER'], [E(0, j), 'GEGENEREIGNIS'], [E(0, 1 - j), 'UND_ODER']] };
    return { term: '1 − (' + p1 + ' + ' + p2 + ')', right: E(null, 1 - j), pfade: [1 - j, 3 - j], wrong: [[E(null, j), 'GEGENEREIGNIS'], [E(1, 1 - j), 'EIN_PFAD'], [E(0, 1 - j), 'EIN_PFAD']] };
  }
  const term = {
    generate(level, lp, rng) {
      return this.bau(sachverhalt(level, rng), rng.pick(['pfad', 'summe', 'gegenpfad', 'gegensumme']), rng.int(0, 1), lp, rng);
    },
    bau(d, art, j, lp, rng) {
      const z = termAufgabe(d, art, j);
      const wrong = z.wrong.slice(0, lp === 'F' ? 2 : 3), codes = Object.fromEntries(wrong), v = { term: z.term, ereignis: z.right };
      return { key: art + j + key(d), prompt: T('term.p', v), data: Object.assign({}, d, { pfade: z.pfade, codes, v }), answerType: 'choice', solution: z.right,
        choices: rng.shuffle([z.right, ...wrong.map(x => x[0])]).map(x => ({ value: x, label: x })),
        hints: [hinweis(1, 'term.h1.' + art, v), hinweis(2, 'term.h2', v, { show: true })], meta: { ab: 'II', competence: 'term' } };
    },
    check: (task, ans) => (ans === task.solution ? { ok: true, praise: T('term.ok') } : fail(task.data.codes[ans] || 'WRONG', task.data.codes[ans] ? 'term.' + task.data.codes[ans] : null)),
    label: task => T('term.p', task.data.v), praise: () => T('term.ok'),
    render(stage, task, ctx) { mount(stage, task.data, { nurText: !!(ctx && ctx.pruefung) }); },
    applyHint(hi, task) { if (hi.stage === 2) { zeigBlaetter(); markiere(task.data.pfade); } },
    afterOk(task) { zeigBlaetter(); markiere(task.data.pfade); },
    resultText: resultText('term')
  };

  /* ---------- 4 bedingt: Rückschluss auf die erste Stufe ---------- */
  function rueckschluss(d) {
    const b = blatt(d), g = gesamt(d);
    // Bruch aus den ganzzahligen Verhältnissen der beiden Pfade
    const n = d.urne ? (d.urne.r + d.urne.b) * (d.urne.r + d.urne.b - 1) : 100, z = Math.round(b[0] * n), m = Math.round(g * n);
    return { p: b[0] / g, s: bruch(z, m), schnitt: zeig(d, b[0]), gesamt: zeig(d, g), codes: [[d.w[2], 'UMGEKEHRT'], [b[0], 'NUR_SCHNITT'], [g, 'NUR_GESAMT'], [b[2] / g, 'ANDERER_PFAD'], [d.w[0], 'VORHER']] };
  }
  /** Sachverhalt, bei dem der Rückschluss einen eigenen Wert hat (sonst wäre ein Fehler nicht zu erkennen) */
  function mitRueckschluss(level, rng) {
    let d, z;
    do { d = sachverhalt(level, rng); z = rueckschluss(d); } while (z.codes.some(c => near(c[0], z.p)) && !d.urne);
    return d;
  }
  const bedingt = {
    generate(level, lp, rng) {
      return this.bau(mitRueckschluss(level, rng));
    },
    bau(d) {
      const z = rueckschluss(d), v = Object.assign(basis(d), z, { frage: T('frage.' + d.sach) });
      return { key: 'bed' + key(d), prompt: T('bedingt.p', v), data: Object.assign({}, d, { z, v }), answerType: 'zahl', solution: z.s,
        hints: [hinweis(1, 'bedingt.h1', v), hinweis(2, 'bedingt.h2', v, { show: true })], meta: { ab: 'II', competence: 'bedingt' } };
    },
    check: (task, ans) => { const c = pruefeZahl(ans, task.data.z); return c.ok ? { ok: true, praise: T('bedingt.ok', task.data.v) } : c; },
    brief: String, label: task => task.data.v.frage, praise: task => T('bedingt.ok', task.data.v),
    render(stage, task, ctx) { mount(stage, task.data, { nurText: !!(ctx && ctx.pruefung) }); },
    input: rechnen.input,
    applyHint(hi) { zeigBlaetter(); markiere([0, 2]); },
    afterOk() { zeigBlaetter(); markiere([0, 2]); },
    resultText: resultText('bedingt')
  };

  /* ---------- 5 aufgabe: Baum → Gesamtwahrscheinlichkeit → Rückschluss. Falsche Schritte zählen als Fehlversuch. ---------- */
  const PRUEF = [(d, w) => pruefeBaum(d, w), (d, w) => pruefeZahl(w, d.z1), (d, w) => pruefeZahl(w, d.z2)];
  const aufgabe = {
    generate(level, lp, rng) {
      let d, z2;
      do { d = sachverhalt(level, rng); z2 = rueckschluss(d); } while (z2.codes.some(c => near(c[0], z2.p)) && !d.urne);
      const z1 = rechnung(d, 'summe', 0, 0), v = Object.assign(basis(d), z2, { weg: z1.weg, p: zeig(d, z1.p), ac: zeig(d, blatt(d)[0]), ereignis: ereignis(d, null, 0), frage: T('frage.' + d.sach) });
      return { key: 'aufg' + level + key(d), prompt: T('ausfuellen.p'), data: Object.assign(d, { z1, z2, v }), answerType: 'schritte', solution: [d.s, v.p, z2.s],
        hints: [hinweis(1, 'ausfuellen.h1.' + level, v), hinweis(2, 'aufgabe.h2', v, { show: true })], meta: { ab: 'II', competence: 'aufgabe' } };
    },
    check(task, ans) { const c = PRUEF[ans.n](task.data, ans.wert); return c.ok ? { ok: true, praise: T('aufgabe.ok', task.data.v) } : c; },
    brief: ans => [].concat(ans.wert).join(' | '), label: task => text(task.data), praise: task => T('aufgabe.ok', task.data.v),
    render(stage, task) { mount(stage, task.data, { luecken: true }); },
    input(entry, task, submit) {
      const d = task.data, v = d.v, feld = h('div', { class: 's21-feld' });
      let n = 0, api = null;
      entry.append(feld);
      function zeige() {
        feld.replaceChildren(h('p', { class: 's21-schritt', text: T('schritt', { n: n + 1, von: 3 }) }));
        LA.shell.promptEl.textContent = [T('ausfuellen.p'), T('rechnen.p', v), T('bedingt.p', v)][n];
        if (n) task.hints[0] = hinweis(1, n === 1 ? 'rechnen.h1.summe' : 'bedingt.h1', v);
        const weiter = wert => {
          if (!PRUEF[n](d, wert).ok || n === 2) return submit({ n, wert });
          api.lock(); if (n === 0) { api.mark(''); zeigBaum(); }
          n++;
          LA.shell.coach.say(T('aufgabe.weiter.' + n, v), { state: 'ok', kind: 'ok' });
          zeige();
        };
        api = n === 0 ? baumLuecken(feld, weiter) : eineLuecke(feld, weiter);
        cur.api = n === 0 ? api : null;
      }
      zeige();
      return { mark: k => api.mark(k), retry: () => api.retry(), lock: () => api.lock(), solution: () => { zeigBaum(); cur.zweige.forEach(z => { z.disabled = true; }); if (n < 2) { n = 2; zeige(); } api.solution(d.z2.s); } };
    },
    applyHint(hi) { if (hi.stage === 2) { zeigBaum(); zeigBlaetter(); markiere([0, 2]); } else if (cur.api) cur.api.zeigFehler(); else markiere([0, 2]); },
    afterOk() { zeigBlaetter(); markiere([0, 2]); },
    resultText: resultText('aufgabe')
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE, Teilaufgaben am selben Sachverhalt (Format siehe S19) ---------- */
  const teilA = (modus, stufe, be, task) => ({ modus, stufe, be, task });
  const pruefung = {
    1: [
      rng => { const d = sachverhalt(1, rng); return [teilA('ausfuellen', 1, 3, ausfuellen.bau(1, d)), teilA('rechnen', 1, 2, rechnen.bau(d, 'summe', 0, rng.int(0, 1)))]; },
      rng => { const d = sachverhalt(1, rng), i = rng.int(0, 1), j = rng.int(0, 1); return [teilA('rechnen', 1, 2, rechnen.bau(d, 'pfad', i, j)), teilA('term', 1, 3, term.bau(d, rng.pick(['summe', 'gegenpfad', 'gegensumme']), rng.int(0, 1), 'S', rng))]; }
    ],
    2: [
      rng => { const d = mitRueckschluss(2, rng); return [teilA('ausfuellen', 2, 2, ausfuellen.bau(2, d)), teilA('bedingt', 1, 3, bedingt.bau(d))]; },
      rng => { const d = sachverhalt(3, rng); return [teilA('rechnen', 3, 2, rechnen.bau(d, 'summe', 0, 1)), teilA('bedingt', 3, 3, bedingt.bau(d))]; }
    ]
  };

  /* ---------- Erklärung ---------- */
  const BSP = { sach: 'cafe', w: zweige(0.4, 0.8, 0.3), s: zweige(0.4, 0.8, 0.3).map(dez) };
  LA.app = {
    modes: { ausfuellen, rechnen, term, bedingt, aufgabe }, pruefung,
    explanations: {
      baum: {
        steps: () => ['zweige', 'summe', 'pfad', 'gesamt', 'rueck'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const vorher = cur; mount(stage, BSP); const eigen = cur; cur = vorher;      // die laufende Aufgabe behält ihr Material
          return { show(step, i) {
            const alt = cur; cur = eigen;
            blatt(BSP).forEach((p, k) => { cur.blaetter[k].textContent = i >= 2 ? dez(p) : ''; });
            cur.zweige.forEach((z, k) => { z.classList.toggle('is-blass', i === 0 && k % 2 === 1); });
            markiere(i === 2 ? [0] : i >= 3 ? [0, 2] : []);
            cur = alt;
          } };
        }
      }
    },
    _test: { lies, blatt, bruch, sachverhalt, text }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
