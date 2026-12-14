# S17 – Mathe-Eingabe mit MathLive (Prototyp, Klasse 9/10)

Prototyp für das Engine-Modul **`mathfield`** (MathLive, vendoriert in
`core/components/mathfield.js` + `mathfield.css`, PR an asbl/mathe-apps-sek). Die App nutzt das
Modul über `LA.mathfield` (statisches Rendern via `renderStatic`) und
`LA.inputs.mathfield` (editierbares Mathfield als Eingabe nach inputs.js-Vertrag).

## Modi

- **abschreiben** – Formel wird per MathLive gerendert angezeigt, Kind tippt sie ab.
  Prüfung über kanonisches LaTeX (AST-Roundtrip `latexToAST`/`astToLatex`).
- **loesen** – lineare Gleichung lösen, Lösung im MathField eingeben; numerischer Vergleich.

## Dateien

- `manifest.json` – Kennung s17, Klassen 9/10, `components: ["mathfield"]`
- `app.js` / `app.css` / `texts.json` – App
- `tasks.test.js` – Generator-/Prüftests (`node apps/s17_mathe_eingabe/tasks.test.js`,
  außerhalb des Containers mit `LA_ENGINE=<pfad-zur-sek-engine>`)

## Bekannte Grenzen (Prototyp)

- MathLive rendert mit Systemschrift: Die KaTeX-Woff2-Fonts werden nicht eingebettet
  (Offline-Regel + 800-KB-Obergrenze); dafür ~793 KB App-Datei.
- Töne sind abgeschaltet (Default in mathlive 0.50.3), virtuelles Keyboard auf Touch-Geräten an.
- „Abschreiben“ vergleicht kanonisches LaTeX; äquivalente Umformungen (z. B. 5+2x vs. 2x+5)
  werden nur über explizite Varianten akzeptiert.
