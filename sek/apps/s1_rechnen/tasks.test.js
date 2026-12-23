/* node apps/s1_rechnen/tasks.test.js – jede Aufgabe wird aus ihrem Term unabhängig nachgerechnet. */
'use strict';
const pruefe = require('../../tests/uebung_test.js'), { rechne } = pruefe;
const term = t => rechne(t.data.term);
const bruch = t => { if (Math.abs(term(t) - t.solution.z / t.solution.n) > 1e-9) throw new Error(t.data.term + ' ≠ ' + JSON.stringify(t.solution)); return true; };
pruefe(__dirname, {
  dezimal: term, vorrang: term, negativ: term, komma: term, brueche: bruch,
  vergleich: t => { const [a, b] = t.data.term.split('☐').map(x => rechne(x.trim().replace(/^(\d+) \\f/, '$1 + \\f'))); return Math.abs(a - b) < 1e-9 ? '=' : a < b ? '<' : '>'; }
});
