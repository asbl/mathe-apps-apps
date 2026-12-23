/* E2E-Test für S28 Graphen: node tests/e2e_s28_graphen.js [--shots] [--webkit]
   Alle fünf Modi mit richtigen und falschen Antworten, Bildschirm- und echte Tastatur, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's28_graphen.html');
groups.push(['.round .coach', '.prompt-row'], ['.s28-mat > .s28-graph', '.s28-wahl'], ['.slots', '.mathtasten', '.prompt-row']);
const task = page => page.evaluate(() => { const t = LA.shell.task; return JSON.parse(JSON.stringify({ solution: t.solution, data: t.data, choices: t.choices })); });
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const richtig = async page => /^Richtig/.test(await bubble(page));
const start = async (page, modus, stufe, seed) => {
  await page.goto(URL0 + `?embed=1&profil=S&modus=${modus}&stufe=${stufe}&seed=${seed || 1}`);
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click();
  return task(page);
};
const taste = async (page, text) => { for (const z of String(text)) await page.locator('.mt-key[data-taste="' + ({ '−': 'minus' }[z] || z) + '"]').click(); };
const okTaste = page => page.locator('.mt-ok').click();
const wahl = (page, t, v) => page.locator('.choice').nth(t.choices.findIndex(c => c.value === v)).click();
const graphen = page => page.locator('.s28-mat .pl-svg').count();

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 5, 'fünf Modi');
  if (full) await shotAll(page, 'start');

  for (const [modus, stufe] of [['ableitung', 2], ['stamm', 1], ['stamm', 3]]) {
    section(modus + ' Stufe ' + stufe);
    const t = await start(page, modus, stufe, 3);
    eq(await graphen(page), 4, 'ein gegebener und drei wählbare Graphen');
    if (full) await shotAll(page, modus + stufe);
    await wahl(page, t, t.choices.find(c => c.value !== t.solution).value);
    eq((await errs(page)).length, 1, 'falscher Graph gezählt');
    await wahl(page, t, t.solution);
    ok(await richtig(page), 'Graph richtig');
    eq(await page.locator('.s28-graph.is-mark figcaption').textContent(), t.solution, 'richtiger Graph ist markiert');
  }

  section('ablesen, Bildschirm- und echte Tastatur');
  for (const stufe of [1, 2, 3]) {
    const t = await start(page, 'ablesen', stufe, stufe);
    await taste(page, '9'); await okTaste(page);
    eq((await errs(page)).length, 1, 'falsche Stelle gezählt');
    await taste(page, t.solution); await okTaste(page);
    ok(await richtig(page), 'Stelle richtig, Stufe ' + stufe);
    ok(await page.locator('.s28-mat .pl-help').count() === 1, 'Stelle im Graphen markiert');
    if (full) await shotAll(page, 'ablesen' + stufe);
  }
  let t = await start(page, 'ablesen', 1, 5);
  await page.locator('.s28-einzel').click();
  await page.keyboard.type(t.solution.replace('−', '-')); await page.keyboard.press('Enter');
  ok(await richtig(page), 'Stelle über die Tastatur');

  section('aussagen');
  for (const [stufe, seed] of [[1, 2], [2, 7]]) {
    t = await start(page, 'aussagen', stufe, seed);
    if (full) await shotAll(page, 'aussagen' + stufe);
    await wahl(page, t, t.choices.find(c => c.value !== t.solution).value);
    eq((await errs(page)).length, 1, 'falsche Begründung gezählt');
    await wahl(page, t, t.solution);
    ok(await richtig(page), 'Urteil und Begründung richtig');
  }

  section('ganze Aufgabe');
  for (const stufe of [2, 3]) {
    t = await start(page, 'aufgabe', stufe, 4);
    eq(await page.locator('.s28-wahl .pl-svg').filter({ visible: true }).count(), 0, 'die Graphen zur Wahl sind anfangs verdeckt');
    if (full) await shotAll(page, 'aufgabe' + stufe);
    await taste(page, t.solution[0]); await okTaste(page);
    eq(await page.locator('.s28-schritt').textContent(), 'Schritt 2 von 3', 'zweiter Schritt');
    await taste(page, '9'); await okTaste(page);
    eq((await errs(page)).length, 1, 'Fehler im zweiten Schritt gezählt');
    await taste(page, t.solution[1]); await okTaste(page);
    eq(await page.locator('.s28-feld .choice').count(), 3, 'dritter Schritt: drei Graphen zur Wahl');
    if (full) await shotAll(page, 'aufgabe_wahl' + stufe);
    await page.locator('.s28-feld .choice').filter({ hasText: 'Graph ' + t.solution[2] }).click();
    ok(await richtig(page), 'Aufgabe gelöst');
  }
  await page.locator('.btn-go:visible').click();
  eq(await page.locator('.s28-schritt').textContent(), 'Schritt 1 von 3', 'Weiter → nächste Aufgabe');
  t = await task(page);
  for (let k = 0; k < 3; k++) { if (!k) await taste(page, '9'); await okTaste(page); }
  ok(/Richtig ist Graph/.test(await bubble(page)), 'nach drei Fehlversuchen steht die ganze Lösung da');
  eq(await page.locator('.s28-feld .choice.is-sel').textContent(), 'Graph ' + t.solution[2], 'richtiger Graph hervorgehoben');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=ablesen&stufe=1&erklaerung=graphen');
  await page.waitForSelector('.erk-overlay');
  for (let k = 0; k < 3; k++) await page.locator('.erk-next').click();
  eq(await page.locator('.erk-count').textContent(), 'Schritt 4 von 4', 'vier Schritte');
  if (full) await shotAll(page, 'erklaerung');
  await page.locator('.erk-close').click();
  t = await task(page);
  await taste(page, t.solution); await okTaste(page);
  ok(await richtig(page), 'nach der Erklärung geht die Aufgabe weiter');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}
main('s28_graphen', run);
