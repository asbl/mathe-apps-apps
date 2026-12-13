/* E2E-Test für C8 Punktefeld: node tests/e2e_c8_punktefeld.js [--shots] [--webkit]
   Prüft echtes Ziehen (Maus) und Knöpfe, Rechenzeilen passend zum Feld, Hinweis ohne Linie, Fehlertypen,
   Hilfe stellt das Feld ein, Wahl des Rechenwegs, Layout in vier Formaten. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 'c8_punktefeld.html');
groups.push(['.round .coach', '.prompt-row'], ['.pf-field', '.pf-tools'], ['.pf-tools', '.pf-calc']);

const task = page => page.evaluate(() => { const t = LA.shell.task; return { key: t.key, solution: JSON.parse(JSON.stringify(t.solution)), data: JSON.parse(JSON.stringify(t.data)), hints: t.hints.map(h => h.text) }; });
const field = page => page.evaluate(() => LA.app.field);
const keys = async (page, n) => { for (const d of String(n)) await page.locator('.np-key', { hasText: new RegExp('^' + d + '$') }).click(); };
const fill = async (page, vals) => { for (let i = 0; i < vals.length; i++) { await page.locator('.slot').nth(i).click(); await keys(page, vals[i]); } await page.locator('.np-ok').click(); };
const type = async (page, n) => { await keys(page, n); await page.locator('.np-ok').click(); };
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const terms = page => page.locator('.pf-term').allTextContents();
const start = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click(); };
const seek = async (page, q, pred) => { for (let seed = 1; seed <= 300; seed++) { await start(page, q + '&seed=' + seed); const t = await task(page); if (pred(t)) return t; } throw new Error('Aufgabe nicht gefunden'); };
/** Maus auf die Spaltengrenze b ziehen (echte Zeigerereignisse) */
async function dragTo(page, b, fromB) {
  const pos = await page.evaluate(([b, f]) => {
    const svg = document.querySelector('.pf-field'), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = r.width / vb.width;
    return { x0: r.left + LA.app.bound(f) * k, x1: r.left + LA.app.bound(b) * k, y: r.top + r.height / 2 };
  }, [b, fromB]);
  await page.mouse.move(pos.x0, pos.y); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(pos.x0 + (pos.x1 - pos.x0) * i / 6, pos.y);
  await page.mouse.up();
}

async function run(browser, name) {
  const full = name === 'Chromium';
  const ctx = await newContext(browser);
  const page = await newPage(ctx);
  let t, d;

  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').allTextContents(), ['Zerlegen', 'Ergänzen', 'Zerlegen oder ergänzen?'], 'drei Übungen');
  if (full) await shotAll(page, 'start');

  section('1 Zerlegen');
  t = await seek(page, '?embed=1&profil=S&modus=zerlegen&stufe=1', x => x.data.a === 9 || x.data.n === 18);
  d = t.data;
  eq(await terms(page), [`${d.a} · ? =`, `${d.a} · ? =`, `${d.a} · ${d.n} =`], 'ohne Linie: Fragezeichen');
  await fill(page, [1, 1, 1]);
  eq([await page.locator('.pf-note').textContent(), await errs(page)], ['Zerlege zuerst das Feld: Ziehe die Linie zwischen die Spalten.', []], 'ohne Linie: Hinweis, kein Fehlversuch');
  await dragTo(page, 10, 3);
  eq((await field(page)).cut, 10, 'Ziehen mit der Maus rastet nach 10 Spalten ein');
  eq(await terms(page), [`${d.a} · 10 =`, `${d.a} · ${d.n - 10} =`, `${d.a} · ${d.n} =`], 'Rechenzeilen lesen die Linie');
  eq(await page.locator('.pf-labels text').allTextContents(), ['10', String(d.n - 10)], 'Beschriftung über dem Feld');
  if (full) await shotAll(page, 'zerlegen_linie');
  await page.locator('.pf-btn[aria-label="Linie − 1"]').click();
  eq((await field(page)).cut, 9, 'Knopf − 1');
  await page.locator('.pf-field').focus(); await page.keyboard.press('ArrowRight');
  eq((await field(page)).cut, 10, 'Pfeiltaste nach rechts');
  await fill(page, [d.a * 10, d.n - 10, d.a * 10 + d.n - 10]);
  eq([await errs(page)], [['TEILPRODUKT_FEHLT']], 'Einer nicht multipliziert → TEILPRODUKT_FEHLT');
  ok((await bubble(page)).startsWith('Rechne beide Teile mal'), 'schon beim ersten Fehler eine konkrete Rückmeldung statt „Schau noch einmal“');
  await fill(page, [d.a * 10, d.n - 10, d.a * 10 + d.n - 10]);
  eq([await bubble(page), (await field(page)).cut], [t.hints[0], d.t], 'Hilfe 1 nennt die Zerlegung und stellt die Linie');
  await fill(page, [d.pt, d.pe, d.p]);
  ok((await bubble(page)).startsWith('Richtig und geschickt zerlegt'), 'richtig, Zehner-Zerlegung gelobt');
  eq(await page.locator('.pf-tools').isHidden(), true, 'nach Richtig: Knöpfe weg');
  if (full) await shotAll(page, 'zerlegen_richtig');
  eq(page.errors, [], 'keine Fehler in der Konsole');

  section('2 Ergänzen');
  t = await seek(page, '?embed=1&profil=S&modus=ergaenzen&stufe=1', x => x.data.n === 18);
  d = t.data;
  await dragTo(page, d.m, d.n);
  eq([(await field(page)).ext, (await field(page)).m], [2, 20], 'Rand bis 20 gezogen');
  eq(await terms(page), [`${d.a} · 20 =`, `zu viel: ${d.a} · 2 =`, `${d.a} · 18 =`], 'Rechenzeilen der Nachbaraufgabe');
  eq(await page.locator('.pf-dot.pf-more').count(), 2 * d.a, 'zwei Spalten „zu viel“ hervorgehoben');
  if (full) await shotAll(page, 'ergaenzen');
  await fill(page, [d.pm, 2, d.pm - 2]);
  eq(await errs(page), ['NUR_SPALTEN_ABGEZOGEN'], 'nur 2 abgezogen → NUR_SPALTEN_ABGEZOGEN (Diagnosebogen 2 d)');
  ok((await bubble(page)).includes('Spalten mit je'), 'Rückmeldung nennt, was zu viel ist (Spalten mit je … Punkten)');
  await fill(page, [d.pm, d.pk, d.pm + d.pk]);
  eq((await errs(page)).slice(-1), ['PLUS_STATT_MINUS'], 'addiert statt abgezogen');
  await fill(page, [d.pm, d.pk, d.p]);
  ok((await bubble(page)).startsWith('Richtig.'), 'richtig');
  eq(page.errors, [], 'keine Fehler in der Konsole');

  section('3 Zerlegen oder ergänzen?');
  t = await seek(page, '?embed=1&profil=S&modus=waehlen&stufe=2', x => x.data.best === 'ergaenzen');
  d = t.data;
  await page.locator('.pf-btn[aria-label="Feld + 1"]').click();
  eq((await field(page)).ext, 1, 'Feld + 1');
  await page.locator('.pf-btn[aria-label="Linie + 10"]').click();
  eq([(await field(page)).cut, (await field(page)).ext], [10, 0], 'Linie und Ergänzen schließen sich aus');
  await dragTo(page, d.m, d.n);
  eq([(await field(page)).cut, (await field(page)).ext], [0, d.k], 'Ziehen am rechten Rand ergänzt');
  await type(page, d.p);
  ok((await bubble(page)).startsWith('Richtig. Du hast ergänzt'), 'Lob nennt den Weg');
  eq(await page.evaluate(() => LA.shell.round.entries.slice(-1)[0].obs), ['WEG_ERGAENZT'], 'Weg im Protokoll');
  if (full) await shotAll(page, 'waehlen');
  eq(page.errors, [], 'keine Fehler in der Konsole');

  section('Erklärungen');
  const view = () => page.evaluate(() => { const v = LA.erklaerung.view; return v && { id: v.id, i: v.i, n: v.n, step: v.step.id }; });
  const filled = () => page.locator('.erk .pf-row:not([hidden]) .pf-filled').allTextContents();
  await page.goto(URL0 + '?embed=1&profil=S&leise=1');
  await page.locator('.erk-home').click();
  eq(await page.locator('.erk-open').allTextContents(), ['Zerlegen: Warum rechne ich beide Teile mal?', 'Ergänzen: Warum ziehe ich ganze Spalten ab?'], 'Startbildschirm: Knopf „Erklärungen“ bietet beide an');
  await page.locator('.erk-open[data-erk="ergaenzen"]').click();
  eq(await view(), { id: 'ergaenzen', i: 0, n: 7, step: 'start' }, 'Erklärung „Ergänzen“ geöffnet, Schritt 1 von 7');
  eq([await page.locator('.erk-prev').isDisabled(), await filled()], [true, []], 'Schritt 1: Zurück gesperrt, noch keine Rechnung');
  await page.locator('.erk-next').click();
  eq([(await view()).step, await page.locator('.erk .pf-dot.pf-more').count(), await filled()], ['nachbar', 18, ['180']], 'Schritt 2: Feld auf 20 ergänzt, 9 · 20 = 180');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  eq([(await view()).step, await page.locator('.erk-opt').allTextContents(), await page.locator('.erk .pf-gone').count()], ['falle', ['0', '16', '18'], 0],
    'Pfeiltasten; Falle: erst die Frage (Vorhersage), das Feld zeigt noch den Zustand davor');
  if (full) await shotAll(page, 'erklaerung_frage');
  await page.locator('.erk-opt', { hasText: '0' }).first().click();
  eq([await page.locator('.erk-fb.is-no').count(), await page.locator('.erk-opt').count(), await page.locator('.erk .pf-gone').count(), await page.locator('.erk .pf-more:not(.pf-gone)').count()], [1, 0, 2, 16],
    'falsche Antwort: Rückmeldung „Nicht ganz“, Auflösung: 2 Punkte weg, 16 bleiben zu viel');
  if (full) await shotAll(page, 'erklaerung_falle');
  await page.locator('.erk-next').click();
  eq([await page.locator('.erk .pf-gone').count(), await filled()], [18, ['180', '18']], 'Schritt 5: zwei ganze Spalten (9 · 2 = 18) weg');
  await page.keyboard.press('ArrowLeft');
  eq([(await view()).step, await page.locator('.erk .pf-gone').count(), await filled(), await page.locator('.erk-opt').count()], ['falle', 2, ['180'], 0], 'Zurückblättern stellt den Schritt wieder her, beantwortete Frage bleibt gelöst');
  await page.locator('.erk-dot').nth(6).click();
  eq([(await view()).step, await filled(), await page.locator('.erk-next').textContent()], ['merke', ['180', '18', '162'], 'Jetzt selbst üben'], 'letzter Schritt: ganze Rechnung, „Jetzt selbst üben“');
  await page.locator('.erk-next').click();
  eq([await page.locator('.erk').count(), await page.evaluate(() => LA.shell.round && LA.shell.round.modeId)], [0, 'ergaenzen'], '„Jetzt selbst üben“ startet die Übung Ergänzen');
  eq(page.errors, [], 'keine Fehler in der Konsole');

  t = await seek(page, '?embed=1&profil=S&modus=ergaenzen&stufe=1&leise=1', x => x.data.n === 18);
  d = t.data;
  await dragTo(page, d.m, d.n);
  await fill(page, [d.pm, 2, d.pm - 2]);
  const why = page.locator('.bubble-row .erk-why', { hasText: 'Erklärung ansehen' });
  eq(await why.count(), 1, 'Fehler NUR_SPALTEN_ABGEZOGEN: Knopf „Erklärung ansehen“ bei der Rückmeldung');
  if (full) await shotAll(page, 'erklaerung_knopf');
  await why.click();
  eq([(await view()).id, (await view()).step, await page.locator('.erk-next').isVisible()], ['ergaenzen', 'falle', true], 'Erklärung beginnt beim passenden Schritt (Falle)');
  await page.locator('.erk-dot').nth(6).click();
  eq(await page.locator('.erk-next').textContent(), 'Zurück zur Aufgabe', 'in der Aufgabe: letzter Knopf führt zurück');
  await page.keyboard.press('Escape');
  eq([await page.locator('.erk').count(), (await task(page)).key, (await field(page)).ext], [0, t.key, d.k], 'Esc schließt; Aufgabe und Feld sind unverändert');
  await page.locator('.pf-btn[aria-label="Feld − 1"]').click();
  eq((await field(page)).ext, d.k - 1, 'Feld bleibt bedienbar (Erklärung hat die Aufgabe nicht übernommen)');
  await page.locator('.pf-btn[aria-label="Feld + 1"]').click();
  await fill(page, [d.pm, d.pk, d.p]);
  ok((await bubble(page)).startsWith('Richtig.'), 'danach richtig gelöst');
  t = await seek(page, '?embed=1&profil=S&modus=zerlegen&stufe=1&leise=1', x => x.data.n % 10 > 1);
  d = t.data;
  await dragTo(page, 10, 3);
  await fill(page, [d.a * 10, d.n - 10, d.a * 10 + d.n - 10]);
  await page.locator('.bubble-row .erk-why', { hasText: 'Erklärung ansehen' }).click();
  eq([(await view()).id, (await view()).step, await page.locator('.erk .pf-pick').count()], ['zerlegen', 'falle', 8], 'Zerlegen, TEILPRODUKT_FEHLT: Erklärung zeigt die eine Reihe rechts');
  await page.locator('.erk-close').click();
  await page.goto(URL0 + '?embed=1&profil=S&leise=1&erklaerung=zerlegen&schritt=5');
  await page.waitForSelector('.erk');
  eq([(await view()).id, (await view()).step, await filled()], ['zerlegen', 'rechts', ['90', '72']], 'Link ?erklaerung=zerlegen&schritt=5 öffnet direkt');
  if (full) await shotAll(page, 'erklaerung_zerlegen');
  await page.locator('.erk-prev').click();
  eq([(await view()).step, await page.locator('.erk-opt').allTextContents(), await page.locator('.erk .pf-pick').count()], ['falle', ['1', '9', '10'], 0], 'Zerlegen: Frage vor der Falle, noch nichts markiert');
  await page.locator('.erk-opt', { hasText: /^9$/ }).click();
  eq([await page.locator('.erk-fb.is-ok').count(), await page.locator('.erk .pf-pick').count()], [1, 8], 'richtige Antwort: „Genau“, die eine Reihe rechts ist markiert');
  eq(await page.locator('.erk-say .mascot').count(), 1, 'Eule steht neben dem Erklärtext');
  eq(page.errors, [], 'keine Fehler in der Konsole');
  await page.goto(URL0 + '?embed=1&profil=S');

  section('Anfänger: Beispiel „So geht es“ und Handy');
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(URL0 + '?modus=zerlegen&stufe=1&lock=1&embed=1&profil=F&beispiel=1&leise=1&seed=3');
  eq(await page.locator('.stage.is-example').count(), 1, 'Beispiel vor der ersten Aufgabe');
  eq(await page.locator('.pf-filled').allTextContents().then(a => a.length), 3, 'Beispiel zeigt die Lösung in den drei Feldern');
  await page.locator('.bubble-actions .btn').click();
  eq(await page.locator('.stage.is-example').count(), 0, '„Jetzt du“ startet die erste Aufgabe');
  eq(await page.evaluate(() => { const o = document.querySelector('.np-ok').getBoundingClientRect(); return o.bottom <= innerHeight && o.width > 0; }), true, 'Handy: OK-Taste im Bild');
  eq(await page.evaluate(() => LA.shell.autoSpeak()), false, 'leise=1: keine automatische Sprachausgabe');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}

main('c8_punktefeld', run);
