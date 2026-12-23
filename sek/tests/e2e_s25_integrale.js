/* E2E-Test für S25 Integrale: node tests/e2e_s25_integrale.js [--shots] [--webkit]
   Alle fünf Modi mit richtigen und typisch falschen Antworten, Flächen im Graphen, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's25_integrale.html');
groups.push(['.round .coach', '.prompt-row'], ['.mf-box', '.mathtasten', '.prompt-row'], ['.slots', '.mathtasten', '.prompt-row'], ['.s25-mat > .s25-formel', '.s25-bild', '.s25-notiz']);
const task = page => page.evaluate(() => { const t = LA.shell.task; return JSON.parse(JSON.stringify({ solution: t.solution, data: t.data, choices: t.choices })); });
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const richtig = async page => /^Richtig/.test(await bubble(page));
const start = async (page, modus, stufe, seed) => {
  await page.goto(URL0 + `?embed=1&profil=S&modus=${modus}&stufe=${stufe}&seed=${seed || 1}`);
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click();
  return task(page);
};
const okTaste = page => page.locator('.mt-ok').click();
const zahl = async (page, text) => { for (const z of String(text)) await page.locator('.mt-key[data-taste="' + ({ '−': 'minus', ',': 'komma', '/': 'bruch' }[z] || z) + '"]').click(); await okTaste(page); };
/** freien Term eintragen (Bedienung des Formelfelds prüft e2e_s17) */
const term = async (page, latex) => { await page.evaluate(s => { document.querySelector('.entry math-field').value = s; }, latex); await okTaste(page); };
const flaechen = page => page.locator('.s25-flaeche').count();

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 5, 'fünf Modi');
  if (full) await shotAll(page, 'start');

  section('1 Stammfunktion');
  let t = await start(page, 'stamm', 1);
  await term(page, await page.evaluate(() => LA.app._test.tex(LA.shell.task.data.f)));
  eq(await errs(page), ['FUNKTION'], 'f statt F erkannt');
  await term(page, t.solution + '+7');
  ok(await richtig(page), 'jede Konstante gilt');
  if (full) await shotAll(page, 'stamm');
  t = await start(page, 'stamm', 2);
  eq(await page.locator('.mt-key[data-taste="ehoch"]').count(), 1, 'e-Taste bei e-Funktionen');
  await term(page, t.solution);
  ok(await richtig(page), 'e-Funktion richtig');
  t = await start(page, 'stamm', 3);
  await term(page, t.solution + '+1');
  eq(await errs(page), ['C_FEHLT'], 'falsche Konstante erkannt');
  await term(page, t.solution);
  ok(await richtig(page), 'Stammfunktion durch P');

  section('2 Integral');
  t = await start(page, 'integral', 1);
  await zahl(page, t.solution[0] === '−' ? t.solution.slice(1) : '−' + t.solution);
  eq(await errs(page), ['GRENZEN'], 'vertauschte Grenzen erkannt');
  if (full) await shotAll(page, 'integral');
  await zahl(page, t.solution);
  ok(await richtig(page), 'Integral richtig');
  t = await start(page, 'integral', 2);
  await page.keyboard.type(t.solution.replace('−', '-')); await page.keyboard.press('Enter');
  ok(await richtig(page), 'Bruch über die echte Tastatur');

  section('3 Flächeninhalt');
  t = await start(page, 'flaeche', 2);
  eq(await flaechen(page), 0, 'Flächen sind zu Beginn nicht markiert');
  await zahl(page, t.data.v.i);
  eq(await errs(page), ['BILANZ'], 'Integral statt Fläche erkannt');
  await zahl(page, '99');
  eq(await flaechen(page), 2, 'Hilfe färbt beide Flächenstücke');
  if (full) await shotAll(page, 'flaeche_zwei');
  await zahl(page, t.solution);
  ok(await richtig(page), 'Fläche mit Vorzeichenwechsel');
  t = await start(page, 'flaeche', 3);
  if (full) await shotAll(page, 'flaeche_zwischen');
  await zahl(page, t.solution);
  ok(await richtig(page), 'Fläche zwischen zwei Graphen');
  t = await start(page, 'flaeche', 1);
  await zahl(page, t.solution);
  ok(await richtig(page), 'Fläche mit der x-Achse');

  section('4 Integral deuten');
  t = await start(page, 'deuten', 1, 2);
  eq(await page.locator('.s25-ftext').count(), 2, 'Flächeninhalte stehen im Bild');
  if (full) await shotAll(page, 'bilanz');
  await zahl(page, t.solution);
  ok(await richtig(page), 'Bilanz richtig');
  t = await start(page, 'deuten', 2);
  if (full) await shotAll(page, 'rate');
  const wahl = v => page.locator('.choice').nth(t.choices.findIndex(c => c.value === v)).click();
  await wahl(Object.keys(t.data.codes)[0]);
  eq(await errs(page), ['BESTAND'], 'Bestand statt Änderung erkannt');
  await wahl(t.solution);
  ok(await richtig(page), 'Deutung richtig');

  section('5 ganze Aufgabe');
  t = await start(page, 'aufgabe', 1);
  await term(page, t.solution[0]);
  eq(await page.locator('.s25-schritt').textContent(), 'Schritt 2 von 3', 'zweiter Schritt');
  if (full) await shotAll(page, 'aufgabe_2');
  await zahl(page, '99');
  eq(await errs(page), ['WRONG'], 'Fehler im zweiten Schritt gezählt');
  await zahl(page, t.solution[1]);
  await zahl(page, t.solution[2]);
  ok(await richtig(page), 'Aufgabe gelöst');
  if (full) await shotAll(page, 'aufgabe_fertig');
  await okTaste(page);
  eq(await page.locator('.s25-schritt').textContent(), 'Schritt 1 von 3', 'Weiter → nächste Aufgabe');
  for (let k = 0; k < 3; k++) await term(page, 'x');
  ok(/Integrale/.test(await bubble(page)), 'nach drei Fehlversuchen steht die ganze Lösung da');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=flaeche&stufe=1&erklaerung=integral');
  await page.waitForSelector('.erk-overlay');
  for (let k = 0; k < 4; k++) { if (full && k === 3) await shotAll(page, 'erklaerung'); await page.locator('.erk-next').click(); }
  eq(await page.locator('.erk-count').textContent(), 'Schritt 5 von 5', 'fünf Schritte');
  await page.locator('.erk-close').click();
  t = await task(page);
  await zahl(page, t.solution);
  ok(await richtig(page), 'nach der Erklärung geht die Aufgabe weiter');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}
main('s25_integrale', run);
