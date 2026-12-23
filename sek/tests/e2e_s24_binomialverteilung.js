/* E2E-Test für S24 Binomialverteilung: node tests/e2e_s24_binomialverteilung.js [--shots] [--webkit]
   Alle fünf Modi mit richtigen und typisch falschen Antworten, Diagramm, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's24_binomialverteilung.html');
groups.push(['.round .coach', '.prompt-row'], ['.s24-luecke'], ['.slots', '.mathtasten', '.prompt-row'], ['.s24-text', '.s24-bild', '.s24-notiz']);
const task = page => page.evaluate(() => { const t = LA.shell.task; return JSON.parse(JSON.stringify({ solution: t.solution, data: t.data, choices: t.choices })); });
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const richtig = async page => /^Richtig/.test(await bubble(page));
const start = async (page, modus, stufe, seed) => {
  await page.goto(URL0 + `?embed=1&profil=S&modus=${modus}&stufe=${stufe}&seed=${seed || 1}`);
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click();
  return task(page);
};
const taste = async (page, text) => { for (const z of String(text)) await page.locator('.mt-key[data-taste="' + ({ '−': 'minus', ',': 'komma', '/': 'bruch' }[z] || z) + '"]').click(); };
const fuelle = async (page, werte) => { for (let i = 0; i < werte.length; i++) { await page.locator('.s24-luecke').nth(i).click(); await taste(page, werte[i]); } await page.locator('.mt-ok').click(); };

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 5, 'fünf Modi');
  if (full) await shotAll(page, 'start');

  section('1 Term aufstellen');
  let t = await start(page, 'term', 1), s = t.solution;
  await fuelle(page, [s[0], s[1], s[2], s[5], s[4], s[3]]);
  eq(await errs(page), ['PQ_VERTAUSCHT'], 'vertauschte Exponenten erkannt');
  if (full) await shotAll(page, 'term');
  await fuelle(page, [s[0], s[1], s[4], s[5], s[2], s[3]]);
  ok(await richtig(page), 'Faktoren in anderer Reihenfolge gelten');
  t = await start(page, 'term', 2, 2);
  for (let i = 0; i < 2; i++) { await page.locator('.s24-luecke').nth(i).click(); await page.keyboard.type(t.solution[i]); }
  if (full) await shotAll(page, 'term_potenz');
  await page.keyboard.press('Enter');
  ok(await richtig(page), 'Eingabe über die echte Tastatur');

  section('2 Kenngrößen');
  t = await start(page, 'kenn', 1);
  await fuelle(page, [t.solution[0], String(t.data.sigma ** 2)]);
  eq(await errs(page), ['VARIANZ'], 'Varianz statt σ erkannt');
  await fuelle(page, t.solution);
  ok(await richtig(page), 'μ und σ richtig');
  t = await start(page, 'kenn', 2);
  await fuelle(page, t.solution);
  ok(await richtig(page), 'Umkehraufgabe richtig');
  if (full) await shotAll(page, 'kenn');

  section('3 Verteilungen lesen');
  t = await start(page, 'ablesen', 1, 3);
  if (full) await shotAll(page, 'ablesen');
  await fuelle(page, ['0,99']);
  eq(await errs(page), ['UNGENAU'], 'falsch abgelesen');
  await fuelle(page, ['0,98']);
  ok(await page.locator('.s24-saeule.is-an').count() === t.data.b - t.data.a + 1, 'Hilfe markiert die Säulen');
  await fuelle(page, t.solution);
  ok(await richtig(page), 'Näherungswert richtig');
  t = await start(page, 'ablesen', 2);
  if (full) await shotAll(page, 'ablesen_werte');
  await fuelle(page, t.solution);
  ok(await richtig(page), 'mit gegebenen Werten gerechnet');

  section('4 Term deuten');
  t = await start(page, 'deuten', 1, 2);
  if (full) await shotAll(page, 'deuten');
  const wahl = v => page.locator('.choice').nth(t.choices.findIndex(c => c.value === v)).click();
  await wahl(t.choices.find(c => c.value !== t.solution).value);
  eq((await errs(page)).length, 1, 'falsches Ereignis gezählt');
  await wahl(t.solution);
  ok(await richtig(page), 'Ereignis richtig');

  section('5 ganze Aufgabe');
  t = await start(page, 'aufgabe', 1);
  await fuelle(page, ['99', '0,5']);
  eq(await errs(page), ['MU_ABLESEN'], 'μ falsch abgelesen');
  if (full) await shotAll(page, 'aufgabe_1');
  await fuelle(page, t.solution[0]);
  eq(await page.locator('.s24-schritt').textContent(), 'Schritt 2 von 3', 'zweiter Schritt');
  if (full) await shotAll(page, 'aufgabe_2');
  await fuelle(page, t.solution[1]);
  await fuelle(page, t.solution[2]);
  ok(await richtig(page), 'Aufgabe gelöst');
  if (full) await shotAll(page, 'aufgabe_fertig');
  await page.locator('.mt-ok').click();
  eq(await page.locator('.s24-schritt').textContent(), 'Schritt 1 von 3', 'Weiter → nächste Aufgabe');
  await fuelle(page, ['99', '0,5']); await page.locator('.mt-ok').click(); await page.locator('.mt-ok').click();
  ok(/Term/.test(await bubble(page)), 'nach drei Fehlversuchen steht die ganze Lösung da');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=ablesen&stufe=1&seed=3&erklaerung=binomial');
  await page.waitForSelector('.erk-overlay');
  for (let k = 0; k < 4; k++) { if (full && k === 2) await shotAll(page, 'erklaerung_term'); await page.locator('.erk-next').click(); }
  eq(await page.locator('.erk-count').textContent(), 'Schritt 5 von 5', 'fünf Schritte');
  if (full) await shotAll(page, 'erklaerung');
  await page.locator('.erk-close').click();
  t = await task(page);
  await fuelle(page, t.solution);
  ok(await richtig(page), 'nach der Erklärung geht die Aufgabe weiter');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}
main('s24_binomialverteilung', run);
