/* S19 Gleichungen umformen – Klasse 7/8. Terme einer linearen Gleichung direkt anfassen: über das Gleichheitszeichen
   ziehen, gleichartige Terme aufeinander ziehen, durch den Faktor vor x teilen. Alles geht auch durch Antippen und mit
   der Tastatur.
   Modi: entdecken (die App rechnet jeden Schritt aus) · ueben (das Kind entscheidet Vorzeichen und Ergebnis selbst).
   Gleichung = { l: [Term], r: [Term] }, Term = { id, k, x } mit ganzer Zahl k und x: true/false. Leere Seite = 0.
   Der Regelkern (LA.app.kern) ist frei von DOM und erzeugt nur äquivalente Gleichungen. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v) => LA.t(k, v);
  const h = (...a) => LA.h(...a);
  const hint = (stage, key, vars) => ({ stage, text: T(key, vars), action: { stage } });

  /* ---------- Schreibweise ---------- */
  const betrag = (k, x) => (x ? (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'x' : String(Math.abs(k)));
  const allein = t => (t.k < 0 ? '−' : '') + betrag(t.k, t.x);                      // −3x
  const mitZeichen = t => (t.k < 0 ? '−\u00a0' : '+\u00a0') + betrag(t.k, t.x);               // − 3x, bricht nicht um
  const imTerm = (t, i) => (i ? mitZeichen(t) : allein(t));
  const seite = ts => (ts.length ? ts.map(imTerm).join(' ') : '0');
  const text = eq => seite(eq.l) + ' = ' + seite(eq.r);
  const klammer = n => (n < 0 ? '(−' + -n + ')' : String(n));
  const gegen = t => ({ k: -t.k, x: t.x });

  /* ---------- Regelkern ---------- */
  const andere = s => (s === 'l' ? 'r' : 'l');
  const wo = (eq, id) => (eq.l.some(t => t.id === id) ? 'l' : 'r');
  const finde = (eq, id) => eq[wo(eq, id)].find(t => t.id === id);
  /** Term auf die andere Seite: auf beiden Seiten wird die Gegenzahl addiert. */
  function wechsel(eq, id) {
    const s = wo(eq, id), t = finde(eq, id), z = andere(s);
    return { [s]: eq[s].filter(u => u.id !== id), [z]: eq[z].concat({ id, k: -t.k, x: t.x }) };
  }
  /** Zwei gleichartige Terme derselben Seite addieren; das Ergebnis steht an der Stelle des ersten. */
  function fassen(eq, a, b) {
    const s = wo(eq, a), A = finde(eq, a), B = finde(eq, b);
    if (a === b || s !== wo(eq, b) || A.x !== B.x) return null;
    const ts = eq[s], erster = ts.indexOf(A) < ts.indexOf(B) ? A : B, summe = { id: erster.id, k: A.k + B.k, x: A.x };
    return { [s]: ts.map(t => (t === erster ? summe : t)).filter(t => (t === summe ? t.k !== 0 : t !== A && t !== B)), [andere(s)]: eq[andere(s)] };
  }
  /** Steht ein Vielfaches von x allein und gegenüber nur eine Zahl? → { s, t, c } */
  function teilbar(eq) {
    for (const s of ['l', 'r']) {
      const o = eq[andere(s)];
      if (eq[s].length === 1 && eq[s][0].x && eq[s][0].k !== 1 && o.length <= 1 && !(o[0] && o[0].x)) return { s, t: eq[s][0], c: o[0] ? o[0].k : 0 };
    }
    return null;
  }
  function teilen(eq) {
    const d = teilbar(eq);
    if (!d || d.c % d.t.k !== 0) return null;
    const o = andere(d.s), q = d.c / d.t.k;
    return { [d.s]: [{ id: d.t.id, k: 1, x: true }], [o]: q === 0 ? [] : [{ id: eq[o][0].id, k: q, x: false }] };
  }
  /** Lösung ablesen: x allein auf einer Seite, gegenüber höchstens eine Zahl. */
  function fertig(eq) {
    for (const s of ['l', 'r']) {
      const o = eq[andere(s)];
      if (eq[s].length === 1 && eq[s][0].x && eq[s][0].k === 1 && o.length <= 1 && !(o[0] && o[0].x)) return { x: o[0] ? o[0].k : 0 };
    }
    return null;
  }
  const paar = (eq, s) => { for (const a of eq[s]) for (const b of eq[s]) if (a !== b && a.x === b.x) return [a, b]; return null; };
  /** Nächster sinnvoller Schritt (für Hilfe und Musterweg). */
  function naechster(eq) {
    if (fertig(eq)) return null;
    for (const s of ['l', 'r']) { const p = paar(eq, s); if (p) return { art: 'fassen', a: p[0], b: p[1] }; }
    const xl = eq.l.find(t => t.x), xr = eq.r.find(t => t.x);
    if (xl && xr) return { art: 'wechsel', a: xl.k < xr.k ? xl : xr };
    const zahl = eq[xl ? 'l' : 'r'].find(t => !t.x);
    if (zahl) return { art: 'wechsel', a: zahl };
    return { art: 'teilen', a: xl || xr };
  }
  function anwenden(eq, z) { return z.art === 'wechsel' ? wechsel(eq, z.a.id) : z.art === 'fassen' ? fassen(eq, z.a.id, z.b.id) : teilen(eq); }
  const summeText = (eq, z) => { const ts = eq[wo(eq, z.a.id)], p = [z.a, z.b].sort((a, b) => ts.indexOf(a) - ts.indexOf(b)); return allein(p[0]) + ' ' + mitZeichen(p[1]); };
  const opText = z => (z.art === 'wechsel' ? mitZeichen(gegen(z.a)) : z.art === 'teilen' ? ': ' + klammer(z.a.k) : T('s19.weg.fassen'));
  /** Musterweg: [{ text, op }], letzte Zeile ohne op */
  function weg(eq) {
    const out = [];
    for (let z = naechster(eq); z; z = naechster(eq)) { out.push({ text: text(eq), op: opText(z) }); eq = anwenden(eq, z); }
    out.push({ text: text(eq), op: '' });
    return out;
  }

  /** Entscheidung im Modus „ueben“: Frage und Antworten; genau eine ohne code. Falsche Antworten sind wirklich falsch. */
  function entscheidung(eq, z) {
    if (z.art === 'wechsel') {
      const v = { term: mitZeichen(z.a), op: mitZeichen(gegen(z.a)) };
      return { frage: T('s19.frage.wechsel', v), v, optionen: [z.a.k > 0 ? z.a : gegen(z.a), z.a.k > 0 ? gegen(z.a) : z.a]
        .map(t => ({ label: mitZeichen(t), code: t === z.a ? 'VORZEICHEN_SEITENWECHSEL' : null })) };
    }
    const optionen = [], nimm = (wert, label, code) => { if (!optionen.some(o => o.wert === wert)) optionen.push({ wert, label, code }); };
    if (z.art === 'fassen') {
      const p = z.a.k, q = z.b.k, x = z.a.x, s = p + q, zeig = k => (k === 0 ? '0' : allein({ k, x }));
      nimm(s, zeig(s), null);
      for (const w of [Math.abs(p) + Math.abs(q), p - q, -s]) if (optionen.length < 3) nimm(w, zeig(w), 'VORZEICHEN_ZUSAMMENFASSEN');
      if (x && s !== 0) optionen.push({ wert: 'ohne x', label: allein({ k: s, x: false }), code: 'VARIABLE_VERGESSEN' });
      const summe = summeText(eq, z);
      return { frage: T('s19.frage.fassen', { summe }), v: { summe }, optionen };
    }
    const { t, c } = teilbar(eq), k = t.k, C = allein({ k: c, x: false }), v = { term: allein(t), n: klammer(k), betrag: Math.abs(k), gleichung: text(eq) };
    nimm(c / k, 'x = ' + C + ' : ' + klammer(k), null);
    if (k < 0) nimm(c / -k, k === -1 ? 'x = ' + C : 'x = ' + C + ' : ' + -k, 'VORZEICHEN_TEILEN');
    nimm(c - k, 'x = ' + C + ' ' + mitZeichen({ k: -k, x: false }), 'STRICH_STATT_TEILEN');
    if (Math.abs(k) !== 1) nimm(c * k, 'x = ' + C + ' · ' + klammer(k), 'MAL_STATT_TEILEN');
    return { frage: T('s19.frage.teilen', v), v, optionen };
  }

  /* ---------- Aufgaben ---------- */
  function gleichung(level, lp, rng) {
    const leicht = lp === 'F', max = leicht ? 5 : 9, neg = () => rng.chance(0.5) ? -1 : 1;
    for (;;) {
      let a = rng.int(2, max), b = rng.int(1, leicht ? 10 : 20), c = 0, x = rng.int(1, leicht ? 6 : 10);
      if (level === 2) { a *= leicht ? 1 : neg(); b *= neg(); x *= neg(); if (a > 0 && b > 0 && x > 0) continue; }
      if (level === 3) {
        c = rng.int(1, max); b *= neg(); if (!leicht) x *= neg();
        if (lp === 'Fuchs') c *= neg();
        if (a === c || (leicht && a < c)) continue;
      }
      const d = a * x + b - c * x;
      if (d === 0 || Math.abs(d) > (leicht ? 40 : 100)) continue;
      const l = [{ id: 1, k: a, x: true }, { id: 2, k: b, x: false }], r = (c ? [{ id: 3, k: c, x: true }] : []).concat({ id: 4, k: d, x: false });
      return { eq: level === 2 && rng.chance(0.25) ? { l: r, r: l } : { l, r }, x };
    }
  }
  const werte = (ts, x) => ts.map((t, i) => { const s = t.x ? (Math.abs(t.k) === 1 ? '' : Math.abs(t.k) + ' · ') + klammer(x) : String(Math.abs(t.k)); return (t.k < 0 ? (i ? '− ' : '−') : i ? '+ ' : '') + s; }).join(' ');
  function generate(id, level, lp, rng) {
    const { eq, x } = gleichung(level, lp, rng), X = allein({ k: x, x: false });
    return { key: text(eq), prompt: T('s19.p.' + id), data: { eq, x, start: text(eq), probe: werte(eq.l, x) + ' = ' + werte(eq.r, x) }, answerType: 'component', solution: { x },
      hints: [hint(1, 's19.h1'), hint(2, 's19.h2', { x: X })], meta: { ab: id === 'ueben' || level === 3 ? 'II' : 'I', competence: 'umformen' } };
  }

  /* ---------- Oberfläche ---------- */
  let cur = null;
  const knopf = (label, fn, cls) => h('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), text: label, onclick: fn });

  class Tafel {
    constructor(stage, task, selbst) {
      Object.assign(this, { task, selbst, eq: task.data.eq, zeilen: [], frueher: [], sel: null, tipp: [], frage: null, info: '', neu: null, submit: null, zu: false });
      this.weg = h('ol', { class: 'gu-weg', 'aria-label': T('s19.weg'), tabindex: '0' });
      this.gl = h('div', { class: 'gu-eq', role: 'group' });
      this.meldung = h('p', { class: 'gu-info', role: 'status' });
      this.unten = h('div', { class: 'gu-feld-inhalt' });
      this.feld = h('div', { class: 'gu-feld' }, this.meldung, this.unten);
      this.el = h('div', { class: 'gu' }, this.weg, this.gl, this.feld);
      stage.append(this.el);
      this.zeichne();
    }
    get offen() { return !this.zu && !!this.submit; }

    zeichne() {
      this.weg.replaceChildren(...this.zeilen.map(z => this.zeile(z)));
      this.weg.hidden = !this.zeilen.length;
      this.weg.scrollTop = this.weg.scrollHeight;
      this.gl.setAttribute('aria-label', T('s19.gleichung', { gleichung: text(this.eq) }));
      this.gl.replaceChildren(this.seite('l'), h('span', { class: 'gu-gleich', text: '=' }), this.seite('r'));
      this.meldung.textContent = this.info;
      this.unten.replaceChildren(...this.bedienung());
      if (this.undo) this.undo.disabled = !this.offen || !this.frueher.length;
    }
    zeile(z, ziel) { return h('li', { class: ziel ? 'is-ziel' : '' }, h('span', { text: z.text }), h('span', { class: 'gu-op', text: z.op })); }
    seite(s) {
      const ts = this.eq[s];
      return h('div', { class: 'gu-seite', 'data-seite': s }, ts.length ? ts.map((t, i) => this.term(t, i)) : h('span', { class: 'gu-null', text: '0' }));
    }
    term(t, i) {
      const cls = ['gu-term', this.sel === t.id ? 'is-sel' : '', this.tipp.includes(t.id) ? 'is-tipp' : '', this.neu === t.id ? 'is-neu' : ''].filter(Boolean).join(' ');
      const b = h('button', { type: 'button', class: cls, 'data-id': t.id, text: imTerm(t, i), 'aria-pressed': String(this.sel === t.id), onclick: () => { if (!this.gezogen) this.waehle(t.id); } });
      b.disabled = !this.offen;
      this.ziehbar(b, t);
      return b;
    }

    /* Was gerade unter der Gleichung steht: Frage (ueben), Auswahl zum angetippten Term oder ein kurzer Hinweis. */
    bedienung() {
      if (!this.offen) return [];
      if (this.frage) {
        return [h('p', { text: this.frage.frage }), h('div', { class: 'gu-knoepfe' },
          this.frage.optionen.map(o => knopf(o.label, () => this.antwort(o), 'gu-option'))), knopf(T('s19.akt.abbrechen'), () => this.abbrechen(), 'gu-ab')];
      }
      if (this.sel != null) {
        const t = finde(this.eq, this.sel), d = teilbar(this.eq), ts = this.eq[wo(this.eq, t.id)], k = [];
        if (d && d.t.id === t.id) k.push(knopf(T('s19.akt.teilen', { n: klammer(t.k) }), () => this.schritt({ art: 'teilen', a: t }), 'btn-primary'));
        for (const u of ts) if (u !== t && u.x === t.x) k.push(knopf(T('s19.akt.fassen', { term: mitZeichen(u) }), () => this.schritt({ art: 'fassen', a: t, b: u })));
        k.push(knopf(T('s19.akt.wechsel'), () => this.schritt({ art: 'wechsel', a: t })));
        return [h('p', { text: T('s19.wahl', { term: allein(t) }) }), h('div', { class: 'gu-knoepfe' }, k)];
      }
      if (this.selbst) return [h('p', { text: T('s19.idle.selbst') })];      // ohne Wink, welcher Schritt dran ist
      const d = teilbar(this.eq);
      return [h('p', { text: d ? T('s19.idle.teilen', { term: allein(d.t) }) : T(paar(this.eq, 'l') || paar(this.eq, 'r') ? 's19.idle.gleich' : 's19.idle') })];
    }
    fokus(wahl) { const e = this.el.querySelector(wahl); if (e) e.focus({ preventScroll: true }); }
    waehle(id) {
      if (!this.offen || this.frage) return;
      this.sel = this.sel === id ? null : id;
      this.info = '';
      this.zeichne();
      this.fokus('[data-id="' + id + '"]');
    }
    abbrechen() { const id = this.frage.z.a.id; this.frage = null; this.sel = null; this.zeichne(); this.fokus('[data-id="' + id + '"]'); }

    /** Ein Schritt ist gewählt: gleich ausführen (entdecken) oder erst entscheiden lassen (ueben). */
    schritt(z) {
      if (!this.offen) return;
      this.info = '';
      if (!this.selbst) return this.ausfuehren(z);
      this.sel = z.a.id;
      this.frage = Object.assign(entscheidung(this.eq, z), { z });
      if (z.art !== 'wechsel') this.frage.optionen = LA.rng.mulberry32(this.zeilen.length * 31 + Math.abs(z.a.k) * 7 + this.task.data.x + 50).shuffle(this.frage.optionen);
      this.zeichne();
      this.fokus('.gu-option');
    }
    antwort(o) {
      if (!this.offen) return;
      const f = this.frage;
      this.frage = null; this.sel = null;
      if (!o.code) return this.ausfuehren(f.z);
      this.zeichne();
      this.fokus('[data-id="' + f.z.a.id + '"]');
      this.submit({ code: o.code, v: f.v, kurz: f.frage + ' ' + o.label });
    }
    ausfuehren(z) {
      const alt = this.eq, neu = anwenden(alt, z);
      if (!neu) return;
      this.frueher.push(alt);
      this.zeilen.push({ text: text(alt), op: opText(z) });
      this.eq = neu; this.sel = null; this.tipp = [];
      const da = [z.a, z.b].map(t => t && neu.l.concat(neu.r).find(u => u.id === t.id)).find(Boolean);
      this.neu = da ? da.id : null;
      this.info = z.art === 'wechsel' ? T('s19.info.wechsel', { op: opText(z) }) : z.art === 'teilen' ? T('s19.info.teilen', { n: klammer(z.a.k) })
        : T('s19.info.fassen', { summe: summeText(alt, z), wert: da ? allein(da) : '0' });
      const f = fertig(neu);
      this.zeichne();
      this.neu = null;
      if (f) return this.submit(f);
      this.fokus(da ? '[data-id="' + da.id + '"]' : '.gu-term');
    }
    zurueck() {
      if (!this.offen || !this.frueher.length) return;
      this.eq = this.frueher.pop(); this.zeilen.pop();
      Object.assign(this, { sel: null, frage: null, tipp: [], info: '' });
      this.zeichne();
      this.fokus('.gu-term');
    }

    /* ---------- Ziehen (Finger, Stift, Maus) ---------- */
    ziehbar(b, t) {
      let start = null, ziel = null, zug = false;
      const loese = () => { this.el.querySelectorAll('.is-ziel:not(li)').forEach(e => e.classList.remove('is-ziel')); };
      const suche = (x, y) => {
        const s = wo(this.eq, t.id), m = this.gl.querySelector('.gu-gleich').getBoundingClientRect(), f = this.gl.getBoundingClientRect();
        if (y < f.top - 60 || y > f.bottom + 60) return null;
        if (s === 'l' ? x > m.left : x < m.right) return { el: this.gl.querySelector('[data-seite="' + andere(s) + '"]'), z: { art: 'wechsel', a: t } };
        const e = Array.from(this.gl.querySelectorAll('[data-seite="' + s + '"] .gu-term')).find(u => { const r = u.getBoundingClientRect(); return u !== b && x > r.left - 8 && x < r.right + 8; });
        if (!e) return null;
        const u = finde(this.eq, Number(e.dataset.id));
        return u.x === t.x ? { el: e, z: { art: 'fassen', a: t, b: u } } : { ungleich: u };
      };
      const ende = () => { start = null; zug = false; ziel = null; loese(); b.classList.remove('is-zug'); b.style.transform = ''; };
      b.addEventListener('pointerdown', e => {
        if (!this.offen || this.frage || start || !e.isPrimary || e.button > 0) return;
        this.gezogen = false;
        start = { x: e.clientX, y: e.clientY, id: e.pointerId };
        b.setPointerCapture(e.pointerId);
      });
      b.addEventListener('pointermove', e => {
        if (!start || e.pointerId !== start.id) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!zug && Math.hypot(dx, dy) < 8) return;
        zug = true; this.gezogen = true;
        b.classList.add('is-zug');
        b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        loese();
        ziel = suche(e.clientX, e.clientY);
        if (ziel && ziel.el) ziel.el.classList.add('is-ziel');
      });
      b.addEventListener('pointerup', e => {
        if (!start || e.pointerId !== start.id) return;
        const z = zug ? ziel : null;
        ende();
        setTimeout(() => { this.gezogen = false; }, 0);      // der Klick direkt nach dem Loslassen zählt nicht als Antippen
        if (!z || !this.offen) return;
        this.sel = null;
        if (z.z) return this.schritt(z.z);
        this.info = T('s19.info.ungleich', { a: allein(t), b: allein(z.ungleich) });
        this.zeichne();
      });
      b.addEventListener('pointercancel', () => { ende(); this.gezogen = false; });
    }

    /* ---------- Hilfe und Abschluss ---------- */
    tippZeigen() {
      const z = naechster(this.eq);
      if (!z) return;
      Object.assign(this, { frage: null, sel: null, tipp: [z.a.id].concat(z.b ? z.b.id : []) });
      this.info = T('s19.naechst.' + z.art, { term: allein(z.a), n: klammer(z.a.k), summe: z.b ? summeText(this.eq, z) : '' });
      this.zeichne();
    }
    loesung() {
      this.zu = true;
      const w = weg(this.task.data.eq);
      this.weg.replaceChildren(...w.map((z, i) => this.zeile(z, i === w.length - 1)));
      this.weg.hidden = false; this.weg.classList.add('is-voll');
      this.gl.hidden = true; this.feld.hidden = true;
      if (this.undo) this.undo.hidden = true;
    }
    sperren() {
      if (this.zu) return;
      Object.assign(this, { zu: true, frage: null, sel: null, tipp: [] });
      this.zeichne();
      if (this.undo) this.undo.hidden = true;
    }
  }

  const modus = id => ({
    generate: (level, lp, rng) => generate(id, level, lp, rng),
    check(task, ans) {
      if (ans && ans.x === task.data.x) return { ok: true };
      if (ans && ans.code) return { ok: false, errorCode: ans.code, tip: T('s19.tip.' + ans.code, ans.v) };
      return { ok: false };
    },
    brief: ans => (ans.code ? ans.kurz : 'x = ' + allein({ k: ans.x, x: false })),
    label: task => task.data.start,
    praise: task => T('s19.ok', { x: allein({ k: task.data.x, x: false }), probe: task.data.probe }),
    render(stage, task) { cur = new Tafel(stage, task, id === 'ueben'); },
    input(entry, task, submit) {
      const tafel = cur;
      tafel.submit = submit;
      tafel.undo = knopf(T('s19.akt.zurueck'), () => tafel.zurueck(), 'gu-undo');
      entry.append(tafel.undo);
      tafel.zeichne();
      return { lock: () => tafel.sperren() };
    },
    applyHint(hi) { if (cur) { if (hi.stage === 2) cur.loesung(); else cur.tippZeigen(); } },
    resultText: sum => (sum.stars === 3 ? T('res.' + id + '.3') : null)
  });

  /* ---------- Erklärungen ---------- */
  const mount = stage => { const w = h('div', { class: 'gu-erk' }); stage.append(w); return { show: s => w.replaceChildren(...(s.lines || []).map(z => h('div', { class: 'gu-zeile', text: z }))) }; };
  const explanations = {
    seitenwechsel: { mount, steps: () => [
      { id: 'start', text: T('erk.sw.1'), lines: ['3x + 5 = 14'] },
      { id: 'beide', text: T('erk.sw.2'), lines: ['3x + 5 = 14', '3x + 5 − 5 = 14 − 5'],
        ask: { q: T('erk.sw.q'), options: [{ label: '3x', ok: true }, { label: '3x + 10' }, { label: '3x − 5' }], yes: T('erk.sw.y'), no: T('erk.sw.n') } },
      { id: 'weg', text: T('erk.sw.3'), lines: ['3x + 5 = 14', '3x = 14 − 5'] },
      { id: 'merke', text: T('erk.sw.4'), lines: ['3x = 14 − 5', '3x = 9'] }] },
    teilen: { mount, steps: () => [
      { id: 'start', text: T('erk.te.1'), lines: ['3x = 12', '3 · x = 12'] },
      { id: 'faktor', text: T('erk.te.2'), lines: ['3x = 12', 'x = 12 : 3', 'x = 4'] },
      { id: 'negativ', text: T('erk.te.3'), lines: ['−3x = 12', 'x = 12 : (−3)', 'x = −4'] },
      { id: 'merke', text: T('erk.te.4'), lines: ['3x = 12', 'x = 4'] }] }
  };

  LA.app = { modes: { entdecken: modus('entdecken'), ueben: modus('ueben') }, explanations,
    kern: { text, wechsel, fassen, teilen, teilbar, fertig, naechster, anwenden, weg, entscheidung } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
