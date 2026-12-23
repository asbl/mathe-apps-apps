/* E2E-Test für S26 Ebenen: node tests/e2e_s26_ebenen.js [--shots] [--webkit]
   Alle sechs Modi mit richtigen und typisch falschen Antworten, 3D-Ansicht, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's26_ebenen.html');
groups.push(['.round .coach', '.prompt-row'], ['.s26-kopf', '.raum-box', '.s26-notiz'], ['.slots', '.mathtasten', '.prompt-row'], ['.s26-luecke', '.s26-urteil']);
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
const gib = async (page, werte) => { for (let i = 0; i < werte.length; i++) { await page.locator('.s26-luecke').nth(i).click(); await taste(page, werte[i]); } await okTaste(page); };
const urteil = (page, w) => page.locator('.s26-urteil').nth(['schnitt', 'parallel', 'drin'].indexOf(w)).click();
const anzahl = (page, sel) => page.locator('.stage ' + sel).count();
const gegen = s => (s[0] === '−' ? s.slice(1) : '−' + s);

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 6, 'sechs Modi');
  if (full) await shotAll(page, 'start');

  section('1 Ebenengleichung');
  let t = await start(page, 'gleichung', 1);
  await okTaste(page);
  eq(await errs(page), [], 'leere Lücken werden nicht abgeschickt');
  eq(await anzahl(page, '.raum-flaeche'), 0, 'Ebene ist noch nicht zu sehen');
  await gib(page, t.solution.slice(0, 3).concat(gegen(t.solution[3])));
  eq(await errs(page), ['VORZEICHEN_D'], 'Vorzeichen rechts erkannt');
  if (full) await shotAll(page, 'gleichung');
  await gib(page, t.solution.map(gegen));
  ok(await richtig(page), 'auch das Vielfache mit −1 gilt');
  eq(await anzahl(page, '.raum-flaeche'), 1, 'Ebene erscheint im Bild');
  for (const seed of [1, 2, 3, 4]) { t = await start(page, 'gleichung', 2, seed); if (full) await shotAll(page, 'gleichung_' + t.data.art + seed); }
  await gib(page, t.data.u.map(x => String(x)).concat('1'));
  eq(await errs(page), ['RICHTUNG'], 'Richtungsvektor statt Normalenvektor erkannt');

  section('2 Punkte in der Ebene');
  t = await start(page, 'punkte', 1);
  await gib(page, t.data.n.map(String));
  eq(await errs(page), ['KOEFFIZIENT'], 'abgelesene Koeffizienten erkannt');
  if (full) await shotAll(page, 'achsen');
  await gib(page, t.solution);
  ok(await richtig(page), 'Achsenschnittpunkte richtig');
  eq(await anzahl(page, '.raum-punkt'), 3, 'drei Spurpunkte im Bild');
  if (full) await shotAll(page, 'achsen_fertig');
  t = await start(page, 'punkte', 2);
  await page.locator('.s26-luecke').click(); await page.keyboard.type(t.solution[0].replace('−', '-')); await page.keyboard.press('Enter');
  ok(await richtig(page), 'fehlende Koordinate über die echte Tastatur');

  section('3 Gerade und Ebene schneiden');
  t = await start(page, 'schnitt', 1);
  await gib(page, t.data.A.map(String));
  eq(await errs(page), ['NICHT_IN_E'], 'Punkt auf g, aber nicht in E');
  await gib(page, t.data.A.map(String));
  if (full) await shotAll(page, 'schnitt_hilfe');
  await gib(page, t.solution);
  ok(await richtig(page), 'Schnittpunkt richtig');
  t = await start(page, 'schnitt', 2);
  await gib(page, t.solution);
  ok(await richtig(page), 'Gerade durch zwei Punkte');

  section('4 Lage');
  t = await start(page, 'lage', 2, 2);
  await gib(page, [t.solution.w]);
  eq(await errs(page), [], 'ohne Entscheidung wird nicht abgeschickt');
  await urteil(page, t.solution.urteil === 'schnitt' ? 'drin' : 'schnitt'); await okTaste(page);
  eq(await errs(page), ['URTEIL'], 'falsche Entscheidung erkannt');
  if (full) await shotAll(page, 'lage');
  await urteil(page, t.solution.urteil); await okTaste(page);
  ok(await richtig(page), 'Lage richtig');

  section('5 Abstand und Spiegelpunkt');
  t = await start(page, 'abstand', 1);
  await gib(page, [String(3 * t.data.abst)]);
  eq(await errs(page), ['NICHT_GETEILT'], 'nicht durch die Länge geteilt');
  if (full) await shotAll(page, 'abstand');
  await gib(page, t.solution);
  ok(await richtig(page), 'Abstand richtig');
  t = await start(page, 'abstand', 2);
  await gib(page, t.data.F.map(String));
  eq(await errs(page), ['LOTFUSS'], 'Lotfußpunkt erkannt');
  await gib(page, t.solution);
  ok(await richtig(page), 'Spiegelpunkt richtig');
  if (full) await shotAll(page, 'spiegel');

  section('6 ganze Aufgabe');
  t = await start(page, 'aufgabe', 1, 2);
  if (full) await shotAll(page, 'aufgabe_1');
  await gib(page, t.solution[0]);
  eq(await page.locator('.s26-schritt').textContent(), 'Schritt 2 von 3', 'zweiter Schritt');
  await gib(page, ['99']);
  eq(await errs(page), ['WRONG'], 'Fehler im zweiten Schritt gezählt');
  await gib(page, t.solution[1]);
  if (full) await shotAll(page, 'aufgabe_3');
  await gib(page, t.solution[2]);
  ok(await richtig(page), 'Aufgabe gelöst');
  await okTaste(page);
  eq(await page.locator('.s26-schritt').textContent(), 'Schritt 1 von 3', 'Weiter → nächste Aufgabe');
  await gib(page, ['0', '0', '0', '0']);
  for (let k = 0; k < 2; k++) await okTaste(page);
  ok(/S\(/.test(await bubble(page)), 'nach drei Fehlversuchen steht die ganze Lösung da');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=abstand&stufe=1&erklaerung=ebene');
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
main('s26_ebenen', run);
