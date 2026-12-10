/* Test-Helfer der Engine für die Browser-Tests dieses Bereichs. ROOT ist der Bereich selbst: apps/ liegt hier,
   core/ und dist/ sind Verknüpfungen auf die gewählte Engine und ihre Ausgabe (python3 tools/sammlung.py links). */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
if (!fs.existsSync(path.join(ROOT, 'core'))) throw new Error('core/ fehlt – erst: python3 tools/sammlung.py links --engine <name>');
const engine = path.dirname(fs.realpathSync(path.join(ROOT, 'core')));
module.exports = Object.assign({}, require(path.join(engine, 'tests', 'e2e_lib.js')), { ROOT });
