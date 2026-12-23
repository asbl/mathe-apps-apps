/* E2E-Test für S29 Lage: node tests/e2e_s29_lage.js [--shots] [--webkit]
   Alle sechs Modi mit richtigen und typisch falschen Antworten, 3D-Ansicht, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's29_lage.html');
groups.push(['.round .coach', '.prompt-row'], ['.s29-kopf', '.raum-box', '.s29-notiz'], ['.slots', '.mathtasten', '.prompt-row'], ['.s29-wahl', '.prompt-row'], ['.s29-luecke', '.s29-urteil']);
const task = page => page.evaluate(() => JSON.parse(JSON.stringify({ solution: LA.shell.task.solution, data: LA.shell.task.data })));
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const richtig = async page => /^Richtig/.test(await bubble(page));
const start = async (page, modus, stufe, seed) => {
  await page.goto(URL0 + `?embed=1&profil=S&modus=${modus}&stufe=${stufe}&seed=${seed || 1}`);
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click();
  return task(page);
};
const taste = async (page, text) => { for (const z of String(text)) await page.locator('.mt-key[data-taste="' + ({ '−': 'minus', '-': 'minus', ',': 'komma', '/': 'bruch' }[z] || z) + '"]').click(); };
const okTaste = page => page.locator('.mt-ok').click();
const gib = async (page, werte) => { for (let i = 0; i < werte.length; i++) { await page.locator('.s29-luecke').nth(i).click(); await taste(page, werte[i]); } await okTaste(page); };
const GERADEN = ['identisch', 'parallel', 'schnitt', 'windschief'], EBENEN = ['gleich', 'eparallel', 'senkrecht', 'schraeg'];
const waehle = (page, liste, w) => page.locator('.s29-urteil').nth(liste.indexOf(w)).click();
const andere = (liste, w) => liste[(liste.indexOf(w) + 1) % liste.length];
const anzahl = (page, sel) => page.locator('.stage ' + sel).count();

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 6, 'sechs Modi');
  if (full) await shotAll(page, 'start');

  section('1 parallel oder senkrecht');
  let t = await start(page, 'richtung', 1);
  await okTaste(page);
  eq(await errs(page), [], 'leere Lücke wird nicht abgeschickt');
  if (full) await shotAll(page, 'richtung');
  await gib(page, t.solution);
  ok(await richtig(page), 'parallel');
  t = await start(page, 'richtung', 2);
  await gib(page, ['99']);
  eq(await errs(page), ['WRONG'], 'falscher Wert');
  await gib(page, t.solution);
  ok(await richtig(page), 'senkrecht');

  section('2 Lage zweier Geraden');
  for (const seed of [1, 2, 3, 4, 5]) {
    t = await start(page, 'lage', 2, seed);
    eq(await anzahl(page, '.raum-gerade'), 0, 'Geraden erst mit der Lösung');
    if (full) await shotAll(page, 'lage_' + t.data.lage + seed);
    await waehle(page, GERADEN, andere(GERADEN, t.solution));
    eq((await errs(page)).length, 1, 'falsche Lage wird gezählt');
    await waehle(page, GERADEN, t.solution);
    ok(await richtig(page), 'Lage ' + t.solution);
    eq(await anzahl(page, '.raum-gerade'), 2, 'beide Geraden im Bild');
  }
  if (full) await shotAll(page, 'lage_fertig');
  await page.locator('.entry .btn-go').click();
  eq(await page.locator('.s29-urteil:disabled').count(), 0, 'nächste Aufgabe mit freien Knöpfen');

  section('3 Schnittpunkt');
  t = await start(page, 'schnitt', 1);
  await gib(page, t.data.A.map(String));
  eq(await errs(page), ['NUR_EINE'], 'Punkt nur auf g');
  if (full) await shotAll(page, 'spunkt');
  await gib(page, t.solution);
  ok(await richtig(page), 'Schnittpunkt');
  t = await start(page, 'schnitt', 2);
  if (full) await shotAll(page, 'koord');
  await gib(page, t.solution);
  ok(await richtig(page), 'fehlende Koordinate');

  section('4 zwei Ebenen');
  for (const seed of [1, 2, 3, 4]) {
    t = await start(page, 'ebenen', 2, seed);
    if (full) await shotAll(page, 'ebenen_' + seed);
    await waehle(page, EBENEN, t.solution);
    ok(await richtig(page), 'Ebenen ' + t.solution);
    eq(await anzahl(page, '.raum-flaeche'), 2, 'beide Ebenen im Bild');
  }
  if (full) await shotAll(page, 'ebenen_fertig');

  section('5 Schnittgerade');
  for (const stufe of [1, 2]) {
    t = await start(page, 'sgerade', stufe);
    if (full) await shotAll(page, 'sgerade_' + stufe);
    await gib(page, t.data.P.concat(t.data.n).map(x => String(x)));
    eq(await errs(page), ['NORMALE'], 'Normalenvektor als Richtung erkannt');
    await gib(page, t.solution);
    ok(await richtig(page), 'Schnittgerade');
  }
  eq(await anzahl(page, '.raum-gerade'), 1, 'Schnittgerade im Bild');
  if (full) await shotAll(page, 'sgerade_fertig');

  section('6 ganze Aufgabe');
  t = await start(page, 'aufgabe', 1, 2);
  if (full) await shotAll(page, 'aufgabe_1');
  await waehle(page, GERADEN, 'windschief');
  eq(await errs(page), ['GEMEINSAM'], 'Fehler im ersten Schritt');
  await waehle(page, GERADEN, 'schnitt');
  eq(await page.locator('.s29-schritt').textContent(), 'Schritt 2 von 3', 'zweiter Schritt');
  if (full) await shotAll(page, 'aufgabe_2');
  await gib(page, t.solution[1]);
  if (full) await shotAll(page, 'aufgabe_3');
  await gib(page, t.solution[2]);
  ok(await richtig(page), 'Aufgabe gelöst');
  if (full) await shotAll(page, 'aufgabe_fertig');
  await okTaste(page);
  eq(await page.locator('.s29-wahl').count(), 1, 'Weiter → nächste Aufgabe beginnt mit der Lage');
  eq(await page.locator('.mt-key').count(), 0, 'keine alte Tastatur');
  for (let k = 0; k < 3; k++) await waehle(page, GERADEN, 'parallel');
  ok(/Schnittpunkt S\(/.test(await bubble(page)), 'nach drei Fehlversuchen steht die ganze Lösung da');
  ok(await page.locator('.mt-ok, .entry .btn-go').count() > 0, 'Weiter ist erreichbar');
  if (full) await shotAll(page, 'aufgabe_aufgeloest');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=schnitt&stufe=1&erklaerung=geraden');
  await page.waitForSelector('.erk-overlay');
  for (let k = 0; k < 4; k++) { if (full && k > 1) await shotAll(page, 'erklaerung_' + (k + 1)); await page.locator('.erk-next').click(); }
  eq(await page.locator('.erk-count').textContent(), 'Schritt 5 von 5', 'fünf Schritte');
  await page.locator('.erk-close').click();
  t = await task(page);
  await gib(page, t.solution);
  ok(await richtig(page), 'nach der Erklärung geht die Aufgabe weiter');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}
main('s29_lage', run);
