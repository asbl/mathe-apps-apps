/* E2E-Test für S19 Gleichungen umformen: node tests/e2e_s19_gleichungen_umformen.js [--shots]
   Prüft Ziehen (Maus und Finger), Antippen, Tastatur, falsche Entscheidungen, Hilfe, Rückgängig und das Handy-Layout. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's19_gleichungen_umformen.html');
const Q = '?embed=1&profil=S&leise=1&lock=1';

const start = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click(); await page.waitForSelector('.gu-term'); };
/** feste Gleichung statt einer zufälligen, damit die Schritte lesbar bleiben */
const stelle = (page, l, r, x) => page.evaluate(([L, R, X]) => {
  const m = LA.shell.mode, alt = m.generate;
  m.generate = (...a) => { const t = alt(...a), mk = (ts, o) => ts.map((k, i) => ({ id: o + i, k: parseInt(k, 10), x: /x/.test(k) })); t.data.eq = { l: mk(L, 1), r: mk(R, 5) }; t.data.x = X; t.solution = { x: X }; t.data.start = t.key = LA.app.kern.text(t.data.eq); t.data.probe = 'siehe Aufgabentest'; t.hints[1].text = LA.t('s19.h2', { x: String(X).replace('-', '−') }); return t; };
  LA.shell.startRound(LA.shell.round.modeId, LA.shell.round.level); m.generate = alt;
}, [l, r, x]);
const gl = page => page.locator('.gu-eq').evaluate(e => e.getAttribute('aria-label').replace('Gleichung: ', '').replace(/\u00a0/g, ' '));
const term = (page, t) => page.locator('.gu-term', { hasText: new RegExp('^' + t.replace(/[+]/g, '\\+').replace(/ /g, '\\s') + '$') }).first();
const knopf = (page, t) => page.locator('.gu-knoepfe .btn').filter({ hasText: t }).first();
const option = (page, t) => page.locator('.gu-option', { hasText: new RegExp('^' + t.replace(/[+()]/g, '\\$&').replace(/ /g, '\\s') + '$') });
const mitte = async loc => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
const ziehe = async (page, von, nach) => { const [a, b] = await mitte(von), [c, d] = await mitte(nach); await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move((a + c) / 2, b - 5, { steps: 4 }); await page.mouse.move(c, d, { steps: 6 }); await page.mouse.up(); };
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const letzter = page => page.evaluate(() => LA.shell.round.last);
const glatt = s => s.replace(/\u00a0/g, ' ');
const texte = async loc => (await loc.allTextContents()).map(glatt);
const bubble = async page => glatt(await page.locator('.bubble-text').textContent());
const info = async page => glatt(await page.locator('.gu-info').textContent());
const seite = (page, s) => page.locator('.gu-seite[data-seite="' + s + '"]');

async function run(browser) {
  let ctx = await newContext(browser), page = await newPage(ctx);

  section('Entdecken: mit der Maus ziehen');
  await start(page, Q + '&modus=entdecken&stufe=1&seed=1');
  await stelle(page, ['3x', '5'], ['14'], 3);
  await shotAll(page, 'entdecken_start');
  await ziehe(page, term(page, '+ 5'), seite(page, 'r'));
  eq(await gl(page), '3x = 14 − 5', '+ 5 wandert als − 5 hinüber');
  ok((await info(page)).includes('beiden Seiten − 5'), 'Begründung mit beiden Seiten');
  await ziehe(page, term(page, '− 5'), term(page, '14'));
  eq(await gl(page), '3x = 9', 'gleichartige Terme aufeinander gezogen');
  await term(page, '3x').click();
  await shotAll(page, 'entdecken_wahl');
  await knopf(page, 'Durch 3 teilen').click();
  eq(await gl(page), 'x = 3', 'geteilt');
  ok((await bubble(page)).startsWith('Richtig: x = 3'), 'gelöst');
  eq(await texte(page.locator('.gu-weg li')), ['3x + 5 = 14− 5', '3x = 14 − 5zusammenfassen', '3x = 9: 3'], 'Rechenweg');
  await shotAll(page, 'entdecken_fertig');
  eq((await letzter(page)).answer, ['x = 3'], 'Protokoll lesbar');

  section('Ziehen ohne Wirkung, ungleichartige Terme, Rückgängig');
  await stelle(page, ['3x', '5'], ['14'], 3);
  await ziehe(page, term(page, '+ 5'), term(page, '3x'));
  eq(await gl(page), '3x + 5 = 14', '3x und 5 bleiben stehen');
  ok((await info(page)).includes('passen nicht zusammen'), 'Hinweis');
  eq(await errs(page), [], 'zählt nicht als Fehler');
  const [mx, my] = await mitte(term(page, '14'));
  await page.mouse.move(mx, my); await page.mouse.down(); await page.mouse.move(mx + 15, my + 5, { steps: 3 }); await page.mouse.up();
  eq([await gl(page), await page.locator('.gu-term.is-sel').count()], ['3x + 5 = 14', 0], 'kurz gezogen: Term springt zurück, keine Auswahl');
  await ziehe(page, term(page, '3x'), seite(page, 'r'));
  eq(await gl(page), '5 = 14 − 3x', 'auch x darf hinüber');
  await page.locator('.gu-undo').click();
  eq([await gl(page), await page.locator('.gu-undo').isDisabled()], ['3x + 5 = 14', true], 'Schritt zurück');

  section('Üben: falsche Entscheidungen');
  await start(page, Q + '&modus=ueben&stufe=1&seed=1');
  await stelle(page, ['3x', '5'], ['14'], 3);
  await ziehe(page, term(page, '+ 5'), seite(page, 'r'));
  eq(await gl(page), '3x + 5 = 14', 'erst entscheiden, dann ändert sich die Gleichung');
  await shotAll(page, 'ueben_frage');
  await option(page, '+ 5').click();
  eq([await errs(page), await gl(page)], [['VORZEICHEN_SEITENWECHSEL'], '3x + 5 = 14'], 'Vorzeichenfehler gemeldet, Gleichung bleibt');
  ok((await bubble(page)).includes('auf beiden Seiten − 5'), 'Tipp nennt die Umkehrung');
  eq(await page.locator('.erk-why').count(), 1, 'Knopf zur Erklärung');
  await shotAll(page, 'ueben_fehler');
  await ziehe(page, term(page, '+ 5'), seite(page, 'r'));
  await option(page, '− 5').click();
  await ziehe(page, term(page, '14'), term(page, '− 5'));
  await option(page, '9').click();
  await term(page, '3x').click(); await knopf(page, 'Durch 3 teilen').click();
  await shotAll(page, 'ueben_teilen');
  await option(page, 'x = 9 − 3').click();
  eq(await errs(page), ['VORZEICHEN_SEITENWECHSEL', 'STRICH_STATT_TEILEN'], 'zweiter Fehler');
  eq(await page.locator('.gu-term.is-tipp').count(), 1, 'Hilfe 1 markiert den nächsten Term');
  await term(page, '3x').click(); await knopf(page, 'Durch 3 teilen').click();
  await option(page, 'x = 9 : 3').click();
  const e1 = await letzter(page);
  eq([e1.ok, e1.err], [true, ['VORZEICHEN_SEITENWECHSEL', 'STRICH_STATT_TEILEN']], 'gelöst, Fehlertypen im Protokoll');

  section('Üben: x auf beiden Seiten, nur mit der Tastatur');
  await stelle(page, ['5x', '-3'], ['2x', '-12'], -3);
  const taste = async loc => { await loc.focus(); await page.keyboard.press('Enter'); };
  await taste(term(page, '2x')); await taste(knopf(page, 'Auf die andere Seite')); await taste(option(page, '− 2x'));
  eq(await gl(page), '5x − 3 − 2x = −12', '2x auf der linken Seite');
  await taste(term(page, '5x')); await taste(knopf(page, 'zusammenfassen')); await shotAll(page, 'ueben_fassen'); await taste(option(page, '3x'));
  eq(await gl(page), '3x − 3 = −12', '3x');
  await taste(term(page, '− 3')); await taste(knopf(page, 'Auf die andere Seite')); await taste(option(page, '+ 3'));
  await taste(term(page, '−12')); await taste(knopf(page, 'zusammenfassen')); await taste(option(page, '−9'));
  await taste(term(page, '3x')); await taste(knopf(page, 'Durch 3 teilen')); await taste(option(page, 'x = −9 : 3'));
  eq([await gl(page), (await letzter(page)).err], ['x = −3', []], 'ohne Fehler gelöst');

  section('Hilfe und drei Fehler: Rechenweg');
  await stelle(page, ['-3x', '5'], ['-7'], 4);
  await page.evaluate(() => LA.shell.react(LA.shell.round.help()));
  eq((await texte(page.locator('.gu-term.is-tipp')))[0], '+ 5', 'Hilfe 1: + 5 markiert');
  await page.evaluate(() => LA.shell.react(LA.shell.round.help()));
  eq(await texte(page.locator('.gu-weg li')), ['−3x + 5 = −7− 5', '−3x = −7 − 5zusammenfassen', '−3x = −12: (−3)', 'x = 4'], 'Hilfe 2: ganzer Rechenweg');
  await shotAll(page, 'loesung');
  await stelle(page, ['3x', '5'], ['14'], 3);
  for (let i = 0; i < 3; i++) { await term(page, '+ 5').click(); await knopf(page, 'Auf die andere Seite').click(); await option(page, '+ 5').click(); }
  eq([(await letzter(page)).ok, await page.locator('.gu-weg li').count()], [false, 4], 'nach drei Fehlern: Lösung');

  section('Zufallsaufgaben aller Stufen und Lernwege bis zum Ende');
  for (const lp of ['F', 'S', 'Fuchs']) for (const st of [1, 2, 3]) {
    await start(page, '?embed=1&leise=1&lock=1&profil=' + lp + '&modus=entdecken&stufe=' + st + '&seed=' + st);
    for (let i = 0; i < 12 && !(await letzter(page)); i++) {
      const z = await page.evaluate(() => { const ts = [...document.querySelectorAll('.gu-seite')].map(s => [...s.querySelectorAll('.gu-term')].map(b => { const m = b.textContent.replace(/\s/g, '').replace('−', '-').replace('+', ''), x = m.endsWith('x'), n = m.replace('x', ''); return { id: +b.dataset.id, x, k: n === '' ? 1 : n === '-' ? -1 : +n }; })); const s = LA.app.kern.naechster({ l: ts[0], r: ts[1] }); return { art: s.art, a: s.a.id }; });
      await page.locator('.gu-term[data-id="' + z.a + '"]').click();
      await knopf(page, { wechsel: 'Auf die andere Seite', fassen: 'zusammenfassen', teilen: 'Durch' }[z.art]).click();
    }
    eq((await letzter(page) || {}).ok, true, lp + ' Stufe ' + st);
  }
  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();

  section('Handy: mit dem Finger ziehen');
  ctx = await newContext(browser, { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  page = await newPage(ctx);
  await start(page, Q + '&modus=ueben&stufe=3&seed=1');
  await stelle(page, ['-9x', '-20'], ['-8x', '-19'], -1);
  const cdp = await ctx.newCDPSession(page), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const [ax, ay] = await mitte(term(page, '− 20')), [bx, by] = await mitte(seite(page, 'r'));
  await t('touchStart', ax, ay); for (let i = 1; i <= 8; i++) { await t('touchMove', ax + (bx - ax) * i / 8, ay + (by - ay) * i / 8); await page.waitForTimeout(16); }
  eq(await page.locator('.gu-seite.is-ziel').count(), 1, 'Zielseite ist beim Ziehen markiert');
  await page.waitForTimeout(200); await t('touchEnd');      // Tempo wie in echt: nach einer Geste ohne Dauer verschluckt Chromium das nächste Antippen
  eq(await texte(page.locator('.gu-option')), ['+ 20', '− 20'], 'Frage nach dem Ziehen mit dem Finger');
  ok(await page.evaluate(() => [...document.querySelectorAll('.gu-option,.gu-ab,.gu-term')].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; })), 'alles im Bild');
  if (process.argv.includes('--shots')) await page.screenshot({ path: path.join(__dirname, 'screenshots', 's19_gleichungen_umformen', 'handy_frage.png') });
  await option(page, '+ 20').tap();
  await term(page, '−8x').tap(); await knopf(page, 'Auf die andere Seite').tap(); await option(page, '+ 8x').tap();
  ok(await page.evaluate(() => [...document.querySelectorAll('.gu-term')].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }) && document.documentElement.scrollWidth <= innerWidth), 'lange Gleichung passt aufs Handy');
  if (process.argv.includes('--shots')) await page.screenshot({ path: path.join(__dirname, 'screenshots', 's19_gleichungen_umformen', 'handy_lang.png') });
  eq(page.errors, [], 'keine Fehler in der Konsole');
  await ctx.close();
}

main('s19_gleichungen_umformen', run);
