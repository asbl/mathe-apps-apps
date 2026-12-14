# S16 – Gleichungen lösen (Prototyp, Klasse 9/10)

Prototyp für das Engine-Modul **`algebra`** (Compute Engine, vendoriert in
`core/components/algebra.js`, PR an asbl/mathe-apps-sek). Die App nutzt das Modul über
`LA.algebra`: Parse der Eingabe, Lösen linearer und quadratischer Gleichungen,
Äquivalenz von Gleichungen, Vereinfachen.

## Modi

- **linear** – lineare Gleichungen lösen; Stufen: ax+b=c (positiv), auch negative Zahlen,
  Klammern / x auf beiden Seiten, Brüche. Eingabe: Textfeld, Prüfung über `LA.algebra`.
- **quadratisch** – x²+px+q=0, ax²+bx+c=0, (x+a)(x+b)=0, a(x+b)²=c; zwei Lösungen.
- **aequivalent** – äquivalente Gleichung unter 4 Optionen erkennen (mit CE geprüft,
  exakt eine richtige Option).

## Dateien

- `manifest.json` – Kennung s16, Klassen 9/10, `components: ["algebra"]`
- `app.js` / `app.css` / `texts.json` – App
- `tasks.test.js` – Generator-/Prüftests (`node apps/s16_gleichungen/tasks.test.js`,
  außerhalb des Containers mit `LA_ENGINE=<pfad-zur-sek-engine>`)

## Bekannte Grenzen (Prototyp)

- Eingabe ist ein Textfeld (CE parst LaTeX/Plain); MathLive-Eingabe siehe s17.
- Quadratische Lösungen werden als Zahlen/Zeichenfolgen verglichen (ganzzahlige Lösungen).
- App-Datei ~726 KB (über dem 400-KB-Ziel, unter der 800-KB-Obergrenze) wegen des vendorierten CAS.
