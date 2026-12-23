/* E2E-Test für S18 Potenzgleichungen: node tests/e2e_s18_potenzgleichungen.js [--shots] [--webkit]
   Prüft alle vier Modi mit richtigen und typisch falschen Antworten (ONE_MISSING bei ±),
   die Erklärungen, das Layout und dass kein Netzverkehr entsteht. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's18_potenzgleichungen.html');
groups.push(['.round .coach', '.prompt-row'], ['.eq', '.slots', '.mathtasten', '.prompt-row'], ['.eq', '.choices']);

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
     ['Ungerader Exponent (x³, x⁵)', 'Gerader Exponent (x², x⁴, x⁶) – zwei Lösungen', 'Wie viele Lösungen?', 'Substitution z = x² (x⁴-Gleichungen)'], 'vier Modi');
  if (full) await shotAll(page, 'start');

  section('1 potenz_ungerade: genau eine Lösung');
  let t = await seek(page, '?embed=1&profil=S&modus=potenz_ungerade&stufe=1', x => Array.isArray(x.data.roots) && x.data.roots.length === 1);
  await tippe(page, [t.data.roots[0] + 1]);
  eq(await errs(page), ['WRONG'], 'falsch → WRONG');
  await tippe(page, [t.data.roots[0]]);
  ok(isOk(await bubble(page)), 'richtig');
  if (full) await shotAll(page, 'potenz_ungerade');

  section('2 potenz_gerade: zwei Lösungen ±, ONE_MISSING');
  t = await seek(page, '?embed=1&profil=S&modus=potenz_gerade&stufe=1', x => x.data.roots.length === 2);
  await tippe(page, [t.data.roots[0]]);
  eq(await errs(page), ['ONE_MISSING'], 'nur eine der zwei Lösungen → ONE_MISSING');
  await tippe(page, t.data.roots);
  ok(isOk(await bubble(page)), 'beide Lösungen → richtig');
  await start(page, '?embed=1&profil=S&modus=potenz_gerade&stufe=1&seed=4');
  t = await task(page);
  await page.locator('.mt-keine').click();
  eq(await errs(page), ['WRONG'], '„keine Lösung“ → WRONG');
  await tippe(page, ['±' + Math.abs(t.data.roots[0])]);
  ok(isOk(await bubble(page)), '±-Schreibweise → richtig');
  if (full) await shotAll(page, 'potenz_gerade');

  section('3 anzahl: Wie viele reelle Lösungen?');
  t = await seek(page, '?embed=1&profil=S&modus=anzahl&stufe=2', x => x.choices.length >= 2);
  await choose(page, t, t.choices.find(c => c.value !== t.solution).value);
  eq((await errs(page)).length, 1, 'falsche Anzahl → Fehler gezählt');
  await choose(page, t, t.solution);
  ok(isOk(await bubble(page)), 'richtige Anzahl → richtig');

  section('4 substitution: x⁴-Gleichung über z = x²');
  t = await seek(page, '?embed=1&profil=S&modus=substitution&stufe=1', x => x.data.roots.length >= 2);
  await tippe(page, t.data.roots);
  ok(isOk(await bubble(page)), 'alle Lösungen → richtig');
  if (full) await shotAll(page, 'substitution');

  section('Erklärungen');
  await page.goto(URL0 + '?embed=1&profil=S&modus=potenz_ungerade&stufe=1&erklaerung=potenzgleichung');
  await page.waitForSelector('.erk-overlay', { timeout: 15000 });
  eq(await page.locator('.erk-count').textContent(), 'Schritt 1 von 4', 'Erklärung Potenzgleichungen offen');
  await page.locator('.erk-next').click();
  await page.waitForTimeout(200);
  ok((await page.locator('.erk-count').textContent()).startsWith('Schritt 2'), 'Weiter → Schritt 2');
  await page.locator('.erk-close').click();
  await page.goto(URL0 + '?embed=1&profil=S&modus=substitution&stufe=1&erklaerung=substitution');
  await page.waitForSelector('.erk-overlay', { timeout: 15000 });
  ok((await page.locator('.erk-title').textContent()).includes('Substitution'), 'Erklärung Substitution offen');
  eq(await page.locator('.erk-count').textContent(), 'Schritt 1 von 3', 'Substitution: 3 Schritte');
  await page.locator('.erk-close').click();

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}

main('s18_potenzgleichungen', run);
