/* S23 Probeprüfung Teil A (Oberstufe) – hilfsmittelfreier Prüfungsteil mit Pflicht- und Wahlaufgaben, Zeit und Bewertungseinheiten (BE).
   Keine Rückmeldung während der Prüfung, Auswertung mit Lösungswegen am Ende.
   Die Aufgaben kommen aus den eingebundenen Apps (Manifest „teile“): LA.teile[<app>].app.pruefung[niveau] liefert Funktionen
   (rng) → [{ modus, stufe, be, task }, …], je Aufgabe 5 BE. Der Aufbau je Kurs steht in KURSE.
   Der Stand liegt in den Profildaten (pdata.pruefung): Startzahl, Antworten, Wahl, Zeit. Aus der Startzahl entsteht derselbe Bogen neu. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const T = (k, v, i) => LA.t(k, v, i), h = (...a) => LA.h(...a);
  const GEBIET = { analysis: ['s19_tangenten', 's25_integrale', 's28_graphen'], geometrie: ['s22_punkt_gerade', 's26_ebenen', 's29_lage'], stochastik: ['s21_baumdiagramm', 's24_binomialverteilung', 's27_vierfeldertafel'] };
  /* bloecke: { wahl: 0 = Pflicht, sonst Anzahl der zu wählenden Aufgaben; niveau; plaetze: Sachgebiete }.
     Die Aufgabenart wird ausgelost, innerhalb eines Bogens kommt keine zweimal vor. Gibt es zu einem
     Sachgebiet mehrere Apps, wechseln sich die Themen ab. */
  const KURSE = {
    1: { minuten: 100, gesamt: 80, bloecke: [
      { wahl: 0, niveau: 1, plaetze: ['analysis', 'geometrie', 'stochastik'] },
      { wahl: 1, niveau: 1, plaetze: ['analysis', 'geometrie', 'stochastik'] },
      { wahl: 1, niveau: 2, plaetze: ['analysis', 'geometrie', 'stochastik'] }] },
    2: { minuten: 110, gesamt: 100, bloecke: [
      { wahl: 0, niveau: 1, plaetze: ['analysis', 'analysis', 'geometrie', 'stochastik'] },
      { wahl: 2, niveau: 2, plaetze: ['analysis', 'analysis', 'geometrie', 'geometrie', 'stochastik', 'stochastik'] }] }
  };
  const VERSION = 1, BE = 5;

  /* ---------- Texte: Jede eingebundene App bringt ihre eigenen Schlüssel mit (tip.…), daher je Aufgabe umschalten ---------- */
  const EIGEN = LA.data.texts;
  function nutze(app) { const t = app && LA.teile[app]; LA.data.texts = t ? (t.alle = t.alle || Object.assign({}, EIGEN, t.texts)) : EIGEN; }
  const mitTexten = (app, fn) => { const alt = LA.data.texts; nutze(app); try { return fn(LA.teile[app].app); } finally { LA.data.texts = alt; } };
  const modusVon = t => { const a = LA.teile[t.app].app; return a.modes[t.modus] || a.pruefmodi[t.modus]; };

  /** Bogen zu Kurs und Startzahl: [{ nr, block, gebiet, teile: [{ app, modus, stufe, be, task }] }] */
  function bogen(kurs, seed) {
    const rng = LA.rng.mulberry32(LA.rng.seedFrom('pruefung:' + kurs + ':' + seed)), vorrat = {}, zuletzt = {}, out = [];
    KURSE[kurs].bloecke.forEach((b, block) => b.plaetze.forEach(gebiet => {
      const v = vorrat[gebiet + b.niveau] = vorrat[gebiet + b.niveau] || rng.shuffle(GEBIET[gebiet].flatMap(app => LA.teile[app].app.pruefung[b.niveau].map(bau => ({ app, bau }))));
      const i = v.findIndex(x => x.app !== zuletzt[gebiet]), { app, bau } = v.splice(Math.max(0, i), 1)[0];
      zuletzt[gebiet] = app;
      out.push({ nr: out.length + 1, block, gebiet, teile: mitTexten(app, () => bau(rng)).map(t => Object.assign(t, { app })) });
    }));
    return out;
  }
  /** Kennung des Bogens: passt sie nach einem Update nicht mehr, gehört der gespeicherte Stand zu anderen Aufgaben */
  const kennung = b => LA.rng.seedFrom(b.map(a => a.teile.map(t => t.task.key).join()).join('|')).toString(36);

  /* ---------- Antworten lesbar ---------- */
  const formel = s => ({ formel: s });
  const zahlTex = s => String(s).replace('.', '{,}');
  /** Ebenengleichung aus vier eingegebenen Zahlen, z. B. 2x − 3y + z = 6 */
  const ebene = a => a.slice(0, 3).map((k, i) => (k === '0' ? '' : (k[0] === '−' ? ' − ' : ' + ') + (k.replace('−', '') === '1' ? '' : k.includes('/') ? '(' + k.replace('−', '') + ')' : k.replace('−', '')) + 'xyz'[i])).join('').replace(/^ \+ /, '').replace(/^ − /, '−') + ' = ' + a[3];
  function anzeige(t, a) {
    if (a === undefined) return T('pa.offen');
    const name = (n, w) => (String(w).startsWith(n + ' =') ? String(w).replace('-', '−') : n + ' = ' + String(w).replace('-', '−').replace('.', ','));
    if (t.app === 's24_binomialverteilung' && Array.isArray(a)) {
      const d = t.task.data, z = a.map(x => zahlTex(x).replace(',', '{,}'));
      if (t.modus === 'ablesen') return 'P ≈ ' + a[0];
      if (t.modus === 'mup') return 'μ = ' + a[0] + ',  p = ' + a[1];
      if (t.modus === 'kenn') return { ms: 'μ = # und σ = #', pn: 'p = # und n = #', n: 'n = #', p: 'p = #' }[d.art].replace(/#/g, (_, i, s) => a[s.slice(0, i).split('#').length - 1]);
      return formel(d.art === 'genau' ? `\\binom{${z[0]}}{${z[1]}}\\cdot ${z[2]}^{${z[3]}}\\cdot ${z[4]}^{${z[5]}}` : (d.art === 'mind1' ? '1-' : '') + `${z[0]}^{${z[1]}}`);
    }
    if (t.app === 's26_ebenen') {
      const d = t.task.data;
      if (t.modus === 'lage') return 'n · u = ' + a.w + ' – ' + T('urteil.' + a.urteil);
      return { achsen: 'x = ' + a[0] + ',  y = ' + a[1] + ',  z = ' + a[2], koord: 'a = ' + a[0], abstand: String(a[0]), g: 'S(' + a.join(' | ') + ')', durch: 'S(' + a.join(' | ') + ')', spiegel: 'P′(' + a.join(' | ') + ')' }[d.art] || ebene(a);
    }
    if (t.app === 's29_lage') {
      const art = t.task.data.art;
      if (art === 'geraden' || art === 'ebenen') return T('urteil.' + a);
      if (art === 'spunkt') return 'S(' + a.join(' | ') + ')';
      if (art === 'sgerade' || art === 'koordebene') return 'x = (' + a.slice(0, 3).join('; ') + ') + t · (' + a.slice(3).join('; ') + ')';
      return art === 'eg' ? ebene(a) : 'a = ' + a[0];
    }
    if (t.app === 's25_integrale' && t.modus === 'stamm') return formel('F(x)=' + String(a).replace(/^F(\(x\)|\\left\(x\\right\))?=/, ''));
    if (t.app === 's27_vierfeldertafel' && t.modus === 'ausfuellen') return a.slice(0, 3).join(' / ') + ';  ' + a.slice(3, 6).join(' / ') + ';  ' + a.slice(6).join(' / ');
    if (t.app === 's28_graphen') return t.modus === 'ablesen' ? 'x = ' + String(a).replace('-', '−') : t.task.choices && /^[ABC]$/.test(a) ? 'Graph ' + a : String(a);
    switch (t.modus) {
      case 'ableiten': return formel("f'(x)=" + a);
      case 'tangente': return formel(('y=' + zahlTex(a.m) + '\\cdot x+' + zahlTex(a.b)).replace('+-', '-'));
      case 'parallel': return formel('Q(' + zahlTex(a.x) + '\\mid ' + zahlTex(a.y) + ')');
      case 'steigung': return name('m', a);
      case 'flaeche': return name('A', a);
      case 'ausfuellen': return a.slice(0, 2).join(' / ') + ';  ' + a.slice(2, 4).join(' / ') + ';  ' + a.slice(4).join(' / ');
      case 'rechnen': case 'bedingt': return name('P', a);
      case 'gerade': return 'x = (' + a.slice(0, 3).join('; ') + ') + r · (' + a.slice(3).join('; ') + ')';
      case 'probe': return 'r: ' + a.r.join('; ') + ' – ' + T('pa.probe.' + a.urteil);
      case 'punkt': case 'lot': return (t.modus === 'lot' ? 'F(' : 'Q(') + a.join(' | ') + ')';
      default: return String(a);
    }
  }
  function zeigeWert(t, a) {
    const w = mitTexten(t.app, () => anzeige(t, a)), el = h('b', { class: 'pa-wert' });      // auch in der Auswertung mit den Texten der App
    if (w.formel) LA.mathfield.renderStatic(el, w.formel); else el.textContent = w;
    return el;
  }

  /* ---------- Prüfung ---------- */
  function pruefung(kurs) {
    const shell = LA.shell, s = shell.session, p = shell.params, K = KURSE[kurs];
    const zurueck = p.lock && shell.fixedProfile ? {} : { back: () => shell.showHome() };
    let stand = null, B = null;

    const sichere = () => { s.pdata.pruefung = stand; shell.save(); };
    function lade() {
      const alt = s.pdata.pruefung;
      if (!alt || alt.v !== VERSION || alt.kurs !== kurs) return null;
      const b = bogen(kurs, alt.seed);
      return kennung(b) === alt.id ? { stand: alt, b } : null;
    }
    const antwort = (a, i) => stand.ans[a.nr + '.' + i];
    const gewaehlt = a => !K.bloecke[a.block].wahl || stand.wahl.includes(a.nr);
    const vollstaendig = a => a.teile.every((_, i) => antwort(a, i) !== undefined);
    const minuten = ms => Math.floor(ms / 60000);

    /* ----- Startseite ----- */
    function vorher() {
      const alt = lade(), pflicht = K.bloecke[0].plaetze.length, be = (pflicht + K.bloecke.reduce((z, b) => z + b.wahl, 0)) * BE;
      const zeilen = [T('pa.regel.zeit', { min: K.minuten }), T('pa.regel.pflicht', { n: pflicht }), T('pa.regel.wahl' + kurs), T('pa.regel.be', { be }), T('pa.regel.hilfe')];
      const beginne = () => { const seed = p.seed != null ? p.seed : LA.rng.newSeed(); B = bogen(kurs, seed); stand = { v: VERSION, kurs, seed, id: kennung(B), ans: {}, wahl: [], ms: 0, jetzt: [0, 0] }; sichere(); schreibe(); };
      const n = alt ? Object.keys(alt.stand.ans).length : 0;
      const karte = h('div', { class: 'result-card pa-karte' }, h('h2', { text: T('pa.titel' + kurs) }), h('ul', { class: 'pa-regeln' }, zeilen.map(z => h('li', { text: z }))),
        alt ? h('p', { class: 'pa-alt', text: T('pa.alt', { n, min: Math.max(0, K.minuten - minuten(alt.stand.ms)) }) }) : null,
        h('div', { class: 'result-actions' }, alt ? h('button', { type: 'button', class: 'btn btn-primary pa-weiter', text: T('pa.weiter'), onclick: () => { stand = alt.stand; B = alt.b; schreibe(); } }) : null,
          h('button', { type: 'button', class: 'btn pa-start' + (alt ? '' : ' btn-primary'), text: T(alt ? 'pa.neu' : 'pa.start'), onclick: beginne })));
      shell.setScreen('free', h('section', { class: 'screen result pa-seite1' }, karte), zurueck);
      shell.currentText = () => zeilen.join(' ');
    }

    /* ----- Aufgaben bearbeiten ----- */
    function schreibe() {
      let [nr, teil] = stand.jetzt, seit = Date.now(), sicher = false;
      const leiste = h('nav', { class: 'pa-leiste', 'aria-label': T('pa.leiste') }), kopf = h('div', { class: 'pa-aufgabe' });
      const uhr = h('button', { type: 'button', class: 'pa-uhr', onclick: () => { stand.ohneUhr = !stand.ohneUhr; tick(); } });
      const abgeben = h('button', { type: 'button', class: 'btn pa-abgeben', onclick: fertig }), meldung = h('p', { class: 'pa-stand', 'aria-live': 'polite' });
      shell.promptEl = h('p', { class: 'prompt' }); shell.stage = h('div', { class: 'stage' }); shell.entry = h('div', { class: 'entry' });
      const node = h('section', { class: 'screen round pa', 'data-side': LA.profiles.settings.numpadSide === 'left' ? 'left' : 'right' },
        h('div', { class: 'progress pa-kopf' }, h('div', { class: 'pa-zeile1' }, leiste, uhr, abgeben), kopf),
        h('div', { class: 'work' }, h('div', { class: 'prompt-row' }, shell.promptEl), shell.stage, h('div', { class: 'coach pa-coach' }, meldung)), shell.entry);
      shell.setScreen('free', node, zurueck);
      shell.currentText = () => shell.promptEl.textContent;
      shell.coach = null; shell.busy = false;
      // Der Kern liefert Eingaben an shell.round.submit; hier wird nur gespeichert, nicht bewertet
      shell.round = { task: null, level: kurs, rng: LA.rng.mulberry32(1), submit(a) { merke(a); return null; } };
      const takt = setInterval(() => { zeit(); tick(); if (Math.floor(stand.ms / 1000) % 15 === 0) sichere(); }, 1000);
      shell.cleanups.push(() => { clearInterval(takt); zeit(); if (!stand.ende) sichere(); shell.round = null; nutze(null); });

      /** Zeit zählt nur, solange die Prüfung offen und sichtbar ist; Pausen über 5 s (Gerät im Ruhezustand) zählen nicht */
      function zeit() { const t = Date.now(), d = t - seit; seit = t; if (d < 5000 && !document.hidden) stand.ms += d; }
      function tick() {
        const rest = K.minuten - minuten(stand.ms);
        uhr.textContent = stand.ohneUhr ? T('pa.uhr.aus') : rest > 0 ? T('pa.uhr', { min: rest }) : T('pa.uhr.vorbei', { min: minuten(stand.ms) - K.minuten });
        uhr.classList.toggle('is-knapp', !stand.ohneUhr && rest <= 10);
      }
      function zeichneKopf() {
        const teile = [];
        K.bloecke.forEach((b, k) => {
          teile.push(h('div', { class: 'pa-block' }, h('span', { class: 'pa-blockname', text: b.wahl ? T('pa.wahl', { k: b.wahl, n: b.plaetze.length }) : T('pa.pflicht') }), h('div', { class: 'pa-nummern' }, B.filter(a => a.block === k).map(a => {
            const da = gewaehlt(a) && vollstaendig(a), teilweise = gewaehlt(a) && !da && a.teile.some((_, i) => antwort(a, i) !== undefined), blass = b.wahl && !gewaehlt(a);
            return h('button', { type: 'button', class: 'pa-nr' + (B.indexOf(a) === nr ? ' is-jetzt' : '') + (da ? ' is-da' : teilweise ? ' is-teil' : '') + (blass ? ' is-blass' : ''), 'aria-current': B.indexOf(a) === nr ? 'step' : null,
              'aria-label': T('pa.nr.' + (blass ? 'nichtgewaehlt' : da ? 'fertig' : teilweise ? 'teil' : 'offen'), { n: a.nr, g: T('pa.g.' + a.gebiet) }), text: String(a.nr), onclick: () => zeige(B.indexOf(a), 0) });
          }))));
        });
        leiste.replaceChildren(...teile);
        const a = B[nr], w = K.bloecke[a.block].wahl;
        kopf.replaceChildren(h('b', { text: T('pa.aufgabe', { n: a.nr, g: T('pa.g.' + a.gebiet) }) }),
          ...a.teile.map((t, i) => h('button', { type: 'button', class: 'pa-teil' + (i === teil ? ' is-sel' : '') + (antwort(a, i) !== undefined ? ' is-da' : ''), 'aria-pressed': String(i === teil), text: 'ab'[i] + ') ' + T('pa.be', { be: t.be }), onclick: () => zeige(nr, i) })),
          ...(w && gewaehlt(a) ? [h('button', { type: 'button', class: 'pa-abwahl', text: T('pa.abwaehlen'), onclick: () => { stand.wahl = stand.wahl.filter(x => x !== a.nr); sichere(); zeige(nr, teil); } })] : []));
        abgeben.textContent = T(sicher ? 'pa.trotzdem' : 'pa.abgeben');
        abgeben.classList.toggle('btn-primary', !offenListe().length);
      }
      /** offene Stellen: fehlende Antworten und nicht getroffene Wahl */
      function offenListe() {
        const out = [];
        B.forEach((a, k) => { if (gewaehlt(a)) a.teile.forEach((_, i) => { if (antwort(a, i) === undefined) out.push([k, i]); }); });
        K.bloecke.forEach((b, k) => { const n = B.filter(a => a.block === k && stand.wahl.includes(a.nr)).length; for (let i = n; i < b.wahl; i++) out.push([B.findIndex(a => a.block === k && !stand.wahl.includes(a.nr)), 0]); });
        return out;
      }
      function zeige(k, i) {
        zeit(); nr = k; teil = i; sicher = false; stand.jetzt = [k, i];
        const a = B[k], t = a.teile[i], m = modusVon(t);
        if (shell.numpad) { shell.numpad.destroy(); shell.numpad = null; }
        nutze(t.app);
        shell.task = shell.round.task = t.task; shell.mode = m;
        shell.promptEl.textContent = t.task.prompt;
        shell.stage.replaceChildren(); shell.entry.replaceChildren(); meldung.textContent = '';
        m.render(shell.stage, t.task, shell.ctx({ pruefung: true }));
        if (gewaehlt(a)) {
          shell.buildInput(t.task); shell.markEntry(t.task);
          const alt = antwort(a, i);
          if (alt !== undefined) meldung.replaceChildren(T('pa.deine') + ' ', zeigeWert(t, alt));
        } else waehlen(a);
        zeichneKopf(); tick();
      }
      function waehlen(a) {
        const b = K.bloecke[a.block], schon = B.filter(x => x.block === a.block && stand.wahl.includes(x.nr)), voll = schon.length >= b.wahl, weg = schon[0];
        shell.entry.append(h('div', { class: 'pa-waehlen' }, h('p', { text: T(b.wahl === 1 ? 'pa.waehle1' : 'pa.waehlen', { k: b.wahl, n: b.plaetze.length }) + (voll ? ' ' + T('pa.tausch', { n: weg.nr }) : '') }),
          h('button', { type: 'button', class: 'btn btn-primary btn-go', text: T(voll ? 'pa.tauschen' : 'pa.nehmen'), onclick: () => { if (voll) stand.wahl = stand.wahl.filter(x => x !== weg.nr); stand.wahl.push(a.nr); sichere(); zeige(nr, 0); } })));
      }
      function merke(a) {
        zeit(); stand.ans[B[nr].nr + '.' + teil] = JSON.parse(JSON.stringify(a)); sichere();
        if (teil + 1 < B[nr].teile.length && antwort(B[nr], teil + 1) === undefined) return zeige(nr, teil + 1);
        const o = offenListe(), weiter = o.find(([k]) => k > nr) || o[0];
        if (weiter) return zeige(...weiter);
        zeige(nr, teil); meldung.textContent = T('pa.alle');
      }
      function fertig() {
        const n = offenListe().length;
        if (n && !sicher) { sicher = true; zeichneKopf(); meldung.textContent = T(n === 1 ? 'pa.offen1' : 'pa.offenn', { n }); return; }
        zeit(); werte();
      }
      zeige(nr, teil);
    }

    /* ----- Bewerten und melden: dieselben Sätze wie eine normale Runde (Protokoll, SCORM, Meldung an den Server) ----- */
    function werte() {
      stand.ende = true;
      const liste = B.filter(gewaehlt), erg = { teile: [], be: 0, von: (K.bloecke[0].plaetze.length + K.bloecke.reduce((z, b) => z + b.wahl, 0)) * BE, ms: stand.ms };
      const r = new LA.engine.Round({ appId: shell.manifest.id, modeId: 'pruefung', mode: {}, level: kurs, lp: shell.lp, size: liste.length, rng: LA.rng.mulberry32(1) });
      const anzahl = liste.reduce((z, a) => z + a.teile.length, 0);
      for (const a of liste) a.teile.forEach((t, i) => {
        const ans = antwort(a, i), x = mitTexten(t.app, () => { const m = modusVon(t); return { res: ans === undefined ? { ok: false } : m.check(t.task, ans), q: m.label(t.task), kurz: ans === undefined ? [] : [m.brief ? m.brief(ans) : ans] }; });
        const z = { a, t, i, ans, ok: x.res.ok, tip: x.res.tip || '' };
        erg.teile.push(z); if (z.ok) erg.be += t.be;
        const e = { t: Math.floor(Date.now() / 1000), app: shell.manifest.id, mode: 'pruefung', level: kurs, task: t.app + '.' + t.task.key, q: x.q, answer: x.kurz, ok: z.ok, tries: ans === undefined ? 0 : 1, hint: 0, ms: Math.round(stand.ms / anzahl),
          err: z.ok || ans === undefined ? [] : [x.res.errorCode || 'SONST'], c: a.gebiet };
        r.entries.push(e); LA.log.add(s.pdata, e); LA.scorm.interaction(e); LA.ext.task(e, shell);
      });
      const sum = r.summary(); sum.durationMs = stand.ms;
      s.pdata.rounds++; s.pdata.stars += sum.stars; delete s.pdata.pruefung; shell.save();
      LA.embed.post(sum); LA.scorm.roundDone(sum, s.pdata, shell.lp, shell.manifest); LA.lv.score(erg.be / erg.von); LA.ext.round(sum, shell);
      ergebnis(erg, sum, r);
    }

    function ergebnis(erg, sum, r) {
      const ext = LA.ext.resultActions({ shell, summary: sum, round: r, locked: !!p.lock }), frei = !p.lock && !LA.data.build.scorm;      // Links nur, wo die Nachbar-Apps erreichbar sind
      const zeile = z => {
        const art = z.ans === undefined ? 'offen' : z.ok ? 'ok' : 'falsch', ziel = LA.teile[z.t.app].app.modes[z.t.modus] ? z.t.modus : { flaeche: 'tangente', mup: 'aufgabe', kterm: 'term', ebene: 'aufgabe' }[z.t.modus];
        return h('li', { class: 'pa-erg is-' + art }, h('span', { class: 'pa-was' }, h('b', { text: z.a.nr + ' ' + 'ab'[z.i] + ')  ' + T('pa.von', { k: z.ok ? z.t.be : 0, n: z.t.be }) }), h('span', { text: T('pa.g.' + z.a.gebiet) })),
          h('button', { type: 'button', class: 'btn btn-small', text: T('pa.ansehen'), 'aria-label': T('pa.ansehen.nr', { n: z.a.nr + ' ' + 'ab'[z.i] }), onclick: () => ansehen(z, erg, sum, r) }),
          frei && !z.ok ? h('a', { class: 'btn btn-small', href: `${z.t.app}.html?modus=${ziel}&stufe=${z.t.stufe}`, text: T('pa.ueben') }) : null);
      };
      const gebiete = Object.keys(GEBIET).map(x => { const l = erg.teile.filter(z => z.a.gebiet === x); return l.length ? T('pa.g.' + x) + ' ' + T('pa.von', { k: l.reduce((q, z) => q + (z.ok ? z.t.be : 0), 0), n: l.reduce((q, z) => q + z.t.be, 0) }) : null; }).filter(Boolean);
      const karte = h('div', { class: 'result-card pa-karte' }, h('h2', { text: T('pa.ergebnis') }), h('p', { class: 'result-count', text: T('pa.be.gesamt', { k: erg.be, n: erg.von }) }),
        h('p', { text: gebiete.join('  ·  ') }), h('p', { text: T('pa.dauer', { min: Math.max(1, Math.round(erg.ms / 60000)), max: K.minuten }) + ' ' + T('pa.anteil', { n: erg.von, g: K.gesamt }) }),
        h('p', { class: 'pa-hinweis', text: T('pa.hinweis') }), h('ol', { class: 'pa-liste' }, erg.teile.map(zeile)),
        h('div', { class: 'result-actions' }, h('button', { type: 'button', class: 'btn ' + (ext.primary ? '' : 'btn-primary'), text: T('pa.nochmal'), onclick: vorher }), p.lock ? null : h('button', { type: 'button', class: 'btn', text: T('pa.start.seite'), onclick: () => shell.showHome() }), ...ext.buttons));
      shell.setScreen('result', h('section', { class: 'screen result pa-result' }, karte), ext.back ? { back: ext.back } : zurueck);
      shell.currentText = () => T('pa.be.gesamt', { k: erg.be, n: erg.von });
    }

    /** Teilaufgabe mit Lösungsweg und vollständigem Material ansehen */
    function ansehen(z, erg, sum, r) {
      const { t } = z, m = modusVon(t), stage = h('div', { class: 'stage has-solution' }), offen = erg.teile.filter(x => !x.ok), naechste = offen[offen.indexOf(z) + 1] || offen.find(x => erg.teile.indexOf(x) > erg.teile.indexOf(z));
      const weg = (t.task.hints.find(x => x.stage === 2) || {}).text;
      const wert = (kopf, a) => h('p', {}, h('span', { class: 'pa-klein', text: kopf }), zeigeWert(t, a));
      const seite = h('div', { class: 'entry pa-seite' }, wert(T('pa.deine'), z.ans), z.ok ? null : wert(T('pa.richtig'), t.task.solution), z.tip ? h('p', { class: 'pa-tipp', text: z.tip }) : null, h('p', { text: weg }),
        naechste ? h('button', { type: 'button', class: 'btn btn-primary', text: T('pa.naechste'), onclick: () => ansehen(naechste, erg, sum, r) }) : null,
        h('button', { type: 'button', class: 'btn ' + (naechste ? '' : 'btn-primary'), text: T('pa.uebersicht'), onclick: () => ergebnis(erg, sum, r) }));
      shell.setScreen('result', h('section', { class: 'screen round pa pa-ansicht' }, h('div', { class: 'progress pa-kopf' }, h('b', { text: T('pa.aufgabe', { n: z.a.nr + ' ' + 'ab'[z.i] + ')', g: T('pa.g.' + z.a.gebiet) }) + ' · ' + T('pa.von', { k: z.ok ? t.be : 0, n: t.be }) })),
        h('div', { class: 'work' }, h('div', { class: 'prompt-row' }, h('p', { class: 'prompt', text: t.task.prompt })), stage), seite), { back: () => ergebnis(erg, sum, r) });
      shell.currentText = () => t.task.prompt + ' ' + weg;
      nutze(t.app); shell.cleanups.push(() => nutze(null));      // Regler und Ziehpunkte im Material holen ihre Texte erst beim Bedienen
      m.render(stage, t.task, shell.ctx());
      m.applyHint({ stage: 2, action: { show: true } }, t.task, shell.ctx());
    }
    vorher();
  }

  LA.app = { modes: { pruefung: { free: (box, ctx) => pruefung(ctx.level) } }, bogen, KURSE, _test: { modusVon, mitTexten, anzeige, kennung } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
