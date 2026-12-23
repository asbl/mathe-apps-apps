/* E2E-Test für S20 Gleichungen umformen: node tests/e2e_s20_gleichungen_umformen.js [--shots]
   Prüft Ziehen (Maus und Finger), Antippen, Tastatur, Rechnung auf beiden Seiten, falsche Entscheidungen, Klammern, Brüche,
   besondere Fälle, Hilfe, Rückgängig, eigene Gleichungen samt Link und das Handy-Layout. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's20_gleichungen_umformen.html');
const Q = '?embed=1&profil=S&leise=1&lock=1';

const glatt = s => s.replace(/\u00a0/g, ' ');
const start = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click(); await page.waitForSelector('.gu-term'); };
/** feste Gleichungen statt zufälliger: derselbe Weg wie beim Link mit eigenen Gleichungen */
const stelle = async (page, s) => { await page.evaluate(x => { LA.profiles.settings.app.gleichungen = x; LA.shell.startRound(LA.shell.round.modeId, LA.shell.round.level); }, s); await page.waitForSelector('.gu-term'); };
const gl = page => page.locator('.gu-eq').evaluate(e => e.getAttribute('aria-label').replace('Gleichung: ', '').replace(/\u00a0/g, ' '));
const genau = t => new RegExp('^' + t.replace(/[+()]/g, '\\$&').replace(/ /g, '\\s') + '$');
const term = (page, t) => page.locator('.gu-term', { hasText: genau(t) }).first();
const knopf = (page, t) => page.locator('.gu-knoepfe .btn').filter({ hasText: t }).first();
const option = (page, t) => page.locator('.gu-option', { hasText: genau(t) });
const texte = async loc => (await loc.allTextContents()).map(glatt);
const bubble = async page => glatt(await page.locator('.bubble-text').textContent());
const info = async page => glatt(await page.locator('.gu-info').textContent());
const frage = async page => glatt(await page.locator('.gu-frage').textContent());
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const letzter = page => page.evaluate(() => LA.shell.round.last);
const seite = (page, s) => page.locator('.gu-seite[data-seite="' + s + '"]');
const mitte = async loc => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
const ziehe = async (page, von, nach) => { const [a, b] = await mitte(von), [c, d] = await mitte(nach); await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move((a + c) / 2, b - 5, { steps: 4 }); await page.mouse.move(c, d, { steps: 6 }); await page.mouse.up(); };
/** Anzeige der Rechnung auf beiden Seiten durch Antippen abkürzen */
const weiter = async page => { await page.waitForSelector('.gu-dazu'); await page.waitForTimeout(80); await page.locator('.gu-gleich').click(); await page.waitForSelector('.gu-dazu', { state: 'detached' }); };
const tippe = async (page, s) => { for (const c of s) await page.locator('.gu-taste[data-taste="' + c + '"]').click(); await page.locator('.gu-ok').click(); };

async function run(browser) {
  let ctx = await newContext(browser), page = await newPage(ctx);

  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S&leise=1');
  eq(await page.locator('.mode-title').allTextContents(), ['Waage: Was ist im Paket?', 'Probe: Passt die Zahl?', 'Umformen entdecken', 'Selbst umformen', 'Fehler im Rechenweg finden', 'Gleichungen aufstellen', 'Eigene Gleichungen'], 'sieben Übungen');

  section('Entdecken: ziehen, Rechnung auf beiden Seiten');
  await start(page, Q + '&modus=entdecken&stufe=1&seed=1');
  await stelle(page, '3x+5=14');
  await shotAll(page, 'entdecken_start');
  await ziehe(page, term(page, '+ 5'), seite(page, 'r'));
  eq([await texte(page.locator('.gu-dazu')), await gl(page)], [['− 5', '− 5'], '3x + 5 = 14'], 'zuerst steht − 5 auf beiden Seiten');
  eq(await texte(page.locator('.gu-term.is-weg')), ['+ 5'], '+ 5 hebt sich mit − 5 auf');
  ok((await info(page)).includes('Auf beiden Seiten − 5'), 'Begründung');
  await shotAll(page, 'entdecken_beide');
  await page.waitForSelector('.gu-dazu', { state: 'detached', timeout: 4000 });
  eq(await gl(page), '3x = 14 − 5', 'danach von selbst das Ergebnis');
  await ziehe(page, term(page, '− 5'), term(page, '14'));
  eq(await gl(page), '3x = 9', 'gleichartige Terme aufeinander gezogen');
  await term(page, '3x').click();
  await knopf(page, 'durch 3 teilen').click();
  eq(await texte(page.locator('.gu-dazu')), [': 3', ': 3'], 'Teilen steht auf beiden Seiten');
  await weiter(page);
  ok((await bubble(page)).startsWith('Richtig: x = 3. Probe: 3 · 3 + 5 = 14'), 'gelöst, Probe');
  eq(await texte(page.locator('.gu-weg li')), ['3x + 5 = 14− 5', '3x = 14 − 5zusammenfassen', '3x = 9: 3'], 'Rechenweg');
  eq((await letzter(page)).answer, ['x = 3'], 'Protokoll lesbar');

  section('Ziehen ohne Wirkung, ungleichartige Terme, Rückgängig');
  await stelle(page, '3x+5=14');
  await ziehe(page, term(page, '+ 5'), term(page, '3x'));
  eq([await gl(page), (await info(page)).includes('passen nicht zusammen'), await errs(page)], ['3x + 5 = 14', true, []], '3x und 5: Hinweis, kein Fehler');
  const [mx, my] = await mitte(term(page, '14'));
  await page.mouse.move(mx, my); await page.mouse.down(); await page.mouse.move(mx + 15, my + 5, { steps: 3 }); await page.mouse.up();
  eq([await gl(page), await page.locator('.gu-term.is-sel').count()], ['3x + 5 = 14', 0], 'kurz gezogen: Term springt zurück');
  await ziehe(page, term(page, '3x'), seite(page, 'r')); await weiter(page);
  eq(await gl(page), '5 = 14 − 3x', 'auch x darf hinüber');
  await page.locator('.gu-undo').click();
  eq([await gl(page), await page.locator('.gu-undo').isDisabled()], ['3x + 5 = 14', true], 'Schritt zurück');

  section('Entdecken: Klammer, Bruch');
  await stelle(page, '2(x-3)+1=11');
  await shotAll(page, 'klammer');
  await ziehe(page, page.locator('.gu-faktor'), page.locator('.gu-klammer'));
  eq(await gl(page), '2x − 6 + 1 = 11', 'Faktor auf die Klammer gezogen');
  await page.locator('.gu-undo').click();
  await ziehe(page, page.locator('.gu-klammer'), seite(page, 'r')); await weiter(page);
  eq(await gl(page), '1 = 11 − 2(x − 3)', 'ganze Klammer auf die andere Seite');
  await stelle(page, '3(x+2)=15');
  await page.locator('.gu-klammer').click(); await knopf(page, 'durch 3 teilen').click(); await weiter(page);
  eq(await gl(page), 'x + 2 = 5', 'oder zuerst teilen');
  await stelle(page, '3x/4-2=4');
  await shotAll(page, 'bruch');
  await ziehe(page, term(page, '− 2'), seite(page, 'r')); await weiter(page);
  await term(page, '4').click(); await knopf(page, 'zusammenfassen').click();
  await term(page, '3x/4').click(); await knopf(page, 'mit 4 malnehmen').click(); await weiter(page);
  eq(await gl(page), '3x = 24', 'mal 4');

  section('Üben Stufe 1: auswählen');
  await start(page, Q + '&modus=ueben&stufe=1&seed=1');
  const w1 = await page.evaluate(() => LA.shell.task.data);
  await page.locator('.gu-term').nth(1).click(); await knopf(page, 'Auf die andere Seite').click();
  eq(await page.locator('.gu-option').count(), 2, 'Vorzeichen auswählen');
  await page.locator('.gu-option', { hasText: '−' }).click(); await weiter(page);
  await page.locator('[data-seite="r"] .gu-term').first().click(); await knopf(page, 'zusammenfassen').click();
  await option(page, String(w1.eq.l[0].k * w1.x)).click();
  await page.locator('.gu-term').first().click();
  eq((await texte(page.locator('.gu-knoepfe .btn'))), ['x allein stellen', 'Auf die andere Seite'], 'Knopf verrät die Rechnung nicht');
  await knopf(page, 'x allein stellen').click();
  await shotAll(page, 'ueben_auswahl');
  await option(page, ': ' + w1.eq.l[0].k).click(); await weiter(page);
  eq((await letzter(page)).err, [], 'ohne Fehler gelöst');

  section('Üben ab Stufe 2: Rechnung und Ergebnis eingeben');
  await start(page, Q + '&modus=ueben&stufe=2&seed=1');
  await stelle(page, '-3x+5=-7');
  await term(page, '−3x').click(); await knopf(page, 'x allein stellen').click();
  eq([(await info(page)).includes('allein steht'), await errs(page)], [true, []], 'zu früh: Hinweis, kein Fehler');
  await ziehe(page, term(page, '+ 5'), seite(page, 'r'));
  eq([await gl(page), await frage(page)], ['−3x + 5 = −7', 'Was wird aus + 5 auf der anderen Seite?'], 'erst entscheiden');
  await option(page, '+ 5').click();
  eq([await errs(page), await gl(page)], [['VORZEICHEN_SEITENWECHSEL'], '−3x + 5 = −7'], 'Vorzeichenfehler gemeldet, Gleichung bleibt');
  eq(await page.locator('.erk-why').count(), 1, 'Knopf zur Erklärung');
  await shotAll(page, 'ueben_fehler');
  await ziehe(page, term(page, '+ 5'), seite(page, 'r')); await option(page, '− 5').click(); await weiter(page);
  await ziehe(page, term(page, '−7'), term(page, '− 5'));
  await page.locator('.gu-ok').click();
  ok((await info(page)).includes('Tippe dein Ergebnis'), 'leere Eingabe: Hinweis');
  await tippe(page, '−13');
  eq([await info(page), await errs(page)], ['Rechne noch einmal nach.', ['VORZEICHEN_SEITENWECHSEL']], 'erster Rechenfehler ist frei');
  await tippe(page, '−12');
  eq(await gl(page), '−3x = −12', 'Ergebnis übernommen');
  await term(page, '−3x').click(); await knopf(page, 'x allein stellen').click();
  await page.locator('.gu-taste[data-taste=":"]').click(); await page.locator('.gu-taste[data-taste="3"]').click();
  eq(glatt(await page.locator('.gu-anzeige').textContent()), ': 3', 'Anzeige der Rechnung');
  await shotAll(page, 'ueben_rechnung');
  await page.locator('.gu-ok').click();
  eq(await errs(page), ['VORZEICHEN_SEITENWECHSEL', 'VORZEICHEN_TEILEN'], 'durch 3 statt durch −3');
  eq(await page.locator('.gu-term.is-tipp').count(), 1, 'Hilfe 1 markiert den nächsten Term');
  await term(page, '−3x').click(); await knopf(page, 'x allein stellen').click(); await tippe(page, ':−3');
  eq(await frage(page), 'Was ergibt −12 : (−3)?', 'dann das Ergebnis');
  await tippe(page, '4'); await weiter(page);
  const e1 = await letzter(page);
  eq([e1.ok, e1.err], [true, ['VORZEICHEN_SEITENWECHSEL', 'VORZEICHEN_TEILEN']], 'gelöst, Fehlertypen im Protokoll');

  section('Üben: x auf beiden Seiten, nur mit der Tastatur');
  await stelle(page, '5x-3=2x-12');
  const taste = async loc => { await loc.focus(); await page.keyboard.press('Enter'); }, schreib = async s => { await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  await taste(term(page, '2x')); await taste(knopf(page, 'Auf die andere Seite')); await taste(option(page, '− 2x')); await weiter(page);
  await taste(term(page, '5x')); await taste(knopf(page, 'zusammenfassen'));
  await shotAll(page, 'ueben_ergebnis');
  await schreib('3x');
  eq(await gl(page), '3x − 3 = −12', '3x eingetippt');
  await taste(term(page, '− 3')); await taste(knopf(page, 'Auf die andere Seite')); await taste(option(page, '+ 3')); await weiter(page);
  await taste(term(page, '−12')); await taste(knopf(page, 'zusammenfassen')); await schreib('-9');
  await taste(term(page, '3x')); await taste(knopf(page, 'x allein stellen')); await schreib('/3'); await schreib('-3'); await weiter(page);
  eq([await gl(page), (await letzter(page)).err], ['x = −3', []], 'ohne Fehler gelöst');

  section('Üben: Klammer, Bruch, besondere Fälle');
  await stelle(page, '-2(x-5)=4');
  await page.locator('.gu-klammer').click(); await knopf(page, 'Klammer auflösen').click();
  await option(page, '−2x − 5').click();
  eq(await errs(page), ['KLAMMER_NUR_ERSTER'], 'nur ein Teil malgenommen');
  await page.locator('.gu-klammer').click(); await knopf(page, 'Klammer auflösen').click();
  await option(page, '−2x + 10').click();
  eq(await gl(page), '−2x + 10 = 4', 'aufgelöst');
  await stelle(page, 'x/4=3');
  await term(page, 'x/4').click(); await knopf(page, 'x allein stellen').click(); await shotAll(page, 'ueben_bruch'); await tippe(page, ':4');
  eq(await errs(page), ['TEILEN_STATT_MAL'], 'geteilt statt mal');
  await term(page, 'x/4').click(); await knopf(page, 'x allein stellen').click(); await tippe(page, '·4'); await tippe(page, '12'); await weiter(page);
  eq((await letzter(page)).ok, true, 'x = 12');
  await stelle(page, '3x+5=3x+8');
  await page.locator('[data-seite="r"] .gu-term').first().click(); await knopf(page, 'Auf die andere Seite').click(); await option(page, '− 3x').click(); await weiter(page);
  await term(page, '3x').click(); await knopf(page, 'zusammenfassen').click(); await tippe(page, '0');
  eq([await gl(page), await texte(page.locator('.gu-option'))], ['5 = 8', ['keine Lösung', 'jede Zahl ist Lösung', 'x = 0']], 'x fällt weg: Frage nach der Bedeutung');
  await shotAll(page, 'sonderfall');
  await option(page, 'x = 0').click();
  eq([await errs(page), await page.locator('.gu-option').count()], [['SONDERFALL'], 3], 'falsch: Frage bleibt');
  await option(page, 'keine Lösung').click();
  eq((await letzter(page)).answer.slice(-1), ['keine Lösung'], 'richtig');
  await page.locator('.entry .btn-go').click();

  section('Hilfe und drei Fehler: Rechenweg');
  await stelle(page, '3(x+2)=2x+10');
  const hilfe = () => page.evaluate(() => LA.shell.react(LA.shell.round.help()));
  await hilfe();
  eq([await page.locator('.gu-term.is-tipp').count(), await info(page)], [2, 'Löse die Klammer in 3(x + 2) auf.'], 'Hilfe 1');
  await hilfe();
  eq((await texte(page.locator('.gu-weg li'))).slice(-1), ['x = 4'], 'Hilfe 2: ganzer Rechenweg');
  ok((await bubble(page)).includes('x = 4'), 'Ergebnis in der Sprechblase');
  await shotAll(page, 'loesung');
  await stelle(page, '3x+5=14');
  await ziehe(page, term(page, '+ 5'), seite(page, 'r')); await option(page, '− 5').click();
  await hilfe(); await hilfe(); await page.waitForTimeout(1800);
  eq([await page.locator('.gu-weg li').count(), await page.locator('.gu-eq').isHidden()], [4, true], 'Hilfe während der Anzeige beider Seiten: Lösung bleibt stehen');
  await stelle(page, '3x+5=14');
  for (let i = 0; i < 3; i++) { await term(page, '+ 5').click(); await knopf(page, 'Auf die andere Seite').click(); await option(page, '+ 5').click(); }
  eq([(await letzter(page)).ok, await page.locator('.gu-weg li').count()], [false, 4], 'nach drei Fehlern: Lösung');

  section('Zufallsaufgaben aller Stufen und Lernwege bis zum Ende');
  for (const lp of ['F', 'S', 'Fuchs']) for (const st of [1, 2, 3, 4, 5, 6]) {
    await start(page, '?embed=1&leise=1&lock=1&profil=' + lp + '&modus=entdecken&stufe=' + st + '&seed=' + st);
    for (let i = 0; i < 14 && !(await letzter(page)); i++) {
      const z = await page.evaluate(() => { const k = LA.app.kern, e = k.lies(document.querySelector('.gu-eq').getAttribute('aria-label').replace('Gleichung: ', '')).eq, s = k.naechster(e), alle = e.l.concat(e.r); return { art: s.art, i: alle.findIndex(t => t.id === s.a.id) }; });
      const ids = await page.locator('.gu-term').evaluateAll(bs => [...new Set(bs.map(b => b.dataset.id))]);
      await page.locator('.gu-term[data-id="' + ids[z.i] + '"]').first().click();
      await knopf(page, { wechsel: 'Auf die andere Seite', fassen: 'zusammenfassen', klammer: 'Klammer auflösen', skala: 'Beide Seiten' }[z.art]).click();
      if (z.art === 'wechsel' || z.art === 'skala') await weiter(page);
    }
    eq((await letzter(page) || {}).ok, true, lp + ' Stufe ' + st);
  }

  section('Waage');
  const daten = () => page.evaluate(() => JSON.parse(JSON.stringify(Object.assign({ loesungszahl: LA.shell.task.solution }, LA.shell.task.data))));
  const oeffne = async (q, wahl) => { await page.goto(URL0 + q); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click(); await page.waitForSelector(wahl); };
  const suche = async (q, wahl, pred) => { for (let i = 1; i < 200; i++) { await oeffne(q + '&seed=' + i, wahl); const d = await daten(); if (pred(d)) return d; } throw new Error('Aufgabe nicht gefunden: ' + q); };
  const ziffern = async z => { for (const c of String(z)) await page.locator('.np-key', { hasText: new RegExp('^' + c + '$') }).click(); await page.locator('.np-ok').click(); };
  const knopfText = t => page.locator('.gu-option', { hasText: genau(t) });
  let d = await suche(Q + '&modus=waage&stufe=3', '.gu-paket', z => z.falsch.some(f => f[1] === 'TEILEN_VERGESSEN'));
  await shotAll(page, 'waage');
  const pakete = await page.locator('.gu-paket').count(), klein = Math.min(...['l', 'r'].map(s => d.eq[s].find(t => t.x).k));
  for (let i = 0; i < klein; i++) await page.locator('.gu-paket').first().click();
  eq(await page.locator('.gu-paket').count(), pakete - 2 * klein, 'Pakete verschwinden auf beiden Seiten');
  await page.locator('.gu-paket').first().click();
  ok((await info(page)).includes('kippt die Waage'), 'nur auf einer Seite: Hinweis');
  while (await page.locator('.gu-kugeln').count() === 2) await page.locator('.gu-kugeln').first().click();
  ok(/^\d?x = \d+$|^\d+ = \d?x$/.test(await page.locator('.gu-zahl').textContent()), 'Gleichung läuft mit: ' + await page.locator('.gu-zahl').textContent());
  await ziffern(d.falsch.find(f => f[1] === 'TEILEN_VERGESSEN')[0]);
  eq(await errs(page), ['TEILEN_VERGESSEN'], 'alle Pakete zusammen statt eines');
  await ziffern(d.x);
  eq((await letzter(page)).ok, true, 'gelöst');

  section('Probe');
  d = await suche(Q + '&modus=probe&stufe=1', '.gu-anzeige', z => z.L !== z.R && z.p > 0 && z.p < 10);
  const [k0, b0] = d.eq.l.map(t => t.k);
  await tippe(page, String(k0 * 10 + d.p + b0));
  eq(await errs(page), ['EINSETZEN_ZIFFER'], '3x als 34 gelesen');
  await shotAll(page, 'probe');
  await tippe(page, String(d.L));
  eq(await page.locator('.gu-schritt').count(), 1, 'Rechnung wird festgehalten');
  await shotAll(page, 'probe_urteil');
  await knopfText('x = ' + d.p + ' ist eine Lösung').click();
  eq(await errs(page), ['EINSETZEN_ZIFFER', 'PROBE_GEDEUTET'], 'falsch gedeutet');
  await knopfText('x = ' + d.p + ' ist keine Lösung').click();
  eq((await letzter(page)).ok, true, 'gelöst');

  section('Fehler finden');
  d = await suche(Q + '&modus=fehler&stufe=4', '.gu-zeilenknopf', z => z.falsch > 1 && z.falsch < z.zeilen.length - 1);
  await shotAll(page, 'fehler');
  await page.locator('.gu-zeilenknopf[data-zeile="' + (d.falsch + 1) + '"]').click();
  eq(await errs(page), ['FOLGEFEHLER'], 'Folgezeile gewählt');
  await page.locator('.gu-zeilenknopf[data-zeile="' + d.falsch + '"]').click();
  eq(await page.locator('.is-fehler').count(), 1, 'falsche Zeile markiert');
  await shotAll(page, 'fehler_verbessern');
  await page.locator('.gu-option').nth(d.optionen.findIndex(o => !o.code)).click();
  eq((await letzter(page)).ok, true, 'verbessert');
  d = await suche(Q + '&modus=fehler&stufe=2', '.gu-zeilenknopf', z => z.falsch === 0);
  await page.locator('.gu-zeilenknopf').first().click();
  eq(await errs(page), ['ZEILE_STIMMT'], 'richtige Zeile beschuldigt');
  await knopfText('Alles richtig').click();
  eq((await letzter(page)).ok, true, 'Rechenweg ohne Fehler erkannt');

  section('Aufstellen');
  for (const [st, wer] of [[1, 'taxi'], [4, 'rechteck'], [3, 'tarif']]) {
    d = await suche(Q + '&modus=aufstellen&stufe=' + st, '.gu-option', z => z.schluessel === wer);
    if (st !== 1) await shotAll(page, 'aufstellen_' + wer);
    const f = d.optionen.findIndex(o => o.code);
    await page.locator('.gu-option').nth(f).click();
    eq(await errs(page), [d.optionen[f].code], wer + ': falscher Ansatz erkannt');
    await page.locator('.gu-option').nth(d.optionen.findIndex(o => !o.code)).click();
    await tippe(page, String(d.x));
    eq((await letzter(page)).ok, true, wer + ' gelöst');
    ok((await bubble(page)).includes(String(d.x)), 'Antwortsatz: ' + await bubble(page));
  }

  section('Aufruf wie in Classroom: mit Beispiel, Hilfe bis zur Lösung');
  for (const [modus, st, wahl] of [['waage', 1, '.gu-paket'], ['probe', 4, '.gu-anzeige'], ['entdecken', 5, '.gu-term'], ['ueben', 6, '.gu-term'], ['fehler', 5, '.gu-zeilenknopf'], ['aufstellen', 2, '.gu-option']]) {
    await page.goto(URL0 + '?modus=' + modus + '&profil=F&lock=1&embed=1&leise=1&beispiel=1&stufe=' + st + '&seed=2');
    eq(await page.locator('.stage.is-example').count(), 1, modus + ': gelöstes Beispiel zuerst');
    await shotAll(page, 'beispiel_' + modus);
    await page.locator('.bubble-actions .btn').click(); await page.waitForSelector(wahl);
    await page.evaluate(() => LA.shell.react(LA.shell.round.help())); await page.evaluate(() => LA.shell.react(LA.shell.round.help()));
    await shotAll(page, 'hilfe_' + modus);
    await page.getByRole('button', { name: 'Verstanden' }).click();
    eq(await page.evaluate(() => LA.shell.round.done), 1, modus + ': weiter nach der Lösung');
  }

  section('Eigene Gleichungen und Link');
  await page.goto(URL0 + '?embed=1&profil=S&leise=1&modus=eigene');
  await page.waitForSelector('.gu-text');
  await page.locator('.gu-text').fill('2(x-3)=10\n3x=10');
  eq([await page.locator('.gu-pruef .is-falsch').textContent(), await knopf(page, 'Selbst umformen').isDisabled()], ['3x=10 – Die Lösung ist keine ganze Zahl.', true], 'nicht lösbare Eingabe wird erklärt');
  await page.locator('.gu-text').fill('<img src=x onerror=alert(1)>=x');
  eq(await page.locator('.gu-pruef img').count(), 0, 'Eingabe wird nicht als HTML gedeutet');
  await page.locator('.gu-text').fill('x/2=5\n2x+6=2(x+3)');
  await shotAll(page, 'eigene');
  await knopf(page, 'Selbst umformen').click();
  await term(page, 'x/2').click(); await knopf(page, 'x allein stellen').click(); await tippe(page, '−2');
  ok((await info(page)).includes('Plus und minus'), 'Tipp auch ohne Runde');
  await term(page, 'x/2').click(); await knopf(page, 'x allein stellen').click(); await tippe(page, '·2'); await tippe(page, '10'); await weiter(page);
  ok((await page.locator('.gu-lob').textContent()).startsWith('Richtig: x = 10'), 'gelöst');
  await shotAll(page, 'eigene_geloest');
  await page.locator('.gu-weiter').click();
  eq(await gl(page), '2x + 6 = 2(x + 3)', 'nächste Gleichung');
  await page.locator('.gu-liste').click();
  await page.locator('.gu-link').click();
  eq([await page.locator('.gu-qr svg').count(), await page.locator('.gu-text').inputValue()], [1, 'x/2=5\n2x+6=2(x+3)'], 'QR-Code, Eingabe bleibt erhalten');
  await shotAll(page, 'eigene_link');
  const url = await page.locator('.gu-url').inputValue();
  ok(url.startsWith('https://asbl.github.io/mathe-apps-sek/s20_gleichungen_umformen.html?'), 'Link zur Fassung im Netz: ' + url.slice(0, 80));
  await page.goto(URL0 + url.slice(url.indexOf('?')) + '&leise=1');
  await page.getByText('Gast', { exact: true }).click(); await page.waitForSelector('.gu-term');
  eq([await gl(page), await page.evaluate(() => [LA.shell.round.modeId, LA.shell.round.size])], ['x/2 = 5', ['ueben', 3]], 'Link startet mit der ersten Gleichung');
  await hilfe(); await hilfe(); await page.locator('.entry .btn-go').click();
  eq(await gl(page), '2x + 6 = 2(x + 3)', 'dann die zweite');

  section('Erklärungen');
  await page.goto(URL0 + '?embed=1&profil=S&leise=1');
  await page.locator('.erk-home').click();
  eq(await page.locator('.erk-open').count(), 6, 'sechs Erklärungen');
  await page.locator('.erk-open[data-erk="klammer"]').click(); await page.locator('.erk-next').click();
  eq(await texte(page.locator('.erk .gu-zeile')), ['3(x + 2)', '3 · x + 3 · 2', '3x + 6'], 'Klammer Schritt 2');
  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();

  section('Handy: mit dem Finger ziehen');
  ctx = await newContext(browser, { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  page = await newPage(ctx);
  const bild = async n => { if (process.argv.includes('--shots')) await page.screenshot({ path: path.join(__dirname, 'screenshots', 's20_gleichungen_umformen', 'handy_' + n + '.png') }); };
  const imBild = wahl => page.evaluate(w => [...document.querySelectorAll(w)].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }) && document.documentElement.scrollWidth <= innerWidth, wahl);
  await start(page, Q + '&modus=ueben&stufe=3&seed=1');
  await stelle(page, '-9x-20=-8x-19');
  const cdp = await ctx.newCDPSession(page), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const [ax, ay] = await mitte(term(page, '− 20')), [bx, by] = await mitte(seite(page, 'r'));
  await t('touchStart', ax, ay); for (let i = 1; i <= 8; i++) { await t('touchMove', ax + (bx - ax) * i / 8, ay + (by - ay) * i / 8); await page.waitForTimeout(16); }
  eq(await page.locator('.gu-seite.is-ziel').count(), 1, 'Zielseite ist beim Ziehen markiert');
  await page.waitForTimeout(200); await t('touchEnd');      // Tempo wie in echt: nach einer Geste ohne Dauer verschluckt Chromium das nächste Antippen
  eq(await texte(page.locator('.gu-option')), ['+ 20', '− 20'], 'Frage nach dem Ziehen mit dem Finger');
  ok(await imBild('.gu-option,.gu-ab,.gu-term'), 'alles im Bild');
  await option(page, '+ 20').tap(); await weiter(page);
  await term(page, '−8x').tap(); await knopf(page, 'Auf die andere Seite').tap(); await option(page, '+ 8x').tap(); await weiter(page);
  await term(page, '−9x').tap(); await knopf(page, 'zusammenfassen').tap();
  await bild('tastatur');
  ok(await imBild('.gu-taste,.gu-ok,.gu-term'), 'Tastatur und lange Gleichung passen aufs Handy');
  await stelle(page, '-6(x-9)+8=20');
  await bild('klammer');
  ok(await imBild('.gu-term'), 'Klammer passt aufs Handy');
  for (const [q, wahl, n] of [['waage&stufe=3', '.gu-paket,.gu-kugeln,.np-ok', 'waage'], ['fehler&stufe=4', '.gu-zeilenknopf,.gu-option', 'fehler'], ['aufstellen&stufe=3', '.gu-option', 'aufstellen'], ['probe&stufe=4', '.gu-taste,.gu-ok', 'probe']]) {
    await page.goto(URL0 + Q + '&seed=3&modus=' + q); await page.waitForSelector(wahl.split(',')[0]); await bild(n);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ': nicht breiter als das Handy');
    await page.locator(wahl).last().scrollIntoViewIfNeeded(); ok(await page.locator(wahl).last().isVisible(), n + ': bedienbar');
  }
  eq(page.errors, [], 'keine Fehler in der Konsole');
  await ctx.close();
}

main('s20_gleichungen_umformen', run);
