/* E2E-Test für S19 Tangenten: node tests/e2e_s19_tangenten.js [--shots] [--webkit]
   Alle fünf Modi mit richtigen und typisch falschen Antworten, Ziehen auf dem Graphen, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's19_tangenten.html');
groups.push(['.round .coach', '.prompt-row'], ['.mf-box', '.mathtasten', '.prompt-row'], ['.s19-formel', '.s19-graph']);
const task = page => page.evaluate(() => JSON.parse(JSON.stringify({ solution: LA.shell.task.solution, data: LA.shell.task.data })));
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const start = async (page, modus, stufe, seed) => {
  await page.goto(URL0 + `?embed=1&profil=S&modus=${modus}&stufe=${stufe}&seed=${seed || 1}`);
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click();
  return task(page);
};
const taste = async (page, text) => { for (const z of String(text)) await page.locator('.mt-key[data-taste="' + ({ '-': 'minus', ',': 'komma' }[z] || z) + '"]').click(); };
const okTaste = page => page.locator('.mt-ok').click();
/** freien Term eintragen (Bedienung des Formelfelds prüft e2e_s17) */
const term = async (page, latex) => { await page.evaluate(s => { document.querySelector('.entry math-field').value = s; }, latex); await okTaste(page); };
const bereit = page => page.waitForFunction(() => document.activeElement.tagName === 'MATH-FIELD');
const luecken = async (page, a, b) => { await bereit(page); await taste(page, a); await page.keyboard.press('Tab'); await taste(page, b); await okTaste(page); };
const qWert = page => page.locator('.s19-graph').getAttribute('aria-valuenow').then(Number);

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 5, 'fünf Modi');
  if (full) await shotAll(page, 'start');

  section('1 ableiten');
  let t = await start(page, 'ableiten', 3);
  await term(page, await page.evaluate(() => LA.app._test.tex(LA.shell.task.data.f)));
  eq(await errs(page), ['FUNKTION'], 'f statt f′ → FUNKTION');
  await term(page, t.solution);
  ok(/^Richtig/.test(await bubble(page)), 'Ableitung richtig');
  if (full) await shotAll(page, 'ableiten');
  t = await start(page, 'ableiten', 4);
  eq(await page.locator('.mt-key[data-taste="ehoch"]').count(), 1, 'e-Taste nur bei e-Funktionen');

  section('2 steigung');
  t = await start(page, 'steigung', 2);
  await taste(page, t.data.y); await okTaste(page);
  eq(await errs(page), ['FUNKTIONSWERT'], 'y-Wert → FUNKTIONSWERT');
  await taste(page, t.data.m); await okTaste(page);
  ok(/^Richtig/.test(await bubble(page)), 'Steigung richtig');

  section('3 tangente');
  t = await start(page, 'tangente', 2);
  await luecken(page, t.data.m, t.data.y);
  eq(await errs(page), ['B_IST_Y'], 'y-Wert als b → B_IST_Y');
  await luecken(page, t.data.m, t.data.b);
  ok(/^Richtig/.test(await bubble(page)), 'Gleichung richtig');
  if (full) await shotAll(page, 'tangente');

  section('4 parallel: Q ziehen');
  t = await start(page, 'parallel', 3);
  const vorher = await qWert(page), r = await page.locator('.s19-graph').boundingBox();
  await page.mouse.move(r.x + r.width * 0.5, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width * 0.45, r.y + r.height / 2, { steps: 4 }); await page.mouse.up();
  ok(await qWert(page) !== vorher, 'Ziehen verschiebt Q');
  await page.locator('.s19-graph').focus();
  for (let k = 0; k < 60 && await qWert(page) !== t.data.x2; k++) await page.keyboard.press(await qWert(page) < t.data.x2 ? 'ArrowRight' : 'ArrowLeft');
  ok((await page.locator('.s19-steigung').textContent()).endsWith('Steigung ' + String(t.data.m).replace('-', '−')), 'an der gesuchten Stelle stimmt die Steigung');
  if (full) await shotAll(page, 'parallel');
  await page.locator('.entry math-field').click();
  await page.evaluate(() => { const f = document.querySelector('.entry math-field'); f.setPromptValue('x', '', {}); });
  await luecken(page, t.data.x2, t.data.y2);
  ok(/^Richtig/.test(await bubble(page)), 'Punkt richtig');

  section('5 ganze Aufgabe in vier Schritten');
  t = await start(page, 'aufgabe', 3, 2);
  const [abl, , , q] = t.solution, d = t.data;
  await term(page, abl.wert);
  await taste(page, d.y); await okTaste(page);
  eq(await errs(page), ['FUNKTIONSWERT'], 'Fehler im zweiten Schritt wird gezählt');
  await taste(page, d.m); await okTaste(page);
  if (full) await shotAll(page, 'aufgabe_gleichung');
  await luecken(page, d.m, d.b);
  eq(await page.locator('.s19-schritt').textContent(), 'Schritt 4 von 4', 'vierter Schritt');
  eq(await page.locator('.s19-notiz .s19-formel').count(), 3, 'Zwischenergebnisse bleiben stehen');
  if (full) await shotAll(page, 'aufgabe_punkt');
  await luecken(page, q.wert.x, q.wert.y);
  ok(/^Richtig/.test(await bubble(page)), 'Aufgabe gelöst');
  await okTaste(page);
  eq(await page.locator('.s19-schritt').textContent(), 'Schritt 1 von 4', 'Weiter → nächste Aufgabe');
  for (let k = 0; k < 3; k++) await term(page, '7');
  await page.waitForTimeout(150);
  ok(/Q\(/.test(await bubble(page)), 'nach drei Fehlversuchen steht die ganze Lösung da');
  if (full) await shotAll(page, 'aufgabe_loesung');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=tangente&stufe=1&erklaerung=tangente');
  await page.waitForSelector('.erk-overlay');
  for (let k = 0; k < 4; k++) await page.locator('.erk-next').click();
  eq(await page.locator('.erk-count').textContent(), 'Schritt 5 von 5', 'fünf Schritte');
  if (full) await shotAll(page, 'erklaerung');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}
main('s19_tangenten', run);
