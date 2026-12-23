/* E2E-Test für S15 Trigonometrie: node tests/e2e_s15_trigonometrie.js [--shots] [--webkit]
   Löst jeden Modus über die Oberfläche (auch Dezimalzahlen), prüft Rückmeldungen, Skizze und Layout. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's15_trigonometrie.html');
groups.push(['.round .coach', '.prompt-row'], ['.s15-tri', '.s15-term']);

const task = page => page.evaluate(() => { const t = LA.shell.task; return { solution: t.solution, data: JSON.parse(JSON.stringify(t.data)), choices: (t.choices || []).map(c => ({ value: c.value, label: c.label })) }; });
const type = async (page, n) => { for (const z of String(n).replace('.', ',')) await page.locator('.np-key', { hasText: new RegExp('^' + z + '$') }).click(); await page.locator('.np-ok').click(); };
const waehle = (page, label) => page.locator('.choice').filter({ hasText: new RegExp('^' + label.replace(/[/\\^$*+?.()|[\]{}]/g, '\\$&') + '$') }).click();
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const start = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click(); };
const seek = async (page, q, pred) => { for (let seed = 1; seed <= 200; seed++) { await start(page, q + '&seed=' + seed); const t = await task(page); if (pred(t)) return t; } throw new Error('Aufgabe nicht gefunden'); };
const beschriftung = page => page.locator('.s15-lbl').allTextContents();
/* alle Beschriftungen vollständig in der Zeichenfläche */
const imBild = page => page.evaluate(() => { const s = document.querySelector('.s15-tri').getBoundingClientRect(); return [...document.querySelectorAll('.s15-tri text')].every(t => { const r = t.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; }); });

async function run(browser, name) {
  const full = name === 'Chromium';
  const ctx = await newContext(browser);
  const page = await newPage(ctx);
  let t, d;

  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').allTextContents(), ['Welches Verhältnis?', 'Wert von sin, cos, tan', 'Seite berechnen', 'Winkel berechnen'], 'vier Übungen');

  section('1 Verhältnis');
  await start(page, '?embed=1&profil=S&modus=verhaeltnis&stufe=2&seed=1'); t = await task(page);
  if (full) await shotAll(page, 'verhaeltnis');
  await waehle(page, t.choices.find(c => c.value !== t.solution).label);
  eq((await errs(page)).length, 1, 'falsches Verhältnis gezählt');
  await waehle(page, t.choices.find(c => c.value === t.solution).label);
  ok((await bubble(page)).startsWith('Richtig.'), 'richtig');

  section('2 Wert');
  await start(page, '?embed=1&profil=S&modus=wert&stufe=1&seed=2'); t = await task(page);
  ok(/^(sin|cos|tan) \d\d° = \?$/.test(await page.locator('.s15-term').textContent()), 'Schreibweise sin 30°');
  await waehle(page, t.solution);
  ok((await bubble(page)).startsWith('Richtig.'), 'richtig');

  section('3 Seite');
  for (const f of ['sin', 'cos', 'tan']) {
    t = await seek(page, '?embed=1&profil=S&modus=seite&stufe=2', x => x.data.braucht === f && !Number.isInteger(x.solution)); d = t.data;
    const texte = await beschriftung(page), dritte = ['a', 'b', 'c'].find(s => s !== d.ziel && s !== d.gegeben);
    ok(texte.includes(dritte) && texte.includes(d.ziel + ' = ?'), f + ': dritte Seite wird nicht verraten');
    ok(await imBild(page), f + ': Beschriftung nicht abgeschnitten');
    if (full && f === 'tan') await shotAll(page, 'seite');
    await type(page, t.solution);
    ok((await bubble(page)).startsWith('Richtig.'), f + ': Dezimalzahl eintippen, richtig');
  }
  t = await seek(page, '?embed=1&profil=S&modus=seite&stufe=2', x => x.data.braucht === 'sin' && x.data.ziel === 'a' && Math.abs(x.data.winkel - 45) > 8); d = t.data;
  await type(page, Math.round(d.s.b * 10) / 10);
  eq(await errs(page), ['SIN_COS_VERWECHSELT'], 'sin und cos verwechselt');

  section('4 Winkel');
  t = await seek(page, '?embed=1&profil=S&modus=winkel&stufe=2', x => x.data.degs < 25 && x.data.degs > 12);
  ok(await imBild(page), 'flaches Dreieck: Beschriftung vollständig');
  if (full) await shotAll(page, 'winkel');
  await type(page, 90 - t.solution);
  eq(await errs(page), ['WINKEL_VERWECHSELT'], 'anderer spitzer Winkel');
  await type(page, t.solution);
  ok((await bubble(page)).startsWith('Richtig.'), 'richtig');
  eq(page.errors, [], 'keine Fehler in der Konsole');

  section('Beispiel und Handy');
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(URL0 + '?modus=seite&stufe=2&lock=1&embed=1&profil=F&beispiel=1&leise=1&seed=3');
  eq(await page.locator('.stage.is-example').count(), 1, 'Beispiel vor der ersten Aufgabe');
  await page.locator('.bubble-actions .btn').click();
  ok(await imBild(page), 'Handy: Beschriftung vollständig');
  eq(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'Handy: kein seitlicher Überlauf');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}

main('s15_trigonometrie', run);
