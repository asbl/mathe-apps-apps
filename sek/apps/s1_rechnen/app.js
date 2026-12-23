/* S1 Rechnen ohne Taschenrechner – Dezimalzahlen, Rechenregeln, negative Zahlen, Brüche, Komma setzen.
   Die Aufgaben beschreibt der Baustein core/components/uebung.js. Falsche Antworten sind typische Fehler mit Fehlercode. */
(function (g) {
  'use strict';
  const LA = g.LA, U = LA.Uebung, T = (k, v, i) => LA.t(k, v, i);
  const { zahl, klammer, bruch, kuerze, rund, M } = U;

  /* ---------- 1 Dezimalzahlen ---------- */
  function dezimal(level, lp, rng) {
    const art = rng.pick(level === 1 ? ['plus', 'minus', 'mal', 'durch'] : level === 2 ? ['plus', 'minus', 'mal', 'durch', 'durch'] : ['mal', 'durch', 'durch']);
    const nz = (a, b) => { let x; do x = rng.int(a, b); while (x % 10 === 0); return x; };
    let a, b, v, falsch, op, k;
    if (art === 'plus' || art === 'minus') {
      a = nz(21, 199) / 10; b = level === 1 ? nz(11, 99) / 10 : nz(101, 999) / 100;
      if (art === 'minus' && a < b) [a, b] = [b, a];
      op = art === 'plus' ? '+' : M; v = rund(art === 'plus' ? a + b : a - b);
      // Nachkommastellen als eigene Zahl gerechnet: 1,5 + 0,32 = 1,37
      const na = Number((String(a).split('.')[1]) || 0), nb = Number((String(b).split('.')[1]) || 0), n = art === 'plus' ? na + nb : Math.abs(na - nb);
      const ganz = art === 'plus' ? Math.floor(a) + Math.floor(b) : Math.floor(a) - Math.floor(b);
      falsch = [[ganz + n / 10 ** String(n).length, 'STELLENWERT']]; k = 'pm';
    } else if (art === 'mal') {
      a = level === 1 ? rng.int(3, 9) : level === 2 ? nz(12, 98) / 10 : nz(11, 49) / 10; b = level === 1 ? nz(11, 49) / 10 : level === 2 ? rng.int(2, 9) / 10 : nz(11, 25) / 10;
      op = '·'; v = rund(a * b); falsch = [[v * 10, 'KOMMA'], [v / 10, 'KOMMA'], [v * 100, 'KOMMA']]; k = 'mal';
    } else {
      b = level === 1 ? rng.pick([2, 3, 4, 5, 6, 8]) : level === 2 ? rng.int(2, 9) / 10 : nz(11, 25) / 10;
      v = level === 1 ? nz(11, 65) / 10 : level === 2 ? rng.int(3, 24) : nz(11, 45) / 10;
      a = rund(v * b); op = ':'; falsch = [[v * 10, 'KOMMA'], [v / 10, 'KOMMA']]; k = 'durch';
    }
    const f = [1, 10, 100].find(x => Number.isInteger(rund(b * x)));
    const weg = k === 'durch' && f > 1 ? [zahl(a) + ' : ' + zahl(b), '= ' + zahl(a * f) + ' : ' + zahl(b * f) + ' = ' + zahl(v)] : [zahl(a) + ' ' + op + ' ' + zahl(b) + ' = ' + zahl(v)];
    return { key: a + op + b, frage: T('dez.q'), term: zahl(a) + ' ' + op + ' ' + zahl(b), antwort: { typ: 'zahl', wert: v }, falsch,
      h1: T('dez.h1.' + (k === 'durch' && f === 1 ? 'durchganz' : k)), h2: T('dez.h2.' + k, { t: zahl(a) + ' ' + op + ' ' + zahl(b), v: zahl(v) }), weg, daten: { a, b, op } };
  }

  /* ---------- 2 Rechenregeln ---------- */
  /** Punkt vor Strich missachtet: stur von links nach rechts, Klammern überlesen */
  const vonLinks = t => t.filter(x => x !== '(' && x !== ')').reduce((s, x, i, l) => (i === 0 ? x : typeof x !== 'number' ? s : { '+': s + x, '-': s - x, '·': s * x, ':': s / x }[l[i - 1]]), 0);
  const alsText = t => t.map((x, i) => (typeof x === 'number' ? (x < 0 && i && t[i - 1] !== '(' ? klammer(x) : zahl(x)) : x === '-' ? M : x)).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
  function vorrang(level, lp, rng) {
    const i = (a, b) => rng.int(a, b); let t, v, weg;
    const form = rng.int(0, level === 1 ? 2 : 3), a = i(2, 9), b = i(2, 9), c = i(2, 9), d = i(2, 9);
    if (level === 1) {
      const gross = b * c + i(1, 30);
      [t, v, weg] = [[[gross, '-', b, '·', c], gross - b * c, zahl(gross) + ' − ' + b * c], [[a, '+', b, '·', c], a + b * c, a + ' + ' + b * c], [[b, '·', c, '+', a], b * c + a, b * c + ' + ' + a]][form];
    } else if (level === 2) {
      const q = c * d;
      [t, v, weg] = [[[a, '·', b, '+', c, '·', d], a * b + c * d, a * b + ' + ' + c * d], [[a, '·', '(', b, '+', c, '·', d, ')'], a * (b + c * d), a + ' · ' + (b + c * d)],
        [['(', q - a, '+', a, ')', ':', c], d, q + ' : ' + c], [[a + b, '·', c, '-', a, '·', c], b * c, (a + b) * c + ' − ' + a * c]][form];
    } else {
      const s = i(11, 25), k = i(2, 9), e = i(3, 40), p = i(2, 8), r = i(2, 9);
      [t, v, weg] = [[[k, '·', '(', p, '-', s, ')', '+', e], k * (p - s) + e, k + ' · ' + klammer(p - s) + ' + ' + e], [[p, '+', k, '·', r, '-', s * 3], p + k * r - 3 * s, p + ' + ' + k * r + ' − ' + 3 * s],
        [['(', p, '-', s, ')', '·', '(', r, '-', r - k, ')', '-', e], (p - s) * k - e, klammer(p - s) + ' · ' + k + ' − ' + e], [[p * k, ':', '(', p - 2 * p, ')', '+', e], e - k, zahl(p * k) + ' : ' + klammer(-p) + ' + ' + e]][form];
    }
    const text = alsText(t);
    return { key: text, frage: T('vor.q'), term: text, antwort: { typ: 'zahl', wert: v, vz: level === 3, komma: false }, falsch: [[vonLinks(t), 'VON_LINKS'], [-v, 'VORZEICHEN']],
      h1: T('vor.h1'), h2: T('vor.h2', { v: zahl(v) }), weg: [text, '= ' + weg, '= ' + zahl(v)], ab: level === 1 ? 'I' : 'II', daten: { t } };
  }

  /* ---------- 3 Negative Zahlen ---------- */
  function negativ(level, lp, rng) {
    const w = level === 2 ? 10 : 1, n = (a, b) => rund(rng.int(a * w, b * w) / w), art = rng.pick(level === 3 ? ['klammer', 'produkt', 'kette'] : ['strich', 'strich', 'mal', 'durch']);
    let t, v, falsch, h, weg = [], sprung = null, reihe = null;      // sprung: [Start, Schritt] auf der Zahlengeraden
    if (art === 'strich') {
      const a = n(2, 19), b = n(2, 19), form = rng.int(0, 2);
      if (form === 0) { t = zahl(-a) + ' + ' + zahl(b); v = b - a; falsch = [[-(a + b), 'BETRAEGE_ADDIERT'], [a + b, 'VORZEICHEN'], [a - b, 'VORZEICHEN']]; sprung = [-a, b]; }
      else if (form === 1) { t = zahl(-a) + ' − ' + zahl(b); v = -a - b; falsch = [[b - a, 'RICHTUNG'], [a + b, 'VORZEICHEN'], [a - b, 'RICHTUNG']]; sprung = [-a, -b]; }
      else { const [k, g] = [Math.min(a, b), Math.max(a, b) + 1]; t = zahl(k) + ' − ' + zahl(g); v = k - g; falsch = [[g - k, 'VORZEICHEN'], [-(k + g), 'BETRAEGE_ADDIERT'], [k + g, 'RICHTUNG']]; sprung = [k, -g]; }
      h = 'strich';
    } else if (art === 'mal') {
      const a = level === 2 ? rng.int(11, 49) / 10 : rng.int(3, 12), b = rng.int(2, 9), form = rng.int(0, 1); v = form ? a * b : -a * b;
      t = zahl(-a) + ' · ' + (form ? klammer(-b) : b); falsch = [[-v, 'VORZEICHEN_PUNKT'], [v * 10, null]]; h = 'punkt';
      const f = form ? -b : b; reihe = [2, 1, 0, -1].map(x => zahl(x) + ' · ' + klammer(f) + ' = ' + zahl(x * f)).concat('…');      // Permanenzreihe
    } else if (art === 'durch') {
      const q = level === 2 ? rng.int(11, 49) / 10 : rng.int(3, 12), b = rng.int(2, 9), form = rng.int(0, 1); v = form ? q : -q;
      t = zahl(-rund(q * b)) + ' : ' + (form ? klammer(-b) : b); falsch = [[-v, 'VORZEICHEN_PUNKT']]; h = 'punkt'; reihe = [T('neg.umkehr'), '? · ' + (form ? klammer(-b) : b) + ' = ' + zahl(-rund(q * b))];
    } else if (art === 'klammer') {
      const a = rng.int(5, 25), b = rng.int(5, 35), c = rng.int(2, 9); v = -(-a + b) + c; t = '−(' + zahl(-a) + ' + ' + b + ') + ' + c;
      falsch = [[a + b + c, 'MINUSKLAMMER'], [-a + b + c, 'MINUSKLAMMER'], [-a - b + c, 'MINUSKLAMMER']]; h = 'klammer'; sprung = [-a, b]; weg = [t, '= −' + klammer(b - a).replace(/^(\d)/, '$1') + ' + ' + c];
    } else if (art === 'produkt') {
      const a = rng.int(3, 15), b = a + rng.int(2, 9), c = rng.int(2, 9), d = c + rng.int(2, 9); v = (a - b) * (c - d); t = '(' + a + ' − ' + b + ') · (' + c + ' − ' + d + ')';
      falsch = [[-v, 'VORZEICHEN_PUNKT']]; h = 'punkt'; weg = [t, '= ' + klammer(a - b) + ' · ' + klammer(c - d)];
    } else {
      const a = rng.int(2, 9), b = rng.int(3, 12), c = rng.int(2, 9); v = -a * a + b * c; t = '−' + a + '^{2} + ' + b + ' · ' + c;
      falsch = [[a * a + b * c, 'MINUS_QUADRAT'], [-2 * a + b * c, 'QUADRAT_VERDOPPELT']]; h = 'quadrat'; weg = [t, '= −' + a * a + ' + ' + b * c];
    }
    v = rund(v);
    return { key: t, frage: T('neg.q'), term: t, antwort: { typ: 'zahl', wert: v, vz: true, komma: level === 2 }, falsch, form: h + art, skizze: sprung ? [U.zahlengerade(...sprung, '?'), U.zahlengerade(...sprung, zahl(sprung[0] + sprung[1]))] : reihe ? [reihe] : null, h1: T('neg.h1.' + h), h2: T('neg.h2', { t, v: zahl(v) }), weg: weg.concat(weg.length ? '= ' + zahl(v) : t + ' = ' + zahl(v)), daten: { t } };
  }

  /* ---------- 4 Brüche ---------- */
  function brueche(level, lp, rng) {
    for (;;) {
      const art = level === 1 ? rng.pick(['plus', 'minus', 'mal']) : level === 2 ? rng.pick(['plus', 'minus', 'mal', 'dez']) : rng.pick(['mal', 'durch', 'durch', 'kette']);
      let b = rng.pick([2, 3, 4, 5, 6, 8, 10, 12]), d = level === 1 ? b * rng.pick([1, 2, 3]) : rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10]), a = rng.int(1, b - 1), c = rng.int(1, d - 1);
      if (U.ggt(a, b) > 1 || U.ggt(c, d) > 1) continue;
      let z, n, t, falsch, weg; const kgv = b * d / U.ggt(b, d), A = bruch(a, b), C = bruch(c, d);
      if (art === 'plus' || art === 'minus') {
        if (b === d && level > 1) continue;
        const s = art === 'plus' ? 1 : -1; z = a * kgv / b + s * c * kgv / d; n = kgv; if (z <= 0) continue;
        t = A + (s > 0 ? ' + ' : ' − ') + C; falsch = [[[a + s * c, b === d ? 2 * b : s > 0 ? b + d : Math.abs(b - d)], 'NENNER_VERRECHNET'], [[a + s * c, kgv], 'NICHT_ERWEITERT']];
        weg = ['= ' + bruch(a * kgv / b, kgv) + (s > 0 ? ' + ' : ' − ') + bruch(c * kgv / d, kgv) + ' = ' + bruch(z, n)];
      } else if (art === 'mal') {
        if (level === 1) { c = rng.int(2, 5); d = 1; }
        z = a * c; n = b * d; t = A + ' · ' + (d === 1 ? c : C); falsch = [[[a * c, b * (d === 1 ? c : 1)], 'NENNER_VERRECHNET'], [[a * d, b * c], 'KEHRWERT']]; weg = ['= \\f{' + a + ' · ' + c + '}{' + (d === 1 ? b : b + ' · ' + d) + '} = ' + bruch(z, n)];
      } else if (art === 'durch') {
        z = a * d; n = b * c; t = A + ' : ' + C; falsch = [[[a * c, b * d], 'KEHRWERT'], [[b * c, a * d], 'FALSCHER_KEHRWERT']]; weg = ['= ' + A + ' · ' + bruch(d, c) + ' = ' + bruch(z, n)];
      } else if (art === 'dez') {
        const e = rng.pick([1, 2, 3, 5, 7, 9]), [ez, en] = kuerze(e, 10); b = rng.pick([2, 4, 5]); a = rng.int(1, b - 1); if (U.ggt(a, b) > 1) continue;
        n = 20; z = a * 20 / b + e * 2; t = zahl(e / 10) + ' + ' + bruch(a, b); falsch = [[[e + a, 10 + b], 'NENNER_VERRECHNET']]; weg = ['= ' + bruch(ez, en) + ' + ' + bruch(a, b), '= ' + bruch(e * 2, 20) + ' + ' + bruch(a * 20 / b, 20) + ' = ' + bruch(z, n)];
      } else {
        const e = rng.int(1, 4), f = e + rng.int(1, 5); if (U.ggt(e, f) > 1) continue;     // a/b + c/d · e/f: Punkt vor Strich
        const pz = c * e, pn = d * f; z = a * pn + pz * b; n = b * pn; t = A + ' + ' + C + ' · ' + bruch(e, f);
        falsch = [[[(a * d + c * b) * e, b * d * f], 'VON_LINKS']]; weg = ['= ' + A + ' + ' + bruch(...kuerze(pz, pn)) + ' = ' + bruch(...kuerze(z, n))];
      }
      const [kz, kn] = kuerze(z, n);
      if (kn === 1 || kn > (level === 3 ? 180 : 90) || kz > 400) continue;
      if (kn !== n && art !== 'kette') weg.push('= ' + bruch(kz, kn));
      return { key: t, frage: T('br.q'), term: t, antwort: { typ: 'bruch', z: kz, n: kn, gekuerzt: true }, falsch, h1: T('br.h1.' + art), h2: T('br.h2', { v: bruch(kz, kn) }), weg: [t].concat(weg), ab: level === 3 ? 'II' : 'I', daten: { t } };
    }
  }

  /* ---------- 5 Vergleichen ---------- */
  function vergleich(level, lp, rng) {
    let l, r, a, b;
    const gleich = rng.chance(1 / 3);
    if (level === 1) { const x = rng.int(0, 9); a = rund(x + rng.int(1, 9) / 10); do b = gleich ? a : rund(x + rng.int(1, 99) / 100); while (!gleich && a === b); l = zahl(a); r = gleich ? l + '0' : zahl(b); /* 0,5 = 0,50 */ if (rng.chance(0.5)) [a, b, l, r] = [b, a, r, l]; }
    else if (level === 2) {
      const n = rng.pick([2, 4, 5, 8, 10, 20]), z = rng.int(1, n - 1), gz = rng.int(0, 5); a = gz + z / n; l = (gz ? gz + ' ' : '') + bruch(z, n);
      do b = gleich ? a : rund(a + rng.pick([-1, 1]) * rng.int(1, 25) / 100); while (b <= 0 || (!gleich && b === a)); r = zahl(b);
    } else {
      let n1 = rng.int(2, 9), z1 = rng.int(1, n1 - 1), n2, z2; const k = rng.int(2, 4);
      if (gleich) { n2 = n1 * k; z2 = z1 * k; } else do { n2 = rng.int(2, 9); z2 = rng.int(1, n2 - 1); } while (z1 * n2 === z2 * n1);
      const s = rng.pick([1, -1]); a = s * z1 / n1; b = s * z2 / n2; l = bruch(s * z1, n1); r = bruch(s * z2, n2);
    }
    const v = Math.abs(a - b) < 1e-9 ? '=' : a < b ? '<' : '>', d = x => (Math.abs(rund(x) * 1000 - Math.round(x * 1000)) < 1e-6 ? '= ' : '≈ ') + zahl(Math.round(x * 1000) / 1000);
    const code = level === 1 ? 'LAENGE_STATT_WERT' : level === 3 && a < 0 ? 'NEGATIV_VERGLEICH' : 'BRUCH_VERGLEICH';
    return { key: l + r, frage: T('vgl.q'), term: l + '  ☐  ' + r, antwort: { typ: 'wahl', wert: v, liste: ['<', '=', '>'] }, falsch: ['<', '=', '>'].map(x => [x, code]),
      h1: T('vgl.h1.' + level), h2: T('vgl.h2', { l, r, v }), weg: level === 1 ? [l + ' ' + v + ' ' + r] : [l + ' ' + d(a), r + ' ' + d(b)].filter((x, i) => i === 0 || level === 3), daten: { a, b } };
  }

  /* ---------- 6 Komma setzen ---------- */
  function komma(level, lp, rng) {
    let a, b; do { a = rng.int(112, 2989); b = rng.int(12, 48); } while (a % 10 === 0 || b % 10 === 0 || a * b % 10 === 0);
    const p = a * b, durch = level === 3, i = rng.int(1, 2), j = rng.int(level === 2 ? 0 : 1, 2);
    const x = durch ? rund(p / 10 ** (i + 1)) : rund(a / 10 ** i), y = rund(b / 10 ** j), v = rund(durch ? x / y : x * y), op = durch ? ' : ' : ' · ';
    return { key: x + op + y, frage: T('kom.q'), text: T('kom.s', { t: zahl(a) + ' · ' + b + ' = ' + zahl(p) }), term: zahl(x) + op + zahl(y), antwort: { typ: 'zahl', wert: v }, falsch: [[v * 10, 'KOMMA'], [v / 10, 'KOMMA'], [v * 100, 'KOMMA'], [v / 100, 'KOMMA']],
      h1: T(durch ? 'kom.h1.durch' : 'kom.h1.mal'), h2: T(durch ? 'kom.h2.durch' : 'kom.h2.mal', { k: i + j, v: zahl(v), x: zahl(rund(x * 10 ** j)), y: b }), weg: [zahl(x) + op + zahl(y) + ' = ' + zahl(v)], ab: 'II', daten: { x, y, durch } };
  }

  LA.app = { modes: { dezimal: U.modus('dezimal', dezimal, { fallen: { STELLENWERT: 0.2 } }), vorrang: U.modus('vorrang', vorrang, { fallen: { VON_LINKS: 0.3 } }), negativ: U.modus('negativ', negativ), brueche: U.modus('brueche', brueche, { fallen: { NICHT_ERWEITERT: 0.4 } }), vergleich: U.modus('vergleich', vergleich), komma: U.modus('komma', komma) } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
