/* node tests/e2e_s12_probe.js – Training (Hilfe, Fehler) und Probe (Navigation, Ändern, Abgeben, Auswertung, Ansehen, Meldung). */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main } = require('./e2e_lib.js');
const { bediene } = require('./uebung_e2e.js');
const URL0 = 'file://' + path.join(ROOT, 'dist', 's12_probe.html');
const foto = async (page, name) => { if (process.env.SHOT_DIR) { await page.waitForTimeout(300); await page.screenshot({ path: path.join(process.env.SHOT_DIR, `s12_${name}.png`) }); } };
const task = page => page.evaluate(() => { const t = LA.shell.round.task; return { key: t.key, typ: t.answerType, solution: t.solution, falsch: t.data.falsch, muster: t.quelle.modus === 'muster', liste: t.liste }; });
const gib = async (page, t, v) => {
  if (!t.muster) return bediene[t.typ](page, v);
  for (const i of v) await page.locator(`.sy-zelle[data-i="${i}"]`).click();
  await page.locator('.btn-go').click();
};

main('s12_probe', async browser => {
  const ctx = await newContext(browser), page = await newPage(ctx);
  section('Startbildschirm');
  await page.goto(URL0 + '?embed=1&profil=S');
  eq(await page.locator('.mode-title').allTextContents(), ['Training mit Hilfe', 'Probe ohne Hilfe'], 'zwei Übungen');

  for (const stufe of [1, 2, 3]) {
    section('Training Stufe ' + stufe);
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(`${URL0}?embed=1&profil=S&leise=1&modus=training&stufe=${stufe}&seed=3`);
    for (let i = 0; i < 8; i++) {
      await shotAll(page, `training ${stufe} Aufgabe ${i + 1}`);
      const t = await task(page);
      if (i === 0) { await page.evaluate(() => { LA.shell.onHelp(); LA.shell.onHelp(); }); await shotAll(page, `training ${stufe} Lösung`); await page.locator('.np-ok, .btn-go').last().click(); continue; }
      await gib(page, t, t.solution);
      eq(await page.evaluate(n => LA.shell.round.entries[n].ok, i), true, 'richtig: ' + t.key);
      await page.locator('.np-ok, .btn-go').last().click();
    }
    eq(await page.evaluate(() => LA.shell.round.task.rep), 1, 'Aufgabe mit Hilfe kommt noch einmal');

    section('Probe Stufe ' + stufe);
    await page.goto(`${URL0}?embed=1&profil=S&leise=1&modus=probe&stufe=${stufe}&seed=5`);
    await page.evaluate(() => { window.meldung = { task: [], round: [] }; LA.ext.register({ name: 'test', task: e => window.meldung.task.push(e), round: s => window.meldung.round.push(s) }); });
    eq(await page.locator('.pp-nr').count(), 8, 'acht Aufgaben');
    await foto(page, 'probe_' + stufe);
    let falschNr = 0;
    for (let i = 0; i < 7; i++) {
      await shotAll(page, `probe ${stufe} Aufgabe ${i + 1}`);
      const t = await task(page), f = t.falsch.find(x => x.c && !t.muster && t.typ !== 'mehrfach' && (typeof x.w !== 'number' || ((x.w >= 0 || t.typ === 'vz') && String(Math.abs(x.w)).length <= 6)) && (!t.liste || t.liste.includes(x.w)));
      if (!falschNr && f) { falschNr = i + 1; await gib(page, t, f.w); } else await gib(page, t, t.solution);
      eq(await page.locator('.pp-nr.is-da').count(), i + 1, 'gespeichert, ohne Rückmeldung');
      eq(await page.locator('.fb-ok, .fb-again').count(), 0, 'keine Bewertung während der Probe');
    }
    // zurück zur ersten Aufgabe: Antwort ist da und lässt sich ändern
    await page.locator('.pp-nr').first().click();
    ok((await page.locator('.pp-stand').textContent()).length > 10, 'gespeicherte Antwort wird genannt');
    await shotAll(page, `probe ${stufe} zurück`);
    await page.locator('.pp-abgeben').click();
    eq(await page.locator('.pp-stand').textContent(), 'Eine Aufgabe ist noch offen.', 'Nachfrage bei offenen Aufgaben');
    eq(await page.locator('.pp-liste').count(), 0, 'noch nicht abgegeben');
    await page.locator('.pp-abgeben').click();
    eq(await page.locator('.result-count').textContent(), '6 von 8 Aufgaben sind richtig. Du hast etwa eine Minute gebraucht.', 'Auswertung');
    eq([await page.locator('.pp-zeile.is-ok').count(), await page.locator('.pp-zeile.is-falsch').count(), await page.locator('.pp-zeile.is-offen').count()], [6, 1, 1], 'richtig, falsch, offen');
    eq(await page.evaluate(() => [window.meldung.task.length, window.meldung.task.filter(e => e.ok).length, window.meldung.round.length, window.meldung.round[0].correct, window.meldung.round[0].total]), [8, 6, 1, 6, 8], 'Meldung wie bei einer normalen Runde');
    ok(await page.evaluate(() => window.meldung.task.every(e => LA.data.manifest.competences.some(c => c.id === e.c) && e.err.every(x => x === 'SONST' || LA.data.manifest.errorCodes[x]))), 'Kompetenz und Fehlercode sind bekannt');
    ok(/^s\d+_\w+\.html\?modus=\w+&stufe=\d$/.test(await page.locator('.pp-zeile a').first().getAttribute('href')), 'Link zur passenden Übung');
    await shotAll(page, `probe ${stufe} Auswertung`); await foto(page, 'auswertung_' + stufe);
    for (let i = 0; i < 8; i++) {
      await page.locator('.pp-zeile button').nth(i).click();
      ok((await page.locator('.pp-weg').textContent()).length > 5, 'Lösungsweg zu Aufgabe ' + (i + 1));
      await shotAll(page, `probe ${stufe} Ansehen ${i + 1}`);
      if (i + 1 === falschNr) { ok((await page.locator('.pp-tipp').textContent()).length > 10, 'Rückmeldung zum Fehler'); await foto(page, 'ansehen_' + stufe); }
      await page.locator('.pp-seite .btn', { hasText: 'Zur Übersicht' }).click();
    }
    await page.locator('.result-actions .btn', { hasText: 'Neue Probe' }).click();
    eq(await page.locator('.pp-nr.is-da').count(), 0, 'neue Probe beginnt leer');

    section('Handy Stufe ' + stufe);
    await page.setViewportSize({ width: 390, height: 780 });
    await page.goto(`${URL0}?modus=probe&stufe=${stufe}&lock=1&embed=1&profil=F&beispiel=1&leise=1&seed=5`);
    const breit = () => page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1);
    for (let i = 0; i < 8; i++) { eq(await breit(), true, 'nicht breiter als der Bildschirm'); if (i === 1) await foto(page, 'handy_' + stufe); const t = await task(page); await gib(page, t, t.solution); }
    eq(await page.locator('.pp-stand').textContent(), 'Alle Aufgaben sind beantwortet. Du kannst noch ändern oder abgeben.', 'alles beantwortet');
    await page.locator('.pp-abgeben').click();
    eq(await page.locator('.pp-zeile.is-ok').count(), 8, 'alles richtig'); eq(await page.locator('.pp-zeile a').count(), 0, 'feste Übung: keine Links'); eq(await breit(), true, 'Auswertung passt'); await foto(page, 'handy_auswertung_' + stufe);
    await page.locator('.pp-zeile button').first().click(); eq(await breit(), true, 'Ansehen passt'); await foto(page, 'handy_ansehen_' + stufe);
  }
  eq(page.errors, [], 'keine Fehler in der Konsole');
  eq(ctx.network, [], 'keine Netzwerkanfragen');
  await ctx.close();
});
