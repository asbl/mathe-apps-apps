/* node tests/e2e_s5_symmetrie.js – siehe uebung_e2e.js; „Muster ergänzen“ wird über das Kästchengitter bedient. */
'use strict';
const knoepfe = async (page, v) => { for (const i of v) await page.locator('.chip-num', { hasText: new RegExp('^' + i + '$') }).click(); await page.locator('.btn-go').click(); };
require('./uebung_e2e.js')('s5_symmetrie', { mehrfach: async (page, v) => {
  if (!await page.locator('.sy-gitter').count()) return knoepfe(page, v);
  for (const z of await page.locator('.sy-zelle.is-sel').all().then(l => l.length ? page.$$eval('.sy-zelle.is-sel', e => e.map(x => x.dataset.i)) : [])) await page.locator(`.sy-zelle[data-i="${z}"]`).click();
  for (const i of v) await page.locator(`.sy-zelle[data-i="${i}"]`).click();
  await page.locator('.btn-go').click();
} });
