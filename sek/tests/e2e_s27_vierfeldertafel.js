/* E2E-Test für S27 Vierfeldertafel: node tests/e2e_s27_vierfeldertafel.js [--shots] [--webkit]
   Alle fünf Modi mit richtigen und typisch falschen Antworten, Bildschirm- und echte Tastatur, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's27_vierfeldertafel.html');
groups.push(['.round .coach', '.prompt-row'], ['.s27-tafel', '.s27-text', '.s27-legende'], ['.slots', '.mathtasten', '.prompt-row']);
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
const okTaste = page => page.locator('.mt-ok').click();
const fuelle = async (page, werte) => { for (let i = 0; i < 8; i++) { await page.locator('.s27-luecke').nth(i).click(); await taste(page, werte[i]); } await okTaste(page); };
const komma = x => String(Math.round(x * 1e6) / 1e6).replace('.', ',');

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 5, 'fünf Modi');
  if (full) await shotAll(page, 'start');

  section('1 Tafel ergänzen');
  let t = await start(page, 'ausfuellen', 2);
  await okTaste(page);
  eq(await errs(page), [], 'leere Tafel wird nicht abgeschickt');
  const falsch = t.solution.slice(); falsch[0] = komma(t.data.c / 10);
  await fuelle(page, falsch);
  eq(await errs(page), ['BEDINGT_ALS_SCHNITT'], 'bedingter Anteil im inneren Feld erkannt');
  if (full) await shotAll(page, 'tafel');
  await okTaste(page);
  eq(await page.locator('.s27-luecke.is-falsch').count(), 1, 'zweiter Fehler: falsche Lücke markiert');
  await page.locator('.s27-luecke').nth(0).click(); await taste(page, t.solution[0]); await okTaste(page);
  ok(await richtig(page), 'Tafel richtig');
  if (full) await shotAll(page, 'tafel_fertig');

  section('Anzahlen, echte Tastatur');
  t = await start(page, 'ausfuellen', 3);
  for (let i = 0; i < 8; i++) { await page.locator('.s27-luecke').nth(i).click(); await page.keyboard.type(t.solution[i]); }
  if (full) await shotAll(page, 'anzahlen');
  await page.keyboard.press('Enter');
  ok(await richtig(page), 'Anzahlen über die Tastatur');

  section('2 rechnen');
  for (const stufe of [1, 3]) {
    t = await start(page, 'rechnen', stufe);
    await taste(page, '0,01'); await okTaste(page);
    eq((await errs(page)).length, 1, 'falsches Ergebnis gezählt');
    await taste(page, t.solution); await okTaste(page);
    ok(await richtig(page), 'Ergebnis richtig, Stufe ' + stufe);
    if (full) await shotAll(page, 'rechnen' + stufe);
  }

  section('3 unabhaengig');
  t = await start(page, 'unabhaengig', 1, 4);
  const wahl = v => page.locator('.choice').nth(t.choices.findIndex(c => c.value === v)).click();
  if (full) await shotAll(page, 'unabhaengig');
  await wahl(t.choices.find(c => c.value !== t.solution).value);
  eq((await errs(page)).length, 1, 'falsche Begründung gezählt');
  await wahl(t.solution);
  ok(await richtig(page), 'Begründung richtig');
  t = await start(page, 'unabhaengig', 3);
  await taste(page, '0'); await okTaste(page);
  eq(await errs(page), ['DISJUNKT'], 'unvereinbar verwechselt');
  await taste(page, t.solution); await okTaste(page);
  ok(await richtig(page), 'Schnitt bei Unabhängigkeit');

  section('4 term');
  t = await start(page, 'term', 2, 3);
  if (full) await shotAll(page, 'term');
  await wahl(t.choices.find(c => c.value !== t.solution).value);
  eq((await errs(page)).length, 1, 'falsches Ereignis gezählt');
  await wahl(t.solution);
  ok(await richtig(page), 'Ereignis richtig');

  section('5 ganze Aufgabe');
  t = await start(page, 'aufgabe', 1);
  if (full) await shotAll(page, 'aufgabe_tafel');
  await fuelle(page, t.solution[0]);
  eq(await page.locator('.s27-schritt').textContent(), 'Schritt 2 von 3', 'zweiter Schritt');
  eq(await page.locator('.s27-luecke').allTextContents(), t.data.z1 && t.solution[0], 'die Tafel bleibt stehen');
  await taste(page, t.solution[0][0]); await okTaste(page);
  eq(await errs(page), ['BEZUG_ALLE'], 'Fehler im zweiten Schritt gezählt');
  await taste(page, t.solution[1]); await okTaste(page);
  if (full) await shotAll(page, 'aufgabe_ende');
  await taste(page, t.solution[2]); await okTaste(page);
  ok(await richtig(page), 'Aufgabe gelöst');
  await okTaste(page);
  eq(await page.locator('.s27-schritt').textContent(), 'Schritt 1 von 3', 'Weiter → nächste Aufgabe');
  t = await task(page);
  for (let k = 0; k < 3; k++) { if (!k) await fuelle(page, Array(8).fill('9')); else await okTaste(page); }
  ok(/Bedingte/.test(await bubble(page)), 'nach drei Fehlversuchen steht die ganze Lösung da');
  eq(await page.locator('.s27-luecke').allTextContents(), t.solution[0], 'die Tafel ist ausgefüllt');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=rechnen&stufe=1&erklaerung=tafel');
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
main('s27_vierfeldertafel', run);
