# S17 – Mathe-Eingabe mit MathLive (Prototyp, Klasse 9/10)

Prototyp für das Engine-Modul **`mathfield`** (MathLive, vendoriert in
`core/components/mathfield.js` + `mathfield.css`, PR an asbl/mathe-apps-sek). Die App nutzt das
Modul über `LA.mathfield` (statisches Rendern via `renderStatic`) und
`LA.inputs.mathfield` (editierbares Mathfield als Eingabe nach inputs.js-Vertrag).

## Modi

- **abschreiben** – Formel wird per MathLive gerendert angezeigt, Kind tippt sie ab.
  Prüfung über einheitliches LaTeX (`LA.mathfield.canon`).
- **loesen** – lineare Gleichung lösen, Lösung in die Lücke „x = ▢“ eingeben; numerischer Vergleich.

## Dateien

- `manifest.json` – Kennung s17, Klassen 9/10, `components: ["mathtasten", "mathfield"]`
- `app.js` / `app.css` / `texts.json` – App
- `tasks.test.js` – Generator-/Prüftests (`node apps/s17_mathe_eingabe/tasks.test.js`,
  außerhalb des Containers mit `LA_ENGINE=<pfad-zur-sek-engine>`)

## Bekannte Grenzen (Prototyp)

- Die App-Datei ist rund 1,3 MB groß (MathLive 0.111.4 mit Schriften); das Modul bringt dafür ein Platzkontingent mit.
- Wer „3/4x“ tippt, schreibt x in den Nenner, bis der Cursor mit → herausgeht. Das ist im Feld sofort zu sehen.
- „Abschreiben“ vergleicht kanonisches LaTeX; äquivalente Umformungen (z. B. 5+2x vs. 2x+5)
  werden nur über explizite Varianten akzeptiert.
