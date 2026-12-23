/* E2E-Test für S16 Gleichungen lösen: node tests/e2e_s16_gleichungen.js [--shots] [--webkit]
   Prüft alle fünf Modi mit richtigen und typisch falschen Antworten, die Schrittfolge als Kette,
   die Erklärung (?erklaerung=umformen), das Layout und dass kein Netzverkehr entsteht. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's16_gleichungen.html');
groups.push(['.round .coach', '.prompt-row'], ['.eq', '.s16-opts'], ['.slots', '.mathtasten', '.eq', '.prompt-row']);

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const task = page => page.evaluate(() => { const t = LA.shell.task; return { solution: JSON.parse(JSON.stringify(t.solution)), data: JSON.parse(JSON.stringify(t.data)), choices: (t.choices || []).map(c => ({ value: c.value, label: c.label })) }; });
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const isOk = s => /^Richtig\b/.test(s);
const choose = (page, t, value) => page.locator('.choice', { hasText: new RegExp('^' + esc(t.choices.find(c => c.value === value).label) + '$') }).first().click();
const start = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click(); };
const seek = async (page, q, pred) => { for (let seed = 1; seed <= 300; seed++) { await start(page, q + '&seed=' + seed); const t = await task(page); if (pred(t)) return t; } throw new Error('Aufgabe nicht gefunden'); };
const tippe = async (page, liste) => {      // Lösungen mit den Bildschirmtasten eingeben, z. B. [-3, 5]
  const taste = n => page.locator('.mt-key[data-taste="' + n + '"]').click();
  await page.locator('.mt-luecke').first().click();
  for (let i = 0; i < liste.length; i++) {
    if (i) await page.locator('.mt-mehr').click();
    for (const z of String(liste[i])) await taste({ '-': 'minus', '±': 'pm' }[z] || z);
  }
  await page.locator('.mt-ok').click();
};

async function run(browser, name) {
  const full = name === 'Chromium';
  const ctx = await newContext(browser);
  const page = await newPage(ctx);

  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').allTextContents(),
     ['Eine Umformung wählen', 'Schrittfolge bis x = …', 'Lineare Gleichungen lösen', 'Quadratische Gleichungen lösen', 'Äquivalente Gleichung erkennen'], 'fünf Modi');
  if (full) await shotAll(page, 'start');

  section('1 umformen: eine äquivalente Umformung wählen');
  let t = await seek(page, '?embed=1&profil=S&modus=umformen&stufe=1', x => x.choices.length >= 3);
  const wrong = t.choices.find(c => c.value !== t.solution);
  await choose(page, t, wrong.value);
  eq(await errs(page), ['WRONG'], 'nicht-äquivalente Umformung → WRONG');
  await choose(page, t, t.solution);
  ok(isOk(await bubble(page)), 'äquivalente Umformung → richtig');
  if (full) await shotAll(page, 'umformen');

  section('2 schrittfolge: Kette durchklicken, dann x eingeben');
  t = await seek(page, '?embed=1&profil=S&modus=schrittfolge&stufe=1', x => x.data.chain.length >= 3);
  for (let guard = 0; guard < 12 && !(await page.locator('.mt-luecke').count()); guard++) {
    await page.locator('.s16-opt:not(.fb-again)').first().click();
    await page.waitForTimeout(120);
  }
  eq(await page.locator('.mt-luecke').count(), 1, 'nach der Kette kommt das x-Feld');
  await tippe(page, [t.data.x + 1]);
  eq(await errs(page), ['WRONG'], 'falsches x → WRONG');
  await tippe(page, [t.data.x]);
  ok(isOk(await bubble(page)), 'richtiges x → richtig');
  if (full) await shotAll(page, 'schrittfolge');

  section('3 linear lösen');
  t = await seek(page, '?embed=1&profil=S&modus=linear&stufe=1', () => true);
  await tippe(page, [t.solution + 1]);
  eq(await errs(page), ['WRONG'], 'falsche Lösung → WRONG');
  await tippe(page, [t.solution]);
  ok(isOk(await bubble(page)), 'richtige Lösung → richtig');

  section('4 quadratisch: zwei Lösungen, ONE_MISSING');
  t = await seek(page, '?embed=1&profil=S&modus=quadratisch&stufe=1', x => Array.isArray(x.solution) && x.solution.length === 2);
  const roots = t.solution.slice().sort((a, b) => a - b);
  await tippe(page, [roots[0]]);
  eq(await errs(page), ['ONE_MISSING'], 'nur eine Lösung → ONE_MISSING');
  eq(await page.locator('.mt-luecke').count(), 1, 'Eingabe verrät die Anzahl nicht');
  await tippe(page, roots);
  ok(isOk(await bubble(page)), 'beide Lösungen → richtig');
  if (full) await shotAll(page, 'quadratisch');
  await start(page, '?embed=1&profil=S&modus=linear&stufe=2&seed=3');
  t = await task(page);
  await page.keyboard.type(String(t.solution));
  await page.keyboard.press('Enter');
  ok(isOk(await bubble(page)), 'Eingabe über die echte Tastatur');
  await page.keyboard.press('Enter');
  ok((await page.locator('.mt-luecke').textContent()) === '', 'Enter → nächste Aufgabe, Lücke leer');

  section('5 aequivalent: äquivalente Gleichung erkennen');
  t = await seek(page, '?embed=1&profil=S&modus=aequivalent&stufe=1', x => x.choices.length >= 3);
  await choose(page, t, t.choices.find(c => c.value !== t.solution).value);
  eq((await errs(page)).length, 1, 'nicht-äquivalente Gleichung gewählt → Fehler gezählt');
  await choose(page, t, t.solution);
  ok(isOk(await bubble(page)), 'richtig');

  section('Erklärung per ?erklaerung=umformen');
  await page.goto(URL0 + '?embed=1&profil=S&modus=linear&stufe=1&erklaerung=umformen');
  await page.waitForSelector('.erk-overlay', { timeout: 15000 });
  eq(await page.locator('.erk-count').textContent(), 'Schritt 1 von 4', 'Erklärung offen, Schritt 1');
  await page.locator('.erk-next').click();
  await page.waitForTimeout(200);
  eq(await page.locator('.erk-count').textContent(), 'Schritt 2 von 4', 'Weiter → Schritt 2');
  await page.locator('.erk-close').click();
  eq(await page.locator('.erk-overlay').count(), 0, 'Erklärung geschlossen');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}

main('s16_gleichungen', run);
