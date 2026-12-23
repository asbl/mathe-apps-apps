/* S22 Punkt und Gerade im Raum (Oberstufe) – eigene Aufgaben nach dem Muster hilfsmittelfreier Abituraufgaben
   (Analytische Geometrie, Prüfungsteil A).
   Modi: gerade (Gleichung aufstellen) · probe (Punktprobe: r je Koordinate, dann entscheiden) · punkt (Punkt zu r, Schnitt mit
   Koordinatenebene, Punkt mit gegebener Koordinate) · lot (Lotfußpunkt) · aufgabe (Gleichung, Punktprobe, Spurpunkt).
   Material: drehbare 3D-Ansicht (Ziehen oder Pfeiltasten). Eingabe: Lücken mit LA.MathTasten, ganze Zahlen, Dezimalzahlen, Brüche. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v), h = (...a) => LA.h(...a);
  const M = '−', ACHSEN = ['x', 'y', 'z'], EBENEN = ['yz', 'xz', 'xy'];
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const fail = (code, key) => ({ ok: false, errorCode: code, tip: T('tip.' + (key || code)) });
  const resultText = id => sum => (sum.stars === 3 ? T('res.' + id + '.3') : null);

  /* ---------- Vektoren und Zahlen ---------- */
  const plus = (a, b) => a.map((x, i) => x + b[i]), minus = (a, b) => a.map((x, i) => x - b[i]), mal = (k, a) => a.map(x => k * x);
  const skalar = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), gleich = (a, b) => a.every((x, i) => near(x, b[i]));
  const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const null3 = a => a.every(x => near(x, 0)), parallel = (a, b) => null3(kreuz(a, b));
  const num = n => { const a = Math.abs(n), v = n < 0 && !near(n, 0) ? M : ''; return v + (near(a, Math.round(a)) ? Math.round(a) : near(a * 2, Math.round(a * 2)) ? Math.round(a * 2) + '/2' : String(Math.round(a * 100) / 100).replace('.', ',')); };
  const kl = n => (n < 0 ? '(' + num(n) + ')' : num(n));
  const pkt = (n, p) => n + '(' + p.map(num).join('\u00a0|\u00a0') + ')';
  const vek = a => '(' + a.map(num).join('; ') + ')';                       // nur für Texte (Hilfe, Lehrkraftansicht)
  const gText = (d, n) => (n || 'g') + ': x = ' + vek(d.A) + ' + r · ' + vek(d.u);
  function lies(s) {
    const teile = String(s).split('/');
    if (teile.length > 2 || !teile.every(t => /^−?\d+(,\d+)?$/.test(t))) return NaN;
    const [z, n] = teile.map(t => Number(t.replace(M, '-').replace(',', '.')));
    return teile.length === 2 ? (n ? z / n : NaN) : z;
  }

  /* ---------- Darstellung ---------- */
  let cur = null;
  const spalte = zellen => h('span', { class: 's22-vek' }, zellen.map(z => (typeof z === 'number' ? h('span', { text: num(z) }) : z)));
  const xPfeil = () => h('span', { class: 's22-pfeil', text: 'x' });
  const gleichung = (name, a, u, par) => h('div', { class: 's22-gl' }, h('span', { text: name + ':' }), xPfeil(), h('span', { text: '=' }), spalte(a), h('span', { text: '+ ' + (par || 'r') + ' ·' }), spalte(u));

  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, a, text) => { const el = document.createElementNS(NS, tag); for (const k in a) el.setAttribute(k, a[k]); if (text != null) el.textContent = text; return el; };
  /** Drehbare 3D-Ansicht. szene() → { punkte: [{ p, name, cls }], geraden: [{ A, u, name, cls }], strecken: [{ a, b, cls }] } */
  function raum(szene) {
    let theta = 0.5, phi = 0.35;
    const box = h('div', { class: 's22-raum', role: 'img', tabindex: '0', 'aria-label': T('raum') });
    function zeichne() {
      const s = szene(), R = Math.max(4, ...s.punkte.map(q => Math.hypot(...q.p))) * 1.12, k = 132 / R;
      const [ct, st, cp, sp] = [Math.cos(theta), Math.sin(theta), Math.cos(phi), Math.sin(phi)];
      const ab = p => [k * (p[1] * ct - p[0] * st), -k * (p[2] * cp - (p[0] * ct + p[1] * st) * sp)];      // Schulbuchlage: x nach vorn, y nach rechts, z nach oben
      const svg = sv('svg', { viewBox: '-160 -145 320 290', class: 's22-svg' });
      const linie = (a, b, cls) => { const [p, q] = [ab(a), ab(b)]; svg.append(sv('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: cls })); };
      const schritt = R > 14 ? 5 : R > 7 ? 2 : 1, n = Math.floor(R / schritt) * schritt;
      for (let i = -n; i <= n; i += schritt) { linie([i, -n, 0], [i, n, 0], 's22-gitter'); linie([-n, i, 0], [n, i, 0], 's22-gitter'); }
      ACHSEN.forEach((name, i) => {
        const e = [0, 0, 0]; e[i] = R;
        linie(mal(-0.6, e), e, 's22-achse');
        const q = ab(mal(1.08, e)); svg.append(sv('text', { x: q[0], y: q[1] + 5, class: 's22-achsname' }, name));
        for (const w of [schritt, 2 * schritt]) { const m = [0, 0, 0]; m[i] = w; const c = ab(m); svg.append(sv('circle', { cx: c[0], cy: c[1], r: 1.8, class: 's22-strich' }), sv('text', { x: c[0] - 5, y: c[1] - 4, class: 's22-skala' }, String(w))); }
      });
      for (const { A, u, name, cls } of s.geraden) {
        // Teil der Geraden innerhalb der Kugel mit Radius R
        const a = skalar(u, u), b = skalar(A, u), c = skalar(A, A) - R * R, w = Math.sqrt(Math.max(0, b * b - a * c)), r1 = (-b - w) / a, r2 = (-b + w) / a, E = plus(A, mal(r2, u));
        linie(plus(A, mal(r1, u)), E, 's22-gerade ' + (cls || ''));
        const q = ab(E); svg.append(sv('text', { x: q[0] + 5, y: q[1] - 4, class: 's22-name ' + (cls || '') }, name));
      }
      for (const { a, b, cls } of s.strecken || []) linie(a, b, cls);
      for (const { p, name, cls } of s.punkte) {
        linie(p, [p[0], p[1], 0], 's22-lotlinie');
        const q = ab(p); svg.append(sv('circle', { cx: q[0], cy: q[1], r: 4.5, class: 's22-punkt ' + (cls || '') }), sv('text', { x: q[0] + 7, y: q[1] + 13, class: 's22-name ' + (cls || '') }, name));
      }
      box.replaceChildren(svg);
    }
    let von = null;
    const drehe = (dx, dy) => { theta -= dx * 0.01; phi = Math.max(-0.2, Math.min(1.5, phi + dy * 0.01)); zeichne(); };
    box.addEventListener('pointerdown', e => { von = [e.clientX, e.clientY]; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', e => { if (von) { drehe(e.clientX - von[0], e.clientY - von[1]); von = [e.clientX, e.clientY]; } });
    for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { von = null; });
    box.addEventListener('keydown', e => { const s = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (s) { drehe(...s); e.preventDefault(); } });
    zeichne();
    return { box, zeichne };
  }

  /** Material: Kopf (Gleichungen, Punkte als Text), 3D-Ansicht, Platz für Notizen */
  function mount(stage, d, kopf, szene, pruefung) {
    const wrap = h('div', { class: 's22-mat' });
    stage.append(wrap);
    cur = { wrap, d, loesung: false, kopf: h('div', { class: 's22-kopf' }, kopf), notiz: h('div', { class: 's22-notiz' }) };
    const c = cur;
    cur.raum = raum(() => szene(c));
    wrap.append(cur.kopf, ...(pruefung ? [] : [cur.raum.box]), cur.notiz);      // Prüfung: Das drehbare Bild würde die Punktprobe verraten
  }
  const loese = () => { cur.loesung = true; cur.raum.zeichne(); };
  const punktText = (n, p) => h('span', { class: 's22-pt', text: pkt(n, p) });

  /* ---------- Eingabe: Lücken mit gemeinsamer Tastatur (wie S21) ---------- */
  const luecke = name => h('button', { type: 'button', class: 'slot s22-luecke', 'aria-label': name });
  function luecken(entry, felder, submit, bereit) {
    const werte = felder.map(() => ''), namen = felder.map(f => f.getAttribute('aria-label'));
    let aktiv = 0, neu = false, zu = false;
    const zeige = i => { felder[i].textContent = werte[i]; felder[i].setAttribute('aria-label', namen[i] + (werte[i] ? ': ' + werte[i] : '')); };
    const waehle = i => { if (zu) return; aktiv = i; neu = !!werte[i]; felder.forEach((f, k) => f.classList.toggle('is-active', k === i)); };
    felder.forEach((f, i) => { f.onclick = () => waehle(i); });
    const taste = n => {
      if (zu) return;
      let s = werte[aktiv];
      if (n === 'minus') s = neu ? M : s[0] === M ? s.slice(1) : M + s;          // Vorzeichen auch nachträglich
      else if (n === 'del') s = s.slice(0, -1);
      else {
        if (neu) s = '';
        if (s.length < 7) {
          if (n === 'bruch') { if (/\d$/.test(s) && !s.includes('/')) s += '/'; } else if (n === 'komma') { if (/(^|\/|−)\d+$/.test(s)) s += ','; } else s += n;
        }
      }
      neu = false; werte[aktiv] = s; zeige(aktiv); felder[aktiv].classList.remove('s22-nudge');
    };
    const pad = new LA.MathTasten(entry, { satz: 'zahl', ohne: ['pm'], dazu: ['bruch'], tastatur: true, onTaste: taste, onOk: () => {
      const leer = werte.findIndex(w => isNaN(lies(w)));
      if (leer >= 0) { waehle(leer); neu = false; felder[leer].classList.add('s22-nudge'); return; }
      if (!bereit || bereit()) submit(werte.slice());
    } });
    const extra = e => {
      if (e.ctrlKey || document.querySelector('.overlay')) return;
      if (e.key === '/') { taste('bruch'); e.preventDefault(); } else if (e.key === 'Enter' && felder.includes(e.target)) { pad.submit(); e.preventDefault(); }
    };
    document.addEventListener('keydown', extra);
    const weg = pad.destroy.bind(pad);
    pad.destroy = () => { document.removeEventListener('keydown', extra); weg(); };
    if (LA.shell.numpad) LA.shell.numpad.destroy();
    LA.shell.numpad = pad;
    waehle(0);
    return { retry: () => { neu = !!werte[aktiv]; }, setze: liste => liste.forEach((w, i) => { werte[i] = w; zeige(i); }),
      lock: () => { zu = true; felder.forEach(f => { f.disabled = true; f.classList.remove('is-active'); }); } };
  }
  const rahmen = (box, api) => Object.assign(api, { mark: k => { box.classList.remove('fb-ok', 'fb-again'); if (k) box.classList.add('fb-' + k); } });

  function eGerade(entry, d, submit) {
    const f = ['A', 'u'].flatMap(n => ACHSEN.map(a => luecke(T('feld.' + n, { a })))), box = h('div', { class: 'slots s22-ein' }, gleichung('g', f.slice(0, 3), f.slice(3)));
    entry.append(box);
    const api = rahmen(box, luecken(entry, f, submit));
    return Object.assign(api, { solution: () => api.setze([...d.A, ...d.u].map(num)) });
  }
  function ePunkt(name) {
    return (entry, d, submit) => {
      const f = ACHSEN.map(a => luecke(T('feld.p', { a, n: name }))), box = h('div', { class: 'slots s22-ein' }, h('div', { class: 's22-koord' }, h('span', { text: name + '(' }), f[0], h('span', { text: '|' }), f[1], h('span', { text: '|' }), f[2], h('span', { text: ')' })));
      entry.append(box);
      const api = rahmen(box, luecken(entry, f, submit));
      return Object.assign(api, { solution: () => api.setze(d.Q.map(num)) });
    };
  }
  function eProbe(entry, d, submit) {
    const f = ACHSEN.map(a => luecke(T('feld.r', { a })));
    let urteil = null;
    const knopf = w => h('button', { type: 'button', class: 'btn s22-urteil', 'aria-pressed': 'false', text: T('urteil.' + w, { P: d.name }), onclick: () => setzeUrteil(w) });
    const ja = knopf('ja'), nein = knopf('nein'), wahl = h('div', { class: 's22-wahl' }, ja, nein);
    function setzeUrteil(w) { urteil = w; wahl.classList.remove('s22-nudge'); for (const [b, x] of [[ja, 'ja'], [nein, 'nein']]) { b.classList.toggle('is-sel', w === x); b.setAttribute('aria-pressed', String(w === x)); } }
    const box = h('div', { class: 'slots s22-ein s22-probe' }, h('div', { class: 's22-zeilen' }, ACHSEN.map((a, i) => h('div', { class: 's22-zeile' }, h('span', { class: 's22-koordname', text: a + ':' }), h('span', { class: 's22-r', text: 'r =' }), f[i]))), wahl);
    entry.append(box);
    const api = rahmen(box, luecken(entry, f, r => submit({ r, urteil }), () => { if (!urteil) wahl.classList.add('s22-nudge'); return !!urteil; })), lock = api.lock;
    return Object.assign(api, { solution: () => { api.setze(d.r.map(num)); setzeUrteil(d.auf ? 'ja' : 'nein'); }, lock: () => { lock(); ja.disabled = nein.disabled = true; } });
  }

  /* ---------- Prüfungen ---------- */
  function pruefeGerade(d, ans) {
    const w = ans.map(lies);
    if (w.some(isNaN)) return fail('SYNTAX');
    const A = w.slice(0, 3), u = w.slice(3), B = plus(d.A, d.u);
    if (null3(u)) return fail('NULLVEKTOR');
    const aufG = parallel(minus(A, d.A), d.u);
    if (aufG && parallel(u, d.u)) return { ok: true };
    if (d.art === 'zwei') {
      if (gleich(u, B) || gleich(u, d.A)) return fail('ORTSVEKTOR');
      if (gleich(u, plus(d.A, B))) return fail('SUMME');
    }
    if (d.art !== 'zwei' && gleich(u, d.A)) return fail('ORTSVEKTOR', 'ORTSVEKTOR_PAR');
    if (gleich(A, d.u) && parallel(u, d.A)) return fail('VERTAUSCHT');
    if (!parallel(u, d.u)) return u.every((x, i) => near(Math.abs(x), Math.abs(d.u[i]))) ? fail('VORZEICHEN') : fail('RICHTUNG');
    return fail('STUETZ');
  }
  function pruefeProbe(d, ans) {
    const r = ans.r.map(lies);
    if (r.some(isNaN)) return fail('SYNTAX');
    const falsch = r.map((x, i) => !near(x, d.r[i]));
    if (falsch.includes(true)) {
      if (r.every((x, i) => !falsch[i] || near(x, -d.r[i]))) return fail('VORZEICHEN', 'VORZEICHEN_R');
      if (r.every((x, i) => !falsch[i] || near(x, d.P[i] - d.A[i]))) return fail('NICHT_GETEILT');
      return fail('ZEILE');
    }
    if ((ans.urteil === 'ja') === d.auf) return { ok: true };
    return fail('URTEIL', d.auf ? 'URTEIL_JA' : 'URTEIL_NEIN');
  }
  /** Q eindeutig bestimmt; je nach Art der Aufgabe passende Hinweise */
  function pruefePunkt(d, ans) {
    const q = ans.map(lies);
    if (q.some(isNaN)) return fail('SYNTAX');
    if (gleich(q, d.Q)) return { ok: true };
    const aufG = parallel(minus(q, d.A), d.u);
    if (d.art === 'lot') {
      if (gleich(q, d.P)) return fail('AUSGANGSPUNKT');
      return aufG ? fail('NICHT_SENKRECHT') : fail('NICHT_AUF_G');
    }
    if (gleich(q, minus(d.Q, d.A))) return fail('STUETZ_FEHLT');
    if (d.art === 'r') return gleich(q, minus(d.A, minus(d.Q, d.A))) ? fail('VORZEICHEN', 'VORZEICHEN_P') : aufG ? fail('PARAMETER') : fail('NICHT_AUF_G');
    if (!near(q[d.k], d.wert)) return aufG ? fail('KOORDINATE') : fail('WRONG');
    return fail('NICHT_AUF_G');
  }

  /* ---------- Aufgaben ---------- */
  const ohneNull = (rng, m) => { let x = 0; while (!x) x = rng.int(-m, m); return x; };
  const drei = f => [f(), f(), f()];
  const klein = (p, m) => p.every(x => Math.abs(x) <= m);
  const ggt = (a, b) => (b ? ggt(b, a % b) : Math.abs(a));
  const einfach = u => u.reduce(ggt, 0) === 1;
  function wuerfle(bau) { for (let i = 0; i < 5000; i++) { const d = bau(); if (d) return d; } throw new Error('S22: keine Aufgabe gefunden'); }
  const richtung = (rng, m) => { let u; do u = drei(() => ohneNull(rng, m)); while (!einfach(u)); return u; };
  const verschieden = (...v) => new Set(v.map(a => a.join())).size === v.length;

  function dGerade(level, rng) {
    return wuerfle(() => {
      const art = level === 1 ? 'zwei' : rng.pick(['achse', 'parallel']), A = drei(() => rng.int(-4, 5));
      let u, h0 = null, k = null;
      if (art === 'achse') { k = rng.int(0, 2); u = [0, 0, 0]; u[k] = 1; } else u = drei(() => rng.int(-5, 5));
      const B = plus(A, u);
      if (null3(u) || null3(A) || !klein(B, 7) || parallel(A, u) || !verschieden(A, u, B, plus(A, B), mal(-1, u))) return null;
      if (art !== 'achse' && !einfach(u)) return null;
      if (art === 'parallel') { h0 = drei(() => rng.int(-4, 5)); if (parallel(minus(h0, A), u) || gleich(h0, A)) return null; }
      return { art, A, u, B, h: h0, k };
    });
  }
  function dProbe(level, rng, A0, u0) {
    return wuerfle(() => {
      const halb = level === 2, u = u0 || (halb ? mal(2, richtung(rng, 2)) : richtung(rng, 4)), A = A0 || drei(() => rng.int(-4, 5));
      const r0 = halb ? rng.pick([-1.5, -0.5, 0.5, 1.5]) : rng.pick([-3, -2, -1, 2, 3]), auf = rng.chance(0.5), r = [r0, r0, r0];
      if (!auf) r[rng.int(0, 2)] += rng.pick([-1, 1]);
      const P = A.map((a, i) => a + r[i] * u[i]);
      return klein(P, 9) && !r.includes(0) ? { A, u, P, r, auf, name: 'P' } : null;
    });
  }
  function dPunkt(level, rng) {
    return wuerfle(() => {
      const art = level === 1 ? 'r' : rng.pick(['ebene', 'ebene', 'koord']), u = richtung(rng, 4), r = rng.pick([-3, -2, 2, 3]), k = rng.int(0, 2), A = drei(() => rng.int(-5, 6));
      if (art === 'ebene') A[k] = -r * u[k];
      const Q = plus(A, mal(r, u));
      return klein(Q, 9) && klein(A, 9) && !null3(A) && !null3(Q) ? { art, A, u, r, k, Q, wert: art === 'ebene' ? 0 : Q[k] } : null;
    });
  }
  function dLot(level, rng) {
    return wuerfle(() => {
      const u = richtung(rng, 3), A = drei(() => rng.int(-4, 5)), r = rng.pick([-2, -1, 1, 2]), Q = plus(A, mal(r, u)), n = drei(() => rng.int(-4, 4));
      if (null3(n) || skalar(n, u) !== 0) return null;
      const P = plus(Q, n);
      return klein(P, 7) && klein(Q, 7) ? { art: 'lot', A, u, r, Q, P } : null;
    });
  }

  const hinweis = (stage, k, v, action) => ({ stage, text: T(k, v), action: action || {} });
  const zeileText = (d, i) => ACHSEN[i] + ': ' + num(d.P[i]) + ' = ' + num(d.A[i]) + ' + r · ' + kl(d.u[i]);
  const key = d => [d.art, d.A, d.u, d.P, d.Q].join('_');
  /** Modus mit einer Eingabe */
  function modus(id, ab, o) {
    return {
      generate(level, lp, rng) { return this.bau(o.daten(level, rng)); },
      bau(d) {
        const v = o.werte(d);
        return { key: id + key(d), prompt: T(o.frage(d), v), data: Object.assign({}, d, { v }), answerType: id, solution: o.loesung(d),
          hints: [hinweis(1, o.h1(d), v), hinweis(2, id + '.h2', v, { show: true })], meta: { ab, competence: id } };
      },
      check(task, ans) { const c = o.pruefe(task.data, ans); return c.ok ? { ok: true, praise: T(id + '.ok', task.data.v) } : c; },
      brief: a => (a.r ? a.r.join(' | ') + ', ' + a.urteil : [].concat(a).join(' | ')),
      label: task => T(o.frage(task.data), task.data.v) + (id === 'gerade' ? '' : ' ' + gText(task.data)),
      praise: task => T(id + '.ok', task.data.v),
      render(stage, task, ctx) { const pr = !!(ctx && ctx.pruefung); mount(stage, task.data, o.kopf(task.data), o.szene, pr); if (o.extra && !pr) o.extra(task.data); },
      input(entry, task, submit) { return o.eingabe(entry, task.data, submit); },
      applyHint(hi, task) { if (hi.stage === 2) loese(); else if (o.zeigH1) o.zeigH1(task.data); },
      afterOk: loese,
      resultText: resultText(id)
    };
  }
  const G = d => ({ A: d.A, u: d.u, name: 'g' });

  const gerade = modus('gerade', 'I', {
    daten: dGerade, frage: d => 'gerade.p.' + d.art, h1: d => 'gerade.h1.' + d.art, pruefe: pruefeGerade, loesung: d => [...d.A, ...d.u].map(num), eingabe: eGerade,
    werte: d => ({ A: pkt('A', d.A), B: pkt('B', d.B), achse: ACHSEN[d.k == null ? 0 : d.k], u: vek(d.u), g: gText(d) }),
    kopf: d => [punktText('A', d.A), d.art === 'zwei' ? punktText('B', d.B) : null, d.h ? gleichung('h', d.h, d.u, 's') : null].filter(Boolean),
    szene: c => ({ punkte: [{ p: c.d.A, name: 'A' }].concat(c.d.art === 'zwei' ? [{ p: c.d.B, name: 'B' }] : []), geraden: (c.d.h ? [{ A: c.d.h, u: c.d.u, name: 'h', cls: 'is-zweit' }] : []).concat(c.loesung ? [G(c.d)] : []) })
  });
  const probeZeilen = d => cur.notiz.replaceChildren(...[0, 1, 2].map(i => h('span', { text: zeileText(d, i) })));
  const probe = modus('probe', 'I', {
    daten: dProbe, frage: () => 'probe.p', h1: () => 'probe.h1', pruefe: pruefeProbe, loesung: d => ({ r: d.r.map(num), urteil: d.auf ? 'ja' : 'nein' }), eingabe: eProbe,
    werte: d => ({ P: pkt('P', d.P), r1: num(d.r[0]), r2: num(d.r[1]), r3: num(d.r[2]), urteil: T(d.auf ? 'urteil.lang.ja' : 'urteil.lang.nein', { P: 'P' }) }),
    kopf: d => [gleichung('g', d.A, d.u), punktText('P', d.P)], zeigH1: probeZeilen,
    szene: c => ({ punkte: [{ p: c.d.P, name: 'P', cls: 'is-p' }], geraden: [G(c.d)] })
  });
  const punkt = modus('punkt', 'II', {
    daten: dPunkt, frage: d => 'punkt.p.' + d.art + (d.durch ? '.durch' : d.zuH ? '.zuh' : ''), h1: d => 'punkt.h1.' + d.art, pruefe: pruefePunkt, loesung: d => d.Q.map(num), eingabe: ePunkt('Q'),
    werte: d => ({ r: num(d.r), ebene: EBENEN[d.k], achse: ACHSEN[d.k], wert: num(d.wert), gl: num(d.A[d.k]) + ' + r · ' + kl(d.u[d.k]) + ' = ' + num(d.wert), Q: pkt('Q', d.Q) }),
    kopf: d => (d.durch ? [punktText('A', d.A), punktText('B', plus(d.A, d.u))] : d.zuH ? [punktText('A', d.A), gleichung('h', d.zuH, d.u, 's')] : [gleichung('g', d.A, d.u)]),      // durch/zuH: Prüfung, g ist erst aufzustellen
    szene: c => ({ punkte: [{ p: c.d.A, name: 'A' }].concat(c.loesung ? [{ p: c.d.Q, name: 'Q', cls: 'is-q' }] : []), geraden: [G(c.d)] })
  });
  /** Regler für r: Punkt X läuft auf g, die Strecke PX und ihre Länge laufen mit */
  function regler(d) {
    const c = cur, aus = h('output', { class: 's22-laenge' }), reg = h('input', { type: 'range', min: '-4', max: '4', step: '0.5', value: '0', 'aria-label': T('regler') });
    c.r = 0;
    const setze = () => { c.r = Number(reg.value); const X = plus(d.A, mal(c.r, d.u)), l = Math.hypot(...minus(X, d.P)); aus.textContent = T('laenge', { r: num(c.r), l: String(Math.round(l * 100) / 100).replace('.', ',') }); c.raum.zeichne(); };
    reg.addEventListener('input', setze);
    c.notiz.append(h('div', { class: 's22-regler' }, reg, aus));
    setze();
  }
  const lot = modus('lot', 'II', {
    daten: dLot, frage: () => 'lot.p', h1: () => 'lot.h1', pruefe: pruefePunkt, loesung: d => d.Q.map(num), eingabe: ePunkt('F'),
    werte: d => ({ P: pkt('P', d.P), r: num(d.r), F: pkt('F', d.Q), u: vek(d.u), n: vek(minus(d.Q, d.P)) }),
    kopf: d => [gleichung('g', d.A, d.u), punktText('P', d.P)], extra: regler,
    szene: c => {
      const X = c.loesung ? c.d.Q : plus(c.d.A, mal(c.r || 0, c.d.u));
      return { punkte: [{ p: c.d.P, name: 'P', cls: 'is-p' }, { p: X, name: c.loesung ? 'F' : 'X', cls: 'is-q' }], geraden: [G(c.d)], strecken: [{ a: c.d.P, b: X, cls: 's22-strecke' }] };
    }
  });

  /* ---------- Ganze Aufgabe: Gleichung → Punktprobe → Schnitt mit der xy-Ebene. Falsche Schritte zählen als Fehlversuch. ---------- */
  function dAufgabe(level, rng) {
    return wuerfle(() => {
      const u = level === 2 ? mal(2, richtung(rng, 2)) : richtung(rng, 4), r1 = rng.pick([-3, -2, 2, 3]), A = [rng.int(-4, 5), rng.int(-4, 5), -r1 * u[2]], B = plus(A, u), S = plus(A, mal(r1, u));
      if (!klein(B, 9) || !klein(S, 9) || !klein(A, 9) || !verschieden(A, u, B, plus(A, B), mal(-1, u)) || parallel(A, u)) return null;
      let p;
      try { p = dProbe(level, rng, A, u); } catch (e) { return null; }
      const C = p.P;
      return verschieden(A, B, C, S) ? { art: 'zwei', A, u, B, probe: Object.assign(p, { name: 'C' }), punkt: { art: 'ebene', A, u, r: r1, k: 2, Q: S, wert: 0 } } : null;
    });
  }
  const SCHRITTE = [
    { id: 'gerade', pruefe: (d, w) => pruefeGerade(d, w), ein: (e, d, s) => eGerade(e, d, s), loes: d => [...d.A, ...d.u].map(num), h1: 'gerade.h1.zwei' },
    { id: 'probe', pruefe: (d, w) => pruefeProbe(d.probe, w), ein: (e, d, s) => eProbe(e, d.probe, s), loes: d => ({ r: d.probe.r.map(num), urteil: d.probe.auf ? 'ja' : 'nein' }), h1: 'probe.h1' },
    { id: 'punkt', pruefe: (d, w) => pruefePunkt(d.punkt, w), ein: (e, d, s) => ePunkt('S')(e, d.punkt, s), loes: d => d.punkt.Q.map(num), h1: 'punkt.h1.ebene' }
  ];
  const zeigG = d => cur.kopf.replaceChildren(gleichung('g', d.A, d.u), punktText('C', d.probe.P));
  const aufgabe = {
    generate(level, lp, rng) {
      const d = dAufgabe(level, rng), p = d.probe, q = d.punkt;
      const v = { A: pkt('A', d.A), B: pkt('B', d.B), C: pkt('C', p.P), S: pkt('S', q.Q), g: gText(d), u: vek(d.u), P: 'C', ebene: 'xy', achse: 'z', wert: '0', r: num(q.r), r1: num(p.r[0]), r2: num(p.r[1]), r3: num(p.r[2]),
        gl: num(d.A[2]) + ' + r · ' + kl(d.u[2]) + ' = 0', urteil: T(p.auf ? 'urteil.lang.ja' : 'urteil.lang.nein', { P: 'C' }) };
      return { key: 'aufg' + key(d) + p.P, prompt: T('aufgabe.gerade', v), data: Object.assign(d, { v }), answerType: 'schritte', solution: SCHRITTE.map(s => s.loes(d)),
        hints: [hinweis(1, 'gerade.h1.zwei', v), hinweis(2, 'aufgabe.h2', v, { show: true })], meta: { ab: 'II', competence: 'aufgabe' } };
    },
    check(task, ans) { const c = SCHRITTE[ans.n].pruefe(task.data, ans.wert); return c.ok ? { ok: true, praise: T('aufgabe.ok', task.data.v) } : c; },
    brief: a => (a.wert.r ? a.wert.r.join(' | ') + ', ' + a.wert.urteil : a.wert.join(' | ')), label: task => [task.data.v.A, task.data.v.B, task.data.v.C].join(', '), praise: task => T('aufgabe.ok', task.data.v),
    render(stage, task) {
      const d = task.data;
      mount(stage, d, [punktText('A', d.A), punktText('B', d.B), punktText('C', d.probe.P)], c => ({
        punkte: [{ p: d.A, name: 'A' }, { p: d.B, name: 'B' }, { p: d.probe.P, name: 'C', cls: 'is-p' }].concat(c.loesung ? [{ p: d.punkt.Q, name: 'S', cls: 'is-q' }] : []), geraden: c.loesung || c.n ? [G(d)] : [] }));
    },
    input(entry, task, submit) {
      const d = task.data, v = d.v, feld = h('div', { class: 's22-feld' });
      let n = 0, api = null;
      entry.append(feld);
      function zeige() {
        feld.replaceChildren(h('p', { class: 's22-schritt', text: T('schritt', { n: n + 1, von: SCHRITTE.length }) }));
        LA.shell.promptEl.textContent = T('aufgabe.' + SCHRITTE[n].id, v);
        cur.n = n; cur.notiz.replaceChildren();
        if (n) { zeigG(d); task.hints[0] = hinweis(1, SCHRITTE[n].h1, v); }
        cur.raum.zeichne();
        api = SCHRITTE[n].ein(feld, d, wert => {
          if (!SCHRITTE[n].pruefe(d, wert).ok || n === SCHRITTE.length - 1) return submit({ n, wert });
          n++;
          LA.shell.coach.say(T('aufgabe.weiter.' + n, v), { state: 'ok', kind: 'ok' });
          zeige();
        });
      }
      zeige();
      return { mark: k => api.mark(k), retry: () => api.retry(), lock: () => api.lock(), solution: () => { if (n < 2) { n = 2; zeige(); } api.solution(); } };
    },
    applyHint(hi, task) { if (hi.stage === 2) { zeigG(task.data); loese(); } else if (cur.n === 1) probeZeilen(task.data.probe); },
    afterOk: loese,
    resultText: resultText('aufgabe')
  };

  /* ---------- Prüfungsaufgaben für S23: je 5 BE, Teilaufgaben an derselben Geraden (Format siehe S19) ---------- */
  const teilA = (modus, stufe, be, task) => ({ modus, stufe, be, task });
  const pruefung = {
    1: [
      rng => { const q = dPunkt(2, rng), d = dProbe(1, rng, q.A, q.u); return [teilA('probe', 1, 3, probe.bau(d)), teilA('punkt', 2, 2, punkt.bau(q))]; },
      rng => { const d = dAufgabe(1, rng); return [teilA('gerade', 1, 2, gerade.bau({ art: 'zwei', A: d.A, u: d.u, B: d.B, h: null, k: null })), teilA('punkt', 2, 3, punkt.bau(Object.assign({ durch: true }, d.punkt)))]; }
    ],
    2: [
      rng => wuerfle(() => {
        const q = dPunkt(2, rng), h0 = drei(() => rng.int(-4, 5));
        if (q.art !== 'koord' || parallel(minus(h0, q.A), q.u) || parallel(q.A, q.u) || !verschieden(q.A, q.u, plus(q.A, q.u))) return null;
        return [teilA('gerade', 2, 2, gerade.bau({ art: 'parallel', A: q.A, u: q.u, B: plus(q.A, q.u), h: h0, k: null })), teilA('punkt', 2, 3, punkt.bau(Object.assign({ zuH: h0 }, q)))];
      }),
      rng => { const d = dLot(2, rng), r = rng.pick([-1, 2, 3].filter(x => x !== d.r)); return [teilA('punkt', 1, 2, punkt.bau({ art: 'r', A: d.A, u: d.u, r, k: 0, Q: plus(d.A, mal(r, d.u)), wert: 0 })), teilA('lot', 2, 3, lot.bau(d))]; }
    ]
  };

  /* ---------- Erklärung ---------- */
  LA.app = {
    modes: { gerade, probe, punkt, lot, aufgabe }, pruefung,
    explanations: {
      gerade: {
        steps: () => ['punkte', 'richtung', 'parameter', 'probe', 'ebene'].map(id => ({ id, text: T('erk.' + id) })),
        mount(stage) {
          const A = [1, 2, 2], u = [2, 1, -1], B = plus(A, u), P = plus(A, mal(-1, u)), S = plus(A, mal(2, u)), vorher = cur;
          let i = 0;
          mount(stage, {}, [punktText('A', A), punktText('B', B)], () => ({
            punkte: [{ p: A, name: 'A' }, { p: B, name: 'B' }].concat(i === 3 ? [{ p: P, name: 'P', cls: 'is-p' }] : i === 4 ? [{ p: S, name: 'S', cls: 'is-q' }] : []),
            geraden: i >= 2 ? [{ A, u, name: 'g' }] : [], strecken: i === 1 ? [{ a: A, b: B, cls: 's22-strecke' }] : [] }));
          const eigen = cur; cur = vorher;               // die laufende Aufgabe behält ihr Material
          return { show(step, n) { i = n; eigen.kopf.replaceChildren(...(n >= 2 ? [gleichung('g', A, u)] : [punktText('A', A), punktText('B', B)])); eigen.raum.zeichne(); } };
        }
      }
    },
    _test: { lies, num }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
