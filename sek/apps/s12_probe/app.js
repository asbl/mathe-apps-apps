/* S12 Probe-Pflichtteil – acht gemischte Aufgaben wie im Pflichtteil des Mathewettbewerbs. Das Thema steht nicht dabei: Erkennen, welches
   Verfahren passt, gehört zur Aufgabe.
   Übungsformen: training (mit Rückmeldung und Hilfe nach jeder Aufgabe) · probe (ohne Hilfe, Aufgaben frei anwählbar, Auswertung am Ende).
   Die Aufgaben kommen aus den eingebundenen Apps (Manifest „teile“, LA.teile), der Bauplan steht in data.js. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, PLAN = g.PROBE_PLAN;
  const T = (k, v, i) => LA.t(k, v, i), h = (...a) => LA.h(...a);
  const teil = q => LA.teile[q.app], quelle = q => teil(q).app.modes[q.modus];

  /** fn mit den Texten der eingebundenen App ausführen: gleiche Schlüssel (tip.…) bedeuten je App etwas anderes */
  function mitTexten(q, fn) {
    const alt = LA.data.texts, t = teil(q);
    LA.data.texts = t.alle = t.alle || Object.assign({}, alt, t.texts);
    try { return fn(quelle(q)); } finally { LA.data.texts = alt; }
  }
  const ziehe = (liste, gewicht, rng) => { let r = rng.next() * liste.reduce((s, x) => s + gewicht(x), 0); return liste.find(x => (r -= gewicht(x)) < 0) || liste[liste.length - 1]; };

  function aufgabe(q, lp, rng) {
    const t = mitTexten(q, m => m.generate(q.stufe, lp, rng));
    return Object.assign(t, { key: q.app + '.' + t.key, quelle: q, meta: Object.assign({}, t.meta, { competence: q.thema }) });
  }
  /** acht Aufgaben einer Gruppe, gemischt; jede Übungsform höchstens einmal */
  function bogen(gruppe, lp, rng) {
    const plan = PLAN[gruppe];
    return rng.shuffle(plan.plaetze.map(themen => {
      const [thema, , formen] = ziehe(themen, x => x[1], rng), [app, modus] = ziehe(formen, x => x[2], rng);
      return { thema, app, modus, stufe: plan.stufe };
    })).map(q => aufgabe(q, lp, rng));
  }

  /* ---------- 1 Training: normale Runde, je Runde ein ganzer Bogen ---------- */
  const vorrat = new WeakMap();      // Zufallsgenerator der Runde → noch nicht gestellte Aufgaben
  const training = {
    generate(level, lp, rng) {
      let v = vorrat.get(rng);
      if (!v || !v.length) vorrat.set(rng, v = bogen(level, lp, rng));
      return v.pop();
    },
    variant(task, rng, lp) {
      const q = task.quelle, t = mitTexten(q, m => m.variant(Object.assign({}, task, { key: task.key.slice(q.app.length + 1), level: q.stufe }), rng, lp));
      return Object.assign(t, { key: q.app + '.' + t.key, quelle: q, meta: Object.assign({}, t.meta, { competence: q.thema }) });
    },
    resultText: sum => (sum.stars === 3 ? T('pp.stark') : null)
  };
  for (const [name, i] of Object.entries({ check: 0, render: 1, input: 1, applyHint: 1, label: 0, praise: 0 })) training[name] = (...a) => mitTexten(a[i].quelle, m => m[name](...a));
  training.brief = ans => U.klartext(anzeige(ans));

  /** Antwort lesbar: 4/19 · −3,5 · 1, 3, 4 */
  const anzeige = ans => (ans == null ? T('pp.offen') : typeof ans === 'number' ? U.zahl(ans) : Array.isArray(ans) ? ans.join(', ') : ans.n != null ? U.bruch(ans.z, ans.n) : String(ans));

  /* ---------- 2 Probe ---------- */
  function probe(gruppe) {
    const shell = LA.shell, s = shell.session, p = shell.params, lp = shell.lp;
    const rng = LA.rng.mulberry32(p.seed != null ? LA.rng.seedFrom(p.seed + ':probe:' + gruppe) : LA.rng.newSeed());
    const blatt = bogen(gruppe, lp, rng).map(task => ({ task, ans: undefined, ms: 0 }));
    const zurueck = p.lock && shell.fixedProfile ? {} : { back: () => shell.showHome() };
    let nr = 0, seit = Date.now(), sicher = false;

    const leiste = h('div', { class: 'pp-leiste', role: 'group', 'aria-label': T('pp.leiste') });
    const abgeben = h('button', { type: 'button', class: 'btn pp-abgeben', onclick: fertig });
    const stand = h('p', { class: 'pp-stand', 'aria-live': 'polite' });
    shell.promptEl = h('p', { class: 'prompt' }); shell.stage = h('div', { class: 'stage' }); shell.entry = h('div', { class: 'entry' });
    const node = h('section', { class: 'screen round pp', 'data-side': LA.profiles.settings.numpadSide === 'left' ? 'left' : 'right' },
      h('div', { class: 'progress pp-kopf' }, leiste, abgeben),
      h('div', { class: 'work' }, h('div', { class: 'prompt-row' }, shell.promptEl, LA.speech.button(() => shell.promptEl.textContent)), shell.stage, h('div', { class: 'coach pp-coach' }, stand)), shell.entry);
    shell.setScreen('free', node, zurueck);
    shell.currentText = () => shell.promptEl.textContent;
    shell.coach = null; shell.mode = training; shell.busy = false;
    // Der Kern liefert Eingaben an shell.round.submit; hier wird nur gespeichert, nicht bewertet
    shell.round = { task: null, level: gruppe, rng, submit(ans) { merke(ans); return null; } };
    shell.cleanups.push(() => { shell.round = null; });
    zeige(0);

    function zeit() { blatt[nr].ms += Date.now() - seit; seit = Date.now(); }
    function kopf() {
      leiste.replaceChildren(...blatt.map((b, i) => h('button', { type: 'button', class: 'pp-nr' + (i === nr ? ' is-jetzt' : '') + (b.ans !== undefined ? ' is-da' : ''), 'aria-current': i === nr ? 'step' : null,
        'aria-label': T(b.ans !== undefined ? 'pp.nr.da' : 'pp.nr.offen', { n: i + 1 }), text: String(i + 1), onclick: () => { zeit(); zeige(i); } })));
      const offen = blatt.filter(b => b.ans === undefined).length;
      abgeben.textContent = T(sicher && offen ? 'pp.trotzdem' : 'pp.abgeben');
      abgeben.classList.toggle('btn-primary', !offen);
    }
    function zeige(i) {
      nr = i; seit = Date.now(); sicher = false;
      const { task, ans } = blatt[i];
      shell.task = shell.round.task = task;
      shell.promptEl.textContent = task.prompt;
      shell.stage.replaceChildren();
      training.render(shell.stage, task, shell.ctx());
      shell.buildInput(task); shell.markEntry(task);
      stand.replaceChildren(...(ans === undefined ? [] : task.quelle.modus === 'muster' ? [T('pp.gespeichert')] : [T('pp.deine') + ' ', ...U.formel(anzeige(ans))]));
      kopf();
    }
    function merke(ans) {
      zeit(); blatt[nr].ans = ans;
      const weiter = [...blatt.keys()].map(k => (nr + 1 + k) % blatt.length).find(k => blatt[k].ans === undefined);
      if (weiter !== undefined) return zeige(weiter);
      zeige(nr); stand.textContent = T('pp.alle');
    }
    function fertig() {
      const offen = blatt.filter(b => b.ans === undefined).length;
      if (offen && !sicher) { sicher = true; kopf(); stand.textContent = T(offen === 1 ? 'pp.offen1' : 'pp.offenn', { n: offen }); return; }
      zeit(); werte();
    }

    /** Bewerten und melden: dieselben Sätze wie eine normale Runde (Protokoll, SCORM, Meldung an den Server) */
    function werte() {
      const r = new LA.engine.Round({ appId: shell.manifest.id, modeId: 'probe', mode: training, level: gruppe, lp, size: blatt.length, rng });
      for (const b of blatt) {
        const res = b.ans === undefined ? { ok: false } : training.check(b.task, b.ans); b.ok = res.ok; b.tip = res.tip || '';
        const e = { t: Math.floor(Date.now() / 1000), app: shell.manifest.id, mode: 'probe', level: gruppe, task: b.task.key, q: training.label(b.task), answer: b.ans === undefined ? [] : [training.brief(b.ans)], ok: b.ok, tries: b.ans === undefined ? 0 : 1, hint: 0, ms: b.ms,
          err: b.ok || b.ans === undefined ? [] : [res.errorCode || 'SONST'], c: b.task.quelle.thema };
        r.entries.push(e); LA.log.add(s.pdata, e); LA.scorm.interaction(e); LA.ext.task(e, shell);
      }
      const sum = r.summary(); sum.durationMs = blatt.reduce((z, b) => z + b.ms, 0);
      s.pdata.rounds++; s.pdata.stars += sum.stars; shell.save();
      LA.embed.post(sum); LA.scorm.roundDone(sum, s.pdata, lp, shell.manifest); LA.lv.score(sum.pct); LA.ext.round(sum, shell);
      ergebnis(sum, r);
    }

    function ergebnis(sum, r) {
      const ext = LA.ext.resultActions({ shell, summary: sum, round: r, locked: !!p.lock }), frei = !p.lock && !LA.data.build.scorm;      // Links nur, wo die Nachbar-Apps erreichbar sind
      const zeile = (b, i) => {
        const q = b.task.quelle, art = b.ans === undefined ? 'offen' : b.ok ? 'ok' : 'falsch';
        return h('li', { class: 'pp-zeile is-' + art }, h('b', { text: String(i + 1) }), h('span', { class: 'pp-thema', text: T('pp.thema.' + q.thema) }), h('span', { class: 'pp-art', text: T('pp.art.' + art) }),
          h('button', { type: 'button', class: 'btn btn-small', text: T('pp.ansehen'), 'aria-label': T('pp.ansehen.nr', { n: i + 1 }), onclick: () => ansehen(i, sum, r) }),
          frei && !b.ok ? h('a', { class: 'btn btn-small', href: `${q.app}.html?modus=${q.modus}&stufe=${q.stufe}` + (lp !== 'S' ? '&profil=' + lp : ''), text: T('pp.ueben') }) : null);
      };
      const min = Math.max(1, Math.round(sum.durationMs / 60000));
      const karte = h('div', { class: 'result-card pp-karte' }, h('h2', { text: T('pp.ergebnis') }), h('p', { class: 'result-count', text: T('pp.punkte', { k: sum.correct, n: sum.total }) + ' ' + T(min === 1 ? 'pp.zeit1' : 'pp.zeit', { m: min }) }),
        h('ol', { class: 'pp-liste' }, blatt.map(zeile)),
        h('div', { class: 'result-actions' }, h('button', { type: 'button', class: 'btn ' + (ext.primary ? '' : 'btn-primary'), text: T('pp.neu'), onclick: () => probe(gruppe) }), p.lock ? null : h('button', { type: 'button', class: 'btn', text: LA.t('result.other'), onclick: () => shell.showHome() }), ...ext.buttons));
      shell.setScreen('result', h('section', { class: 'screen result pp-result' }, karte), ext.back ? { back: ext.back } : zurueck);
      shell.currentText = () => T('pp.punkte', { k: sum.correct, n: sum.total });
    }

    /** Aufgabe mit Lösungsweg und Hilfebild ansehen */
    function ansehen(i, sum, r) {
      const b = blatt[i], task = b.task, muster = task.quelle.modus === 'muster', stage = h('div', { class: 'stage has-solution' });
      const falsch = blatt.map((x, k) => (x.ok ? -1 : k)).filter(k => k > i)[0];
      const text = (kopf, wert) => h('p', {}, h('span', { class: 'pp-klein', text: kopf }), h('b', {}, U.formel(wert)));
      const loesung = (task.hints.find(x => x.stage === 2) || {}).text;
      const seite = h('div', { class: 'entry pp-seite' }, muster ? null : text(T('pp.deine'), anzeige(b.ans)), muster ? null : text(T('pp.richtig'), anzeige(task.solution)),
        b.tip ? h('p', { class: 'pp-tipp', text: b.tip }) : null, h('p', { class: 'pp-weg', text: loesung }),
        falsch !== undefined ? h('button', { type: 'button', class: 'btn btn-primary', text: T('pp.naechste'), onclick: () => ansehen(falsch, sum, r) }) : null,
        h('button', { type: 'button', class: 'btn ' + (falsch === undefined ? 'btn-primary' : ''), text: T('pp.uebersicht'), onclick: () => ergebnis(sum, r) }));
      shell.setScreen('result', h('section', { class: 'screen round pp pp-ansehen' }, h('div', { class: 'progress pp-kopf' }, h('b', { text: T('pp.aufgabe', { n: i + 1 }) + ' · ' + T('pp.thema.' + task.quelle.thema) + ' · ' + T('pp.art.' + (b.ans === undefined ? 'offen' : b.ok ? 'ok' : 'falsch')) })),
        h('div', { class: 'work' }, h('div', { class: 'prompt-row' }, h('p', { class: 'prompt', text: task.prompt })), stage), seite), { back: () => ergebnis(sum, r) });
      shell.currentText = () => task.prompt + ' ' + loesung;
      training.render(stage, task, shell.ctx());
      training.applyHint({ stage: 2, action: { hilfe: 2 } }, task, shell.ctx());
    }
  }

  LA.app = { modes: { training, probe: { free: (box, ctx) => probe(ctx.level) } }, bogen };
})(typeof globalThis !== 'undefined' ? globalThis : this);
