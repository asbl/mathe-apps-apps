/* E2E-Test für S22 Punkt und Gerade: node tests/e2e_s22_punkt_gerade.js [--shots] [--webkit]
   Alle fünf Modi mit richtigen und typisch falschen Antworten, Drehen der 3D-Ansicht, Regler, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's22_punkt_gerade.html');
groups.push(['.round .coach', '.prompt-row'], ['.s22-kopf', '.raum-box', '.s22-notiz'], ['.slots', '.mathtasten', '.prompt-row'], ['.s22-luecke', '.s22-urteil']);
const task = page => page.evaluate(() => JSON.parse(JSON.stringify({ solution: LA.shell.task.solution, data: LA.shell.task.data })));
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
const fuelle = async (page, werte) => { for (let i = 0; i < werte.length; i++) { await page.locator('.s22-luecke').nth(i).click(); await taste(page, werte[i]); } };
const urteil = (page, w) => page.locator('.s22-urteil').nth(w === 'ja' ? 0 : 1).click();
const bild = page => page.locator('.raum-svg').first().innerHTML();

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 5, 'fünf Modi');
  if (full) await shotAll(page, 'start');

  section('1 Geradengleichung');
  let t = await start(page, 'gerade', 1);
  await okTaste(page);
  eq(await errs(page), [], 'leere Lücken werden nicht abgeschickt');
  await fuelle(page, t.solution.slice(0, 3).concat(t.data.B.map(x => String(x).replace('-', '−')))); await okTaste(page);
  eq(await errs(page), ['ORTSVEKTOR'], 'Ortsvektor von B als Richtung erkannt');
  if (full) await shotAll(page, 'gerade');
  await fuelle(page, t.solution.map(x => x)); await okTaste(page);
  ok(await richtig(page), 'Gleichung richtig');
  eq(await page.locator('.raum-gerade').count(), 1, 'Gerade erscheint im Bild');
  await start(page, 'gerade', 2, 3);
  if (full) await shotAll(page, 'gerade_parallel');

  section('3D-Ansicht drehen');
  const a = await bild(page), r = await page.locator('.raum-box').boundingBox();
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width / 2 + 60, r.y + r.height / 2 + 20, { steps: 4 }); await page.mouse.up();
  const b = await bild(page);
  ok(a !== b, 'Ziehen dreht');
  await page.locator('.raum-box').focus(); await page.keyboard.press('ArrowLeft');
  ok(b !== await bild(page), 'Pfeiltasten drehen');

  section('2 Punktprobe');
  t = await start(page, 'probe', 2);
  await fuelle(page, t.solution.r); await okTaste(page);
  eq(await errs(page), [], 'ohne Entscheidung wird nicht abgeschickt');
  await urteil(page, t.data.auf ? 'nein' : 'ja'); await okTaste(page);
  eq(await errs(page), ['URTEIL'], 'falsche Entscheidung erkannt');
  if (full) await shotAll(page, 'probe');
  await urteil(page, t.solution.urteil); await okTaste(page);
  ok(await richtig(page), 'Punktprobe richtig');

  section('3 Punkt auf g, echte Tastatur');
  t = await start(page, 'punkt', 2);
  for (let i = 0; i < 3; i++) { await page.locator('.s22-luecke').nth(i).click(); await page.keyboard.type(t.solution[i].replace('−', '-')); }
  await page.keyboard.press('Enter');
  ok(await richtig(page), 'Punkt richtig');
  if (full) await shotAll(page, 'punkt');

  section('4 Lotfußpunkt mit Regler');
  t = await start(page, 'lot', 2);
  const vorher = await page.locator('.s22-laenge').textContent();
  await page.locator('.s22-regler input').focus(); await page.keyboard.press(t.data.r > 0 ? 'ArrowRight' : 'ArrowLeft'); await page.keyboard.press(t.data.r > 0 ? 'ArrowRight' : 'ArrowLeft');
  ok(vorher !== await page.locator('.s22-laenge').textContent(), 'Regler ändert den Abstand');
  if (full) await shotAll(page, 'lot');
  await fuelle(page, t.data.P.map(x => String(x).replace('-', '−'))); await okTaste(page);
  eq(await errs(page), ['AUSGANGSPUNKT'], 'P selbst erkannt');
  await fuelle(page, t.solution); await okTaste(page);
  ok(await richtig(page), 'Lotfußpunkt richtig');

  section('5 ganze Aufgabe');
  t = await start(page, 'aufgabe', 1, 2);
  await fuelle(page, t.solution[0]); await okTaste(page);
  eq(await page.locator('.s22-schritt').textContent(), 'Schritt 2 von 3', 'zweiter Schritt');
  if (full) await shotAll(page, 'aufgabe_probe');
  await fuelle(page, t.solution[1].r); await urteil(page, t.solution[1].urteil === 'ja' ? 'nein' : 'ja'); await okTaste(page);
  eq(await errs(page), ['URTEIL'], 'Fehler im zweiten Schritt gezählt');
  await urteil(page, t.solution[1].urteil); await okTaste(page);
  await fuelle(page, t.solution[2]); await okTaste(page);
  ok(await richtig(page), 'Aufgabe gelöst');
  if (full) await shotAll(page, 'aufgabe_fertig');
  await okTaste(page);
  eq(await page.locator('.s22-schritt').textContent(), 'Schritt 1 von 3', 'Weiter → nächste Aufgabe');
  await fuelle(page, ['0', '0', '0', '0', '0', '0']);
  for (let k = 0; k < 3; k++) await okTaste(page);
  ok(/S\(/.test(await bubble(page)), 'nach drei Fehlversuchen steht die ganze Lösung da');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=punkt&stufe=1&erklaerung=gerade');
  await page.waitForSelector('.erk-overlay');
  for (let k = 0; k < 4; k++) await page.locator('.erk-next').click();
  eq(await page.locator('.erk-count').textContent(), 'Schritt 5 von 5', 'fünf Schritte');
  if (full) await shotAll(page, 'erklaerung');
  await page.locator('.erk-close').click();
  t = await task(page);
  await fuelle(page, t.solution); await okTaste(page);
  ok(await richtig(page), 'nach der Erklärung geht die Aufgabe weiter');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}
main('s22_punkt_gerade', run);
