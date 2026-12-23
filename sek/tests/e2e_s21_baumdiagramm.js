/* E2E-Test für S21 Baumdiagramm: node tests/e2e_s21_baumdiagramm.js [--shots] [--webkit]
   Alle fünf Modi mit richtigen und typisch falschen Antworten, Bildschirm- und echte Tastatur, Erklärung, Layout, kein Netzverkehr. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's21_baumdiagramm.html');
groups.push(['.round .coach', '.prompt-row'], ['.s21-luecke', '.s21-knoten'], ['.s21-wert', '.s21-knoten'], ['.s21-knoten', '.s21-blatt'], ['.slots', '.mathtasten', '.prompt-row']);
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
const fuelle = async (page, werte) => { for (let i = 0; i < 6; i++) { await page.locator('.s21-luecke').nth(i).click(); await taste(page, werte[i]); } await okTaste(page); };

async function run(browser, name) {
  const full = name === 'Chromium', ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').count(), 5, 'fünf Modi');
  if (full) await shotAll(page, 'start');

  section('1 Baum beschriften');
  let t = await start(page, 'ausfuellen', 2);
  await okTaste(page);
  eq(await errs(page), [], 'leerer Baum wird nicht abgeschickt');
  const falsch = t.solution.slice(); falsch[2] = String(Math.round(t.data.w[0] * t.data.w[2] * 100) / 100).replace('.', ',');
  await fuelle(page, falsch);
  eq(await errs(page), ['SCHNITT_ALS_ZWEIG'], 'Schnitt am Zweig erkannt');
  if (full) await shotAll(page, 'baum');
  await okTaste(page);
  eq(await page.locator('.s21-luecke.is-falsch').count(), 1, 'zweiter Fehler: falsche Lücke markiert');
  await page.locator('.s21-luecke').nth(2).click(); await taste(page, t.solution[2]); await okTaste(page);
  ok(await richtig(page), 'Baum richtig');
  eq(await page.locator('.s21-blatt').filter({ hasText: /\d/ }).count(), 4, 'Pfadwahrscheinlichkeiten erscheinen');
  if (full) await shotAll(page, 'baum_fertig');

  section('Brüche, echte Tastatur');
  t = await start(page, 'ausfuellen', 3);
  for (let i = 0; i < 6; i++) { await page.locator('.s21-luecke').nth(i).click(); await page.keyboard.type(t.solution[i]); }
  if (full) await shotAll(page, 'urne');
  await page.keyboard.press('Enter');
  ok(await richtig(page), 'Brüche über die Tastatur');

  section('2 rechnen');
  t = await start(page, 'rechnen', 1);
  await taste(page, '0,01'); await okTaste(page);
  eq((await errs(page)).length, 1, 'falsches Ergebnis gezählt');
  await taste(page, t.solution); await okTaste(page);
  ok(await richtig(page), 'Ergebnis richtig');
  if (full) await shotAll(page, 'rechnen');

  section('3 term');
  t = await start(page, 'term', 1, 4);
  if (full) await shotAll(page, 'term');
  const wahl = v => page.locator('.choice').nth(t.choices.findIndex(c => c.value === v)).click();
  await wahl(t.choices.find(c => c.value !== t.solution).value);
  eq((await errs(page)).length, 1, 'falsches Ereignis gezählt');
  await wahl(t.solution);
  ok(await richtig(page), 'Ereignis richtig');

  section('4 Rückschluss');
  t = await start(page, 'bedingt', 1);
  await taste(page, t.data.s[2]); await okTaste(page);
  eq(await errs(page), ['UMGEKEHRT'], 'Bedingung vertauscht');
  await taste(page, t.data.z.schnitt + '/' + t.data.z.gesamt); await okTaste(page);
  ok(await richtig(page), 'Quotient aus Dezimalzahlen gilt');
  if (full) await shotAll(page, 'bedingt');

  section('5 ganze Aufgabe');
  t = await start(page, 'aufgabe', 2);
  if (full) await shotAll(page, 'aufgabe_baum');
  await fuelle(page, t.solution[0]);
  eq(await page.locator('.s21-schritt').textContent(), 'Schritt 2 von 3', 'zweiter Schritt');
  eq(await page.locator('.s21-luecke').allTextContents(), t.data.s, 'der Baum bleibt stehen');
  await taste(page, t.data.z2.schnitt); await okTaste(page);
  eq(await errs(page), ['EIN_PFAD'], 'Fehler im zweiten Schritt gezählt');
  await taste(page, t.solution[1]); await okTaste(page);
  if (full) await shotAll(page, 'aufgabe_rueckschluss');
  await taste(page, t.solution[2]); await okTaste(page);
  ok(await richtig(page), 'Aufgabe gelöst');
  await okTaste(page);
  eq(await page.locator('.s21-schritt').textContent(), 'Schritt 1 von 3', 'Weiter → nächste Aufgabe');
  t = await task(page);
  for (let k = 0; k < 3; k++) { if (!k) await fuelle(page, ['9', '9', '9', '9', '9', '9']); else await okTaste(page); }
  ok(/Rückschluss/.test(await bubble(page)), 'nach drei Fehlversuchen steht die ganze Lösung da');
  eq(await page.locator('.s21-luecke').allTextContents(), t.data.s, 'der Baum ist ausgefüllt');

  section('Erklärung');
  await page.goto(URL0 + '?embed=1&profil=S&modus=rechnen&stufe=1&erklaerung=baum');
  await page.waitForSelector('.erk-overlay');
  for (let k = 0; k < 4; k++) await page.locator('.erk-next').click();
  eq(await page.locator('.erk-count').textContent(), 'Schritt 5 von 5', 'fünf Schritte');
  if (full) await shotAll(page, 'erklaerung');
  await page.locator('.erk-close').click();
  t = await task(page);
  await taste(page, t.solution); await okTaste(page);
  ok(await richtig(page), 'nach der Erklärung geht die Aufgabe weiter');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}
main('s21_baumdiagramm', run);
