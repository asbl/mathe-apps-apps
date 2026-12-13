/* E2E-Test für C11 Potenzen, Wurzeln und Gleichungen: node tests/e2e_c11_potenzrechnung.js [--shots] [--webkit]
   Prüft alle sechs Übungen: typischer Fehler → Fehlertyp, richtige Wahl → Lob, Regelkarte als Hilfe, Formelsatz, Layout. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main, groups } = require('./e2e_lib.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 'c11_potenzrechnung.html');
groups.push(['.round .coach', '.prompt-row'], ['.c11-term', '.c11-rule']);

const task = page => page.evaluate(() => { const t = LA.shell.task; return { solution: t.solution, data: JSON.parse(JSON.stringify(t.data)), hints: t.hints.map(h => h.text) }; });
const errs = page => page.evaluate(() => LA.shell.round.st.err);
const bubble = page => page.locator('.bubble-text').textContent();
const pick = (page, label) => page.evaluate(l => [...document.querySelectorAll('.choice')].find(b => b.textContent === l).click(), label);
const start = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').click(); };
const seek = async (page, q, pred) => { for (let seed = 1; seed <= 300; seed++) { await start(page, q + '&seed=' + seed); const t = await task(page); if (pred(t)) return t; } throw new Error('Aufgabe nicht gefunden'); };
const coded = (t, code) => Object.keys(t.data.codes).find(l => t.data.codes[l] === code);

async function run(browser, name) {
  const full = name === 'Chromium';
  const ctx = await newContext(browser);
  const page = await newPage(ctx);
  let t;

  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').allTextContents(), ['Potenzregeln', 'Negative Exponenten und a⁰', 'Terme vereinfachen', 'Wissenschaftliche Schreibweise', 'Wurzeln und rationale Exponenten', 'Potenzgleichungen'], 'sechs Übungen');
  if (full) await shotAll(page, 'start');

  const cases = [
    ['regeln', 1, 'EXP_MULTIPLIZIERT'], ['regeln', 2, 'SUMME_ALS_PRODUKT'], ['negativ', 1, 'NEG_EXP_ALS_MINUS'], ['negativ', 2, 'KEHRWERT_FEHLT'],
    ['vereinfachen', 1, 'FAKTOR_NICHT_POTENZIERT'], ['vereinfachen', 2, 'NEG_EXP_FALSCH'], ['zehner', 1, 'ZEHNER_VORZEICHEN'], ['zehner', 2, 'NICHT_NORMIERT'],
    ['wurzel', 1, 'ZAEHLER_VERGESSEN'], ['wurzel', 2, 'BASEN_ADDIERT'], ['gleichung', 1, 'MINUS_LOESUNG_FEHLT'], ['gleichung', 2, 'PLUSMINUS_UNGERADE']
  ];
  for (const [modus, stufe, code] of cases) {
    section(`${modus} Stufe ${stufe}: ${code}`);
    t = await seek(page, `?embed=1&profil=S&modus=${modus}&stufe=${stufe}`, x => !!coded(x, code));
    eq(await page.locator('.choice').count(), 4, 'vier Auswahlen');
    eq(await page.locator('.c11-rule').isVisible(), false, 'Regelkarte erst mit Hilfe');
    await pick(page, coded(t, code));
    eq(await errs(page), [code], 'typischer Fehler wird erkannt');
    eq(await bubble(page), await page.evaluate(c => LA.t('c11.tip.' + c), code), 'konkreter Tipp zum Fehler');
    const other = Object.keys(t.data.codes).find(l => l !== coded(t, code)) || t.data.wrongs.find(l => l !== coded(t, code));
    await pick(page, other);
    eq(await bubble(page), t.hints[0], 'zweiter Fehler: Hilfe 1');
    eq(await page.locator('.c11-rule').isVisible(), true, 'Regelkarte sichtbar');
    if (full && stufe === 1) await shotAll(page, modus + '_hilfe');
    await pick(page, t.solution);
    ok((await bubble(page)).startsWith('Richtig.'), 'richtig');
  }

  section('Formelsatz');
  await seek(page, '?embed=1&profil=S&modus=wurzel&stufe=1', x => /\//.test(x.data.show));
  eq(await page.locator('.c11-term .mt-sup').count() >= 1, true, 'Bruch im Exponenten hochgestellt');
  if (full) await shotAll(page, 'wurzel');
  await seek(page, '?embed=1&profil=S&modus=negativ&stufe=2', x => /\\f/.test(x.data.show));
  eq(await page.locator('.c11-term .mt-frac').count(), 1, 'Bruch gesetzt');
  if (full) await shotAll(page, 'bruch');
  await seek(page, '?embed=1&profil=S&modus=wurzel&stufe=2', x => /\\r/.test(x.data.show));
  eq(await page.locator('.c11-term .mt-root').count(), 2, 'Wurzeln gesetzt');
  if (full) await shotAll(page, 'wurzelgesetz');
  eq(page.errors, [], 'keine Fehler in der Konsole');

  section('Erklärungen');
  const view = () => page.evaluate(() => { const v = LA.erklaerung.view; return v && { id: v.id, i: v.i, n: v.n, step: v.step && v.step.id }; });
  await page.goto(URL0 + '?embed=1&profil=S&leise=1');
  await page.locator('.erk-home').click();
  eq((await page.locator('.erk-open').allTextContents()).length, 3, 'Startbildschirm: Knopf „Erklärungen“ bietet drei Erklärungen an');
  await page.locator('.erk-open[data-erk="regeln"]').click();
  eq(await view(), { id: 'regeln', i: 0, n: 5, step: 'start' }, '„Potenzregeln“ geöffnet, Schritt 1 von 5');
  await page.locator('.erk-next').click();
  eq([(await view()).step, await page.locator('.erk-opt').allTextContents()], ['add', ['multiplizieren', 'addieren', 'gar nichts']], 'Schritt 2: Frage zu den Exponenten');
  await page.locator('.erk-opt', { hasText: 'addieren' }).click();
  eq(await page.locator('.erk-fb.is-ok').count(), 1, 'richtige Antwort: „Genau“');
  await page.locator('.erk-dot').nth(4).click();
  eq([(await view()).step, await page.locator('.erk .c11-line').count()], ['merke', 3], 'letzter Schritt: drei Merke-Regeln im Material');
  await page.locator('.erk-close').click();
  await page.goto(URL0 + '?embed=1&profil=S&leise=1&erklaerung=negativ&schritt=3');
  await page.waitForSelector('.erk');
  eq(await view(), { id: 'negativ', i: 2, n: 5, step: 'kehrwert' }, 'per URL: „negativ“, Schritt 3 (Kehrwert)');
  await page.locator('.erk-close').click();
  t = await seek(page, '?embed=1&profil=S&modus=regeln&stufe=1&leise=1', x => !!coded(x, 'EXP_ADDIERT'));
  await pick(page, coded(t, 'EXP_ADDIERT'));
  const why = page.locator('.bubble-row .erk-why', { hasText: 'Erklärung ansehen' });
  eq(await why.count(), 1, 'Fehler EXP_ADDIERT: Knopf „Erklärung ansehen“ in der Rückmeldung');
  await why.click();
  eq(await view(), { id: 'regeln', i: 1, n: 5, step: 'add' }, 'öffnet „Potenzregeln“ am Addier-Schritt');
  await page.locator('.erk-close').click();
  eq(page.errors, [], 'keine Fehler in der Konsole');

  section('Handy');
  await page.setViewportSize({ width: 390, height: 780 });
  await start(page, '?modus=vereinfachen&stufe=2&lock=1&embed=1&seed=5');
  eq(await page.evaluate(() => { const c = [...document.querySelectorAll('.choice')].map(b => b.getBoundingClientRect()); return c.every(r => r.bottom <= innerHeight && r.right <= innerWidth); }), true, 'Handy: Auswahlen im Bild');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
}

main('c11_potenzrechnung', run);
