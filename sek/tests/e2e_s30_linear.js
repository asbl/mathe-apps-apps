/* E2E-Test für S30 Lineare Funktionen: node tests/e2e_s30_linear.js [--shots] [--webkit]
   Alle sechs Modi mit richtigen und typisch falschen Antworten, Punkte antippen, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's30_linear.html');
groups.push(['.round .coach', '.prompt-row'], ['.s30-kopf', '.s30-graph'], ['.slots', '.mathtasten', '.prompt-row'], ['.s30-zeichnen', '.prompt-row'], ['.s30-info', '.s30-knoepfe']);
const task = page => page.evaluate(() => JSON.parse(JSON.stringify({ solution: LA.shell.task.solution, data: LA.shell.task.data })));
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const richtig = async page => /^(Richtig|Passt)/.test(await bubble(page));
const start = async (page, modus, stufe, seed) => {
  await page.goto(URL0 + `?embed=1&profil=S&modus=${modus}&stufe=${stufe}&seed=${seed || 1}`);
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click();
  return task(page);
};
const taste = async (page, text) => { for (const z of String(text)) await page.locator('.mt-key[data-taste="' + ({ '−': 'minus', '-': 'minus', ',': 'komma', '/': 'bruch' }[z] || z) + '"]').click(); };
const gib = async (page, werte) => { for (let i = 0; i < werte.length; i++) { await page.locator('.s30-luecke').nth(i).click(); await taste(page, werte[i]); } await page.locator('.mt-ok').click(); };
/** einen Gitterpunkt im Koordinatensystem antippen */
const tippe = async (page, [x, y]) => {
  const p = await page.evaluate(([x, y]) => {
    const svg = document.querySelector('.s30-graph .pl-svg'), s = svg.createSVGPoint();
    s.x = 14 + (x + 5) * 40; s.y = 14 + (5 - y) * 40;
    const q = s.matrixTransform(svg.getScreenCTM());
    return [q.x, q.y];
  }, [x, y]);
  await page.mouse.click(p[0], p[1]);
};
const anzahl = (page, sel) => page.locator('.stage ' + sel).count();

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 6, 'sechs Modi');
  if (full) await shotAll(page, 'start');

  section('1 ablesen');
  let t = await start(page, 'ablesen', 2);
  await page.locator('.mt-ok').click();
  eq(await errs(page), [], 'leere Lücke wird nicht abgeschickt');
  if (full) await shotAll(page, 'ablesen');
  await gib(page, t.solution);
  ok(await richtig(page), 'Gleichung abgelesen');
  eq(await anzahl(page, '.s30-dreieck'), 1, 'Steigungsdreieck mit der Lösung');
  if (full) await shotAll(page, 'ablesen_fertig');

  section('2 zeichnen');
  for (const stufe of [1, 2, 3]) {
    t = await start(page, 'zeichnen', stufe, stufe);
    eq(await page.locator('.s30-pruefen').isDisabled(), true, 'ohne Punkte kein Prüfen');
    if (full) await shotAll(page, 'zeichnen_' + stufe);
    await tippe(page, t.solution[0]);
    await tippe(page, t.solution[0]);
    eq(await anzahl(page, '.pl-point'), 0, 'zweiter Tipp entfernt den Punkt');
    const [a, b] = t.solution;
    await tippe(page, a); await tippe(page, [b[0], b[1] === 0 ? 1 : 0]);
    await page.locator('.s30-pruefen').click();
    eq((await errs(page)).length, 1, 'falsche Gerade wird gezählt');
    await page.locator('.s30-neu').click();
    await tippe(page, a); await tippe(page, b);
    eq(await anzahl(page, '.pl-graph') > 0, true, 'Gerade erscheint');
    await page.locator('.s30-pruefen').click();
    ok(await richtig(page), 'gezeichnet');
    if (full) await shotAll(page, 'zeichnen_fertig_' + stufe);
  }
  await page.locator('.entry .btn-go').last().click();
  eq(await page.locator('.s30-pruefen').isDisabled(), true, 'nächste Aufgabe beginnt leer');

  await start(page, 'zeichnen', 2);
  const hilfe = page.locator('.top-btn.help');
  await hilfe.click();
  await hilfe.click();
  eq(await page.locator('.stage.has-solution .pl-point').count(), 2, 'Lösung zeigt beide Punkte');
  await page.locator('.entry .btn-go').last().click();
  eq(await anzahl(page, '.pl-point'), 0, 'nach der Lösung beginnt die nächste Aufgabe leer');

  section('3 Gleichung aufstellen');
  for (const stufe of [1, 3]) {
    t = await start(page, 'punkte', stufe);
    if (full) await shotAll(page, 'punkte_' + stufe);
    await gib(page, t.solution);
    ok(await richtig(page), 'Gleichung aufgestellt');
    if (full) await shotAll(page, 'punkte_fertig_' + stufe);
  }

  section('4 Werte und Nullstellen');
  for (const stufe of [1, 2, 3]) {
    t = await start(page, 'wert', stufe);
    if (full) await shotAll(page, 'wert_' + stufe);
    await gib(page, [t.solution]);
    ok(await richtig(page), 'Wert');
  }
  if (full) await shotAll(page, 'wert_fertig');

  section('5 Alltag');
  for (const [stufe, seed] of [[1, 1], [2, 2], [3, 3], [3, 4]]) {
    t = await start(page, 'sache', stufe, seed);
    if (full) await shotAll(page, 'sache_' + stufe + '_' + seed);
    await gib(page, [].concat(t.solution));
    ok(await richtig(page), 'Sachaufgabe');
  }

  section('6 eigene Gerade');
  for (const [stufe, seed] of [[1, 1], [2, 2], [3, 1], [3, 2], [3, 5]]) {
    t = await start(page, 'erzeugen', stufe, seed);
    if (full) await shotAll(page, 'erzeugen_' + stufe + '_' + seed);
    await gib(page, ['0', '5']);
    eq((await errs(page)).length, 1, 'unpassende Gerade wird gezählt');
    await page.locator('.s30-luecke').nth(0).click(); await taste(page, t.solution[0]);
    await page.locator('.s30-luecke').nth(1).click(); await taste(page, t.solution[1]);
    await page.locator('.mt-ok').click();
    ok(await richtig(page), 'eigene Gerade passt');
  }
  if (full) await shotAll(page, 'erzeugen_fertig');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=ablesen&stufe=1&erklaerung=geraden');
  await page.waitForSelector('.erk-overlay');
  for (let k = 0; k < 3; k++) {
    if (full) await shotAll(page, 'erklaerung_' + (k + 1));
    if (k === 1) await page.locator('.erk-overlay button', { hasText: /^3$/ }).click();
    await page.locator('.erk-next').click();
  }
  eq(await page.locator('.erk-count').textContent(), 'Schritt 4 von 4', 'vier Schritte');
  if (full) await shotAll(page, 'erklaerung_4');
  await page.locator('.erk-close').click();
  t = await task(page);
  await gib(page, t.solution);
  ok(await richtig(page), 'nach der Erklärung geht die Aufgabe weiter');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}
main('s30_linear', run);
