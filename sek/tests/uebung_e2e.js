/* Gemeinsamer Browser-Test für Apps mit dem Baustein uebung (s1–s11): require('./uebung_e2e.js')('<app-ordner>', { <typ>: bediene })
   Je Modus und Stufe: falsche Antwort → Rückmeldung mit Fehlercode, richtige Antwort über die Bedienelemente, Hilfe mit Rechenweg,
   Layout in 1024×768 und Handyformat, keine Fehler, kein Netz. SHOT_DIR=<ordner> legt Bildschirmfotos ab. */
'use strict';
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, shotAll, main } = require('./e2e_lib.js');

/** Antworten über die Bedienelemente geben, je Eingabeart */
const tippe = async (page, v) => {
  if (v < 0) await page.locator('.ub-pm').click();
  for (const c of String(Math.abs(v)).replace('.', ',')) await page.locator('.np-key', { hasText: new RegExp('^' + c + '$') }).click();
};
const bediene = {
  number: async (page, v) => { await tippe(page, v); await page.locator('.np-ok').click(); },
  vz: async (page, v) => { await tippe(page, v); await page.locator('.np-ok').click(); },
  bruch: async (page, v) => { await page.locator('.slot').nth(0).click(); await tippe(page, v.z); await page.locator('.slot').nth(1).click(); await tippe(page, v.n); await page.locator('.np-ok').click(); },
  wahl: (page, v) => page.evaluate(w => [...document.querySelectorAll('.choice')].find(b => b.dataset.wert === w).click(), v),
  mehrfach: async (page, v) => { for (const i of v) await page.locator('.chip-num', { hasText: new RegExp('^' + i + '$') }).click(); await page.locator('.btn-go').click(); },
};

module.exports = function (app, eigene) {
  const manifest = require(path.join(ROOT, 'apps', app, 'manifest.json')), URL0 = 'file://' + path.join(ROOT, 'dist', manifest.file);
  const task = page => page.evaluate(() => { const t = LA.shell.task; return { key: t.key, solution: t.solution, falsch: t.data.falsch, typ: t.answerType, liste: t.liste, von: t.von }; });
  const antworte = { ...bediene, ...eigene };
  const foto = async (page, name) => { if (process.env.SHOT_DIR) { await page.waitForTimeout(300); await page.screenshot({ path: path.join(process.env.SHOT_DIR, `${app}_${name}.png`) }); } };
  const bubble = page => page.locator('.bubble-text').textContent();

  main(app, async browser => {
    const ctx = await newContext(browser), page = await newPage(ctx);
    section('Startbildschirm');
    await page.goto(URL0 + '?embed=1&profil=S');
    eq(await page.locator('.mode-title').allTextContents(), manifest.modes.map(m => m.title), 'alle Übungen');
    for (const m of manifest.modes) for (const level of m.levels) {
      section(`${m.id} Stufe ${level}`);
      await page.setViewportSize({ width: 1024, height: 768 });
      const url = s => `${URL0}?embed=1&profil=S&leise=1&modus=${m.id}&stufe=${level}&seed=${s}`;
      await page.goto(url(1));
      for (let seed = 1; seed <= 4; seed++) {
        if (seed > 1) await page.goto(url(seed));
        await shotAll(page, `${m.id} ${level} seed ${seed}`);
        const t = await task(page), f = t.falsch.find(x => x.c && (t.typ !== 'number' || x.w >= 0) && (typeof x.w !== 'number' || String(Math.abs(x.w)).length <= 7) && (!t.liste || t.liste.includes(x.w)));
        if (seed === 1) await foto(page, `${m.id}_${level}`);
        if (f) {
          await antworte[t.typ](page, f.w);
          eq(await page.evaluate(() => LA.shell.round.st.err), [f.c], 'Fehler erkannt: ' + t.key);
          ok((await bubble(page)).length > 15, 'konkrete Rückmeldung');
          if (t.typ === 'mehrfach' && await page.locator('.chip-num').count()) for (const i of f.w) await page.locator('.chip-num', { hasText: new RegExp('^' + i + '$') }).click();
          await shotAll(page, `${m.id} ${level} seed ${seed} Rückmeldung`);
        }
        await antworte[t.typ](page, t.solution);
        eq(await page.evaluate(() => LA.shell.round.entries.map(e => e.ok)), [true], 'richtige Antwort angenommen: ' + t.key);
      }
      // Hilfe bis zur Lösung
      await page.goto(url(5));
      const hatBild = await page.evaluate(() => { const d = LA.shell.task.data; return { s: !!d.skizze, e: !!d.ersatzbild }; });
      await page.evaluate(() => { LA.shell.onHelp(); });
      if (hatBild.s) eq(await page.locator('.ub-skizze:visible > *').count(), 1, 'Hilfe 1 zeigt ein Bild');
      await shotAll(page, `${m.id} ${level} Hilfe 1`);
      await foto(page, `${m.id}_${level}_h1`);
      await page.evaluate(() => { LA.shell.onHelp(); });
      await shotAll(page, `${m.id} ${level} Hilfe 2`);
      ok((await bubble(page)).length > 5, 'Lösung mit Weg');
      eq(await page.evaluate(() => { const w = document.querySelector('.ub-weg'); return !w || !w.children.length || !w.hidden; }), true, 'Rechenweg sichtbar');
      await foto(page, `${m.id}_${level}_weg`);
      // Handy mit Beispiel, wie Classroom die App startet
      await page.setViewportSize({ width: 390, height: 780 });
      await page.goto(`${URL0}?modus=${m.id}&stufe=${level}&lock=1&embed=1&profil=F&beispiel=1&leise=1&seed=3`);
      await foto(page, `${m.id}_${level}_beispiel`);
      eq(await page.evaluate(() => document.querySelector('.bubble').getBoundingClientRect().top >= document.querySelector('.stage').getBoundingClientRect().bottom - 1), true, 'Handy: Rückmeldung verdeckt das Material nicht');
      await page.locator('.bubble-actions .btn').click();
      eq(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), true, 'Handy: nicht breiter als der Bildschirm');
      await foto(page, `${m.id}_${level}_handy`);
    }
    eq(page.errors, [], 'keine Fehler in der Konsole');
    eq(ctx.network, [], 'keine Netzwerkanfragen');
    await ctx.close();
  });
};
module.exports.bediene = bediene;
