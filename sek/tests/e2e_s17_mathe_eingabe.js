/* E2E-Test für S17 Mathe-Eingabe (MathLive): node tests/e2e_s17_mathe_eingabe.js [--shots] [--webkit]
   Prüft beide Modi (Formel abtippen mit kanonischem LaTeX, Gleichung im MathField lösen),
   falsche Eingaben, das Layout und dass kein Netzverkehr entsteht. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's17_mathe_eingabe.html');
groups.push(['.round .coach', '.prompt-row'], ['.s17-formel', '.mf-box', '.mathtasten', '.prompt-row']);

const task = page => page.evaluate(() => { const t = LA.shell.task; return { solution: JSON.parse(JSON.stringify(t.solution)), data: JSON.parse(JSON.stringify(t.data)) }; });
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const isOk = s => /^Richtig\b/.test(s);
const start = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click(); };
const seek = async (page, q, pred) => { for (let seed = 1; seed <= 300; seed++) { await start(page, q + '&seed=' + seed); const t = await task(page); if (pred(t)) return t; } throw new Error('Aufgabe nicht gefunden'); };
const wert = page => page.evaluate(() => document.querySelector('.entry math-field').value);
/** MathLive ist erst kurz nach dem Einfügen bereit (unter 100 ms); vorher getippte Zeichen gingen verloren */
const bereit = page => page.waitForFunction(() => document.activeElement.tagName === 'MATH-FIELD');
const typeMf = async (page, text) => { await page.locator('.entry math-field').click(); await bereit(page); await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace'); await page.keyboard.type(text); await page.locator('.mt-ok').click(); };
const taste = async (page, ...namen) => { for (const n of namen) await page.locator('.mt-key[data-taste="' + n + '"]').click(); };

async function run(browser, name) {
  const full = name === 'Chromium';
  const ctx = await newContext(browser);
  const page = await newPage(ctx);

  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').allTextContents(), ['Formel abtippen', 'Gleichung lösen (Eingabe im MathField)'], 'zwei Modi');
  if (full) await shotAll(page, 'start');

  section('1 abschreiben: Formel ins MathField tippen');
  const t = await seek(page, '?embed=1&profil=S&modus=abschreiben&stufe=1', x => /^[0-9]+[+*-][0-9]+$/.test(x.data.latex.replace(/\\cdot/g, '*')));
  eq(await page.locator('.entry math-field').count(), 1, 'Formelfeld sichtbar');
  ok(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('20px KaTeX_Main') && [...document.fonts].some(f => /KaTeX_Main/.test(f.family) && f.status === 'loaded'); }), 'eingebettete Formelschrift geladen');
  await typeMf(page, '1');
  eq(await errs(page), ['WRONG'], 'falsche Formel → WRONG');
  const typeText = t.data.latex.replace(/\\cdot/g, '*');       // z. B. 2\cdot5 -> 2*5
  await typeMf(page, typeText);
  ok(isOk(await bubble(page)), 'abgetippte Formel kanonisch richtig');
  if (full) await shotAll(page, 'abschreiben');

  section('Formeln tippen: echte Tastatur');
  const frei = async () => { await start(page, '?embed=1&profil=S&modus=abschreiben&stufe=2&seed=1'); await page.locator('.entry math-field').click(); await bereit(page); };
  for (const [text, soll] of [['x^2+1', 'x^2+1'], ['(x-3)^2(x+6)', '\\left(x-3\\right)^2\\left(x+6\\right)'], ['xx', 'xx'], ['0,5x', '0{,}5x'], ['2*x', '2\\cdot x']]) {
    await frei();
    await page.keyboard.type(text);
    eq(await wert(page), soll, 'getippt: ' + text);
  }
  if (full) {      // „^“ als Tottaste (deutsche Tastatur): das Zeichen kommt als Komposition an
    const cdp = await ctx.newCDPSession(page);
    for (const ein of ['^2', '²']) {
      await frei();
      await page.keyboard.type('x');
      await cdp.send('Input.imeSetComposition', { text: '^', selectionStart: 1, selectionEnd: 1 });
      await page.waitForTimeout(60);
      await cdp.send('Input.insertText', { text: ein });
      await page.waitForTimeout(60);
      await page.keyboard.type('+1');
      eq(await page.evaluate(() => LA.mathfield.canon(document.querySelector('.entry math-field').value)), 'x^{2}+1', 'Tottaste ^ liefert ' + ein);
    }
  }

  section('Formeln tippen: Bildschirmtastatur');
  await frei();
  await taste(page, '3', 'bruch', '4', 'rechts', 'x', 'quadrat', 'minus', '3', 'x');
  eq(await page.evaluate(() => LA.mathfield.canon(document.querySelector('.entry math-field').value)), '\\frac{3}{4}x^{2}-3x', 'Bruch, Hochzahl und Pfeil');
  if (full) await shotAll(page, 'formel');
  await frei();
  await taste(page, 'wurzel', 'del');
  await page.locator('.mt-ok').click();
  eq(await errs(page), [], 'leeres Feld wird nicht abgeschickt');

  section('2 loesen: Lösung in die Lücke eingeben');
  const t2 = await seek(page, '?embed=1&profil=S&modus=loesen&stufe=1', x => /^[0-9]+x[+-][0-9]+=[0-9]+$/.test(x.data.latex));
  const m = /^(\d+)x([+-])(\d+)=(\d+)$/.exec(t2.data.latex);
  const aa = parseInt(m[1], 10), bb = (m[2] === '-' ? -1 : 1) * parseInt(m[3], 10), cc = parseInt(m[4], 10);
  const x = (cc - bb) / aa;
  await bereit(page);      // Lücke ist ohne Antippen bereit
  await page.keyboard.type(String(x + 1));
  await page.locator('.entry math-field').click();
  await taste(page, 'del', '9', 'del', ...String(x + 1).slice(-1));      // Antippen setzt den Cursor ans Ende der Lücke
  await page.keyboard.press('Enter');
  eq((await errs(page)).length, 1, 'falsche Lösung → Fehler gezählt');
  await taste(page, ...String(x));      // der falsche Inhalt ist markiert und wird ersetzt
  if (full) await shotAll(page, 'loesen');
  await page.locator('.mt-ok').click();
  ok(isOk(await bubble(page)), 'richtige Lösung → richtig');

  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}

main('s17_mathe_eingabe', run);
