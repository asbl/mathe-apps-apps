/* node apps/s4_winkel/tasks.test.js – die Lösung wird an der Zeichnung nachgemessen: Bogen des gesuchten Winkels. */
'use strict';
const assert = require('assert');
const messen = d => {     // Winkel eines Bogens „M s L a A … b Z“ aus der Zeichnung
  const [, sx, sy, ax, ay, bx, by] = d.match(/^M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)A[-\d.]+ [-\d.]+ 0 0 [01] ([-\d.]+) ([-\d.]+)Z$/).map(Number);
  let w = Math.abs(Math.atan2(ay - sy, ax - sx) - Math.atan2(by - sy, bx - sx)) * 180 / Math.PI; return w > 180 ? 360 - w : w;
};
const pruefe = t => {
  const b = t.data.bild, bogen = cls => [...b.matchAll(new RegExp('class="ub-w ub-' + cls + '" d="([^"]+)"', 'g'))].map(m => messen(m[1]));
  const werte = [...b.matchAll(/>(\d+)°</g)].map(m => Number(m[1])), geg = bogen('geg'), ges = bogen('ges');
  assert.strictEqual(ges.length, 1, 'genau ein gesuchter Winkel'); assert.strictEqual(geg.length, werte.length, 'jeder gegebene Winkel ist beschriftet');
  geg.forEach((w, i) => assert.ok(Math.abs(w - werte[i]) < 0.6, `gezeichnet ${w}, beschriftet ${werte[i]} (${t.key})`));
  assert.ok(Math.abs(ges[0] - t.solution) < 0.6, `gemessen ${ges[0]}, Lösung ${t.solution} (${t.key})`);
  assert.ok(Number.isInteger(t.solution) && t.solution > 0 && t.solution < 180, t.key);
  for (const e of t.data.ersatzbild || []) for (const m of e.matchAll(/<path class="ub-w ub-zwi" d="([^"]+)"\/>(?:<text[^>]*ub-tzwi[^>]*>([^<]+)<)?/g)) if (/°$/.test(m[2] || '')) assert.ok(Math.abs(messen(m[1]) - parseInt(m[2], 10)) < 0.6, `Hilfswinkel ${messen(m[1])}, beschriftet ${m[2]} (${t.key})`);
  const [, x, y] = b.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
  for (const m of b.matchAll(/<text[^>]* x="([-\d.]+)" y="([-\d.]+)"/g)) assert.ok(m[1] > 4 && m[1] < x - 4 && m[2] > 6 && m[2] < y - 6, 'Beschriftung außerhalb: ' + t.key);
  return true;
};
require('../../tests/uebung_test.js')(__dirname, { geraden: pruefe, dreiecke: pruefe, vierecke: pruefe, kombi: pruefe });
