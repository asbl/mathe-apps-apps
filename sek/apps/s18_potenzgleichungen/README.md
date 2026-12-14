# S18 – Potenzgleichungen (Klasse 10, Prototyp)

Online-Übungen rund um Potenzgleichungen `xⁿ = a`, geprüft mit dem Modul **`algebra`**
(Compute Engine, vendoriert; PR asbl/mathe-apps-sek#5). Lösen über `LA.algebra.solve`
(reine Potenzen beliebigen geraden/ungeraden Grades, Grad 4 via Substitution z = x²).

## Einheiten (Modi)

- **potenz_ungerade** – x³ = a, x⁵ = a, auch mit Faktor: genau eine Lösung (auch negativ).
- **potenz_gerade** – x² = a, x⁴ = a, x⁶ = a: zwei Lösungen ± (Eingabe „±4“ oder „-4; 4“).
- **anzahl** – Wie viele reelle Lösungen hat xⁿ = a? (Choice; inkl. „keine Lösung“ bei x² = −4).
- **substitution** – x⁴ + px² + q = 0 mit z = x²: vier Lösungen.

## Erklärungen

Manifest `erklaerungen` + `LA.app.explanations`: „Potenzgleichungen xⁿ = a“ (gerade/ungerade,
±, keine Lösung) und „Substitution z = x²“.

## Dateien

- `manifest.json`, `app.js`, `app.css`, `texts.json`, `tasks.test.js`, `README.md`, `handbuch.md`

## Tests

`node apps/s18_potenzgleichungen/tasks.test.js` (36 Tests: CE-Lösung vs. App-Lösung je Aufgabe,
±-Schreibweise, ONE_MISSING/SYNTAX-Fehlercodes). Außerhalb des Containers mit
`LA_ENGINE=<pfad-zur-sek-engine>`.
