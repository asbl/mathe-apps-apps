/* E2E-Test für S17 Mathe-Eingabe (MathLive): node tests/e2e_s17_mathe_eingabe.js [--shots] [--webkit]
   Prüft beide Modi (Formel abtippen mit kanonischem LaTeX, Gleichung im MathField lösen),
   falsche Eingaben, das Layout und dass kein Netzverkehr entsteht. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's17_mathe_eingabe.html');
groups.push(['.round .coach', '.prompt-row'], ['.s17-formel', '.mf-box']);

const task = page => page.evaluate(() => { const t = LA.shell.task; return { solution: JSON.parse(JSON.stringify(t.solution)), data: JSON.parse(JSON.stringify(t.data)) }; });
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const isOk = s => /^Richtig\b/.test(s);
const start = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click(); };
const seek = async (page, q, pred) => { for (let seed = 1; seed <= 300; seed++) { await start(page, q + '&seed=' + seed); const t = await task(page); if (pred(t)) return t; } throw new Error('Aufgabe nicht gefunden'); };
const typeMf = async (page, text) => { await page.click('.mf-field'); await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace'); await page.keyboard.type(text); await page.locator('.btn-go').click(); };

async function run(browser, name) {
  const full = name === 'Chromium';
  const ctx = await newContext(browser);
  const page = await newPage(ctx);

  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').allTextContents(), ['Formel abtippen', 'Gleichung lösen (Eingabe im MathField)'], 'zwei Modi');
  if (full) await shotAll(page, 'start');

  section('1 abschreiben: Formel ins MathField tippen');
  const t = await seek(page, '?embed=1&profil=S&modus=abschreiben&stufe=1', x => /^[0-9]+[+*-][0-9]+$/.test(x.data.latex.replace(/\\\\cdot/g, '*')));
  eq(await page.locator('.mf-field').count() >= 1, true, 'MathField sichtbar');
  eq(await page.locator('.mf-field .ML__mathlive').count() >= 1, true, 'MathLive-Rendering im Feld');
  await typeMf(page, '1');
  eq(await errs(page), ['WRONG'], 'falsche Formel → WRONG');
  const typeText = t.data.latex.replace(/\\cdot/g, '*');       // z. B. 2\cdot5 -> 2*5
  await typeMf(page, typeText);
  ok(isOk(await bubble(page)), 'abgetippte Formel kanonisch richtig');
  if (full) await shotAll(page, 'abschreiben');

  section('2 loesen: Lösung im MathField eingeben');
  const t2 = await seek(page, '?embed=1&profil=S&modus=loesen&stufe=1', x => /^[0-9]+x[+-][0-9]+=[0-9]+$/.test(x.data.latex));
  const m = /^(\d+)x([+-])(\d+)=(\d+)$/.exec(t2.data.latex);
  const aa = parseInt(m[1], 10), bb = (m[2] === '-' ? -1 : 1) * parseInt(m[3], 10), cc = parseInt(m[4], 10);
  const x = (cc - bb) / aa;
  await typeMf(page, 'x=' + (x + 1));
  eq((await errs(page)).length, 1, 'falsche Lösung → Fehler gezählt');
  await typeMf(page, 'x=' + x);
  ok(isOk(await bubble(page)), 'richtige Lösung → richtig');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}

main('s17_mathe_eingabe', run);
