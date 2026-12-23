/* E2E-Test für S23 Probeprüfung Teil A: node tests/e2e_s23_pruefung_teil_a.js [--shots] [--webkit]
   Bearbeiten ohne Rückmeldung, Wahl und Tausch, Fortsetzen nach dem Neuladen, Abgeben mit offenen Stellen, Auswertung, Meldung. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's23_pruefung_teil_a.html');
groups.push(['.pa-kopf', '.prompt-row', '.entry'], ['.pa-leiste', '.pa-uhr', '.pa-abgeben'], ['.slots', '.mathtasten', '.prompt-row'], ['.mf-box', '.mathtasten', '.prompt-row']);
const stand = page => page.evaluate(() => JSON.parse(JSON.stringify(LA.shell.session.pdata.pruefung || null)));
const jetzt = page => page.evaluate(() => ({ typ: LA.shell.round.task.answerType, solution: JSON.parse(JSON.stringify(LA.shell.round.task.solution)) }));
/** Antwort wie von der Eingabe geliefert abgeben (die Eingaben selbst prüfen die Tests von S17, S19, S21, S22, S24 und S25) */
const gib = (page, a) => page.evaluate(x => LA.shell.round.submit(x), a);
const nr = (page, n) => page.locator('.pa-nr').nth(n - 1).click();
const wahlKnopf = page => page.locator('.pa-waehlen .btn-go');
const taste = async (page, text) => { for (const z of String(text)) await page.locator('.mt-key[data-taste="' + ({ '−': 'minus', '-': 'minus', ',': 'komma', '/': 'bruch' }[z] || z) + '"]').click(); };

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  const auf = async kurs => { await page.goto(URL0 + `?embed=1&profil=S&modus=pruefung&stufe=${kurs}&seed=5`); await page.waitForSelector('.pa-start'); };
  const melde = () => page.evaluate(() => { window.meldung = { task: [], round: [] }; LA.ext.register({ name: 'test', task: e => window.meldung.task.push(e), round: s => window.meldung.round.push(s) }); });

  section('Grundkurs: Startseite und Bogen');
  await auf(1);
  if (full) await shotAll(page, 'regeln');
  await page.locator('.pa-start').click();
  eq(await page.locator('.pa-nr').count(), 9, 'neun Aufgaben');
  eq(await page.locator('.pa-block').count(), 3, 'Pflicht und zwei Wahlblöcke');
  ok(/noch 100 min/.test(await page.locator('.pa-uhr').textContent()), 'Uhr startet bei 100 Minuten');
  for (let n = 1; n <= 9; n++) for (const i of [0, 1]) {
    await nr(page, n); await page.locator('.pa-teil').nth(i).click();
    if (n > 3) eq(await page.locator('.mathtasten, .choice').count(), 0, 'Wahlaufgabe ' + n + ' erst nach der Wahl zu beantworten');
    eq(await page.locator('.s21-wert, .s22-raum, .s19-steigung').count(), 0, 'kein Material, das Lösungen verrät');
    if (await page.evaluate(() => LA.shell.round.task.mode !== 'deuten' && !!document.querySelector('.s25-mat'))) eq(await page.locator('.s25-notiz').evaluateAll(l => l.map(x => x.textContent).join('')), '', 'keine Zwischenergebnisse der anderen Teilaufgabe');
    if (full && i) await shotAll(page, 'aufgabe_' + n);
  }

  section('Pflichtaufgaben beantworten, nichts wird bewertet');
  await nr(page, 1);
  for (let k = 0; k < 6; k++) { if (full && !k) await shotAll(page, 'pflicht'); await gib(page, (await jetzt(page)).solution); eq(await page.locator('.fb-ok, .fb-again').count(), 0, 'keine Rückmeldung'); }
  eq(await page.locator('.pa-nr.is-da').count(), 3, 'drei Pflichtaufgaben beantwortet');
  await page.locator('.pa-nr').first().click();
  ok((await page.locator('.pa-stand').textContent()).startsWith('Deine Antwort'), 'gespeicherte Antwort steht dabei');

  section('Wählen und tauschen');
  await nr(page, 4); await wahlKnopf(page).click(); await gib(page, (await jetzt(page)).solution);
  await nr(page, 6);
  ok(/ersetzt Aufgabe 4/.test(await page.locator('.pa-waehlen').textContent()), 'Tausch wird angekündigt');
  await wahlKnopf(page).click();
  eq((await stand(page)).wahl, [6], 'Aufgabe 6 statt 4');
  eq(Object.keys((await stand(page)).ans).length, 7, 'Antwort zu Aufgabe 4 bleibt gespeichert');

  section('Neuladen und fortsetzen');
  const vorher = await stand(page);
  await auf(1);
  ok(/angefangen/.test(await page.locator('.pa-alt').textContent()), 'angefangene Prüfung wird angeboten');
  if (full) await shotAll(page, 'fortsetzen');
  await page.locator('.pa-weiter').click();
  const nachher = await stand(page);
  eq([nachher.ans, nachher.wahl, nachher.id], [vorher.ans, vorher.wahl, vorher.id], 'Antworten und Wahl sind da');
  eq(await page.locator('.pa-nr.is-da').count(), 3, 'Bogen ist derselbe');

  section('echte Eingabe');
  await nr(page, 6); await page.locator('.pa-teil').nth(0).click();
  const t = await jetzt(page);
  if (Array.isArray(t.solution)) for (let i = 0; i < t.solution.length; i++) { await page.locator('.s21-luecke, .s24-luecke, .s25-luecke').nth(i).click(); await taste(page, t.solution[i]); } else await taste(page, t.solution);
  await page.locator('.mt-ok').click();
  ok((await stand(page)).ans['6.0'] !== undefined, 'Eingabe über die Tasten gespeichert');

  section('Abgeben mit offenen Stellen');
  await melde();
  await gib(page, typeof (await jetzt(page)).solution === 'string' ? '0,001' : ['0', '0', '0']);      // 6b falsch
  await page.locator('.pa-abgeben').click();
  ok(/offen/.test(await page.locator('.pa-stand').textContent()), 'offene Wahlaufgabe wird gemeldet');
  await page.locator('.pa-abgeben').click();
  const be = await page.locator('.result-count').textContent();
  ok(/^1[78] von 25 BE$/.test(be), 'BE: drei Pflichtaufgaben und ein Teil von Aufgabe 6 (' + be + ')');
  eq(await page.locator('.pa-erg').count(), 8, 'vier Aufgaben mit je zwei Teilen');
  eq(await page.locator('.pa-erg.is-falsch').count(), 1, 'ein Teil falsch');
  const m = await page.evaluate(() => window.meldung);
  eq([m.task.length, m.round.length, m.round[0].total, m.round[0].correct], [8, 1, 8, 7], 'Meldung wie eine normale Runde');
  ok(m.task.every(e => ['analysis', 'geometrie', 'stochastik'].includes(e.c)), 'Kompetenz je Sachgebiet');
  eq(await stand(page), null, 'abgegebene Prüfung ist nicht mehr offen');
  if (full) await shotAll(page, 'auswertung');
  for (let i = 0; i < 8; i++) {
    await page.locator('.pa-erg button').nth(i).click();
    ok((await page.locator('.pa-seite').textContent()).length > 40, 'Lösung ' + (i + 1));
    if (full && (i === 1 || i === 3 || i === 5 || i === 7)) await shotAll(page, 'loesung_' + i);
    await page.locator('.pa-seite .btn').last().click();
  }

  section('Leistungskurs: zwei aus sechs, Zeit abgelaufen');
  await auf(2);
  await page.locator('.pa-start').click();
  eq(await page.locator('.pa-nr').count(), 10, 'zehn Aufgaben');
  for (const n of [5, 8, 6]) { await nr(page, n); await wahlKnopf(page).click(); }
  eq((await stand(page)).wahl, [8, 6], 'die dritte Wahl ersetzt die erste');
  await page.locator('.pa-abwahl').click();
  eq((await stand(page)).wahl, [8], 'abwählen');
  await nr(page, 5); await wahlKnopf(page).click();
  if (full) for (const n of [6, 8, 10]) { await nr(page, n); await page.locator('.pa-teil').nth(1).click(); await shotAll(page, 'lk_' + n); }
  await page.evaluate(() => { LA.shell.session.pdata.pruefung.ms = 112 * 60000; });
  await nr(page, 1);
  ok(/2 min über der Zeit/.test(await page.locator('.pa-uhr').textContent()), 'Überschreitung wird angezeigt');
  await page.locator('.pa-uhr').click();
  eq(await page.locator('.pa-uhr').textContent(), 'Uhr zeigen', 'Uhr lässt sich ausblenden');
  await page.locator('.pa-teil').nth(0).click();
  for (let k = 0; k < 12; k++) await gib(page, (await jetzt(page)).solution);
  ok(/Alles beantwortet/.test(await page.locator('.pa-stand').textContent()), 'alles beantwortet');
  await page.locator('.pa-abgeben').click();
  eq(await page.locator('.result-count').textContent(), '30 von 30 BE', 'volle Punktzahl');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}
main('s23_pruefung_teil_a', run);
