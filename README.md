# mathe-apps-apps – die Lernapps

Nur die Apps der Sammlung [mathe-apps-container](https://github.com/asbl/mathe-apps-container):

- `grundschule/apps/` – Grundschul-Apps (Klasse 1–4), überwiegend aus dem Original
  [Bingenberger/mathe_lernapps](https://github.com/Bingenberger/mathe_lernapps) (Abgleich: `tools/original.py`, Stand in `grundschule/ORIGINAL`)
- `sek/apps/` – eigene Apps Klasse 4–10 (Kennung `s<n>` bzw. `c<n>`)
- `sek/apps/s1_…` bis `s11_…` – Übungen mit dem Engine-Baustein `uebung`, zugleich Training für den Mathewettbewerb. Tests: `sek/tests/uebung_test.js` und
  `uebung_e2e.js`
- `sek/apps/s12_probe` – gemischter Probe-Pflichtteil, bindet S1–S11 über das Manifest-Feld `teile` ein
- `grundschule/tests/`, `sek/tests/` – Browser-Tests der Apps (`e2e_<app>.js`, Helfer `e2e_lib.js`)
- `grundschule/vorschau/` – Vorschaubilder der Grundschul-Apps für die Übersichtsseite

Jeder App-Ordner ist in sich geschlossen: `app.js`, `app.css`, `manifest.json`, `texts.json`,
`tasks.test.js`, `handbuch.md`, `README.md`.

**Nicht hier** liegen Engine, Build, CI und Metadaten – die liegen im Container-Repo
[asbl/mathe-apps-container](https://github.com/asbl/mathe-apps-container) (`apps/` ist dessen Submodul).

## Arbeiten

Clone mit Submodul-Containern:

```bash
git clone --recurse-submodules https://github.com/asbl/mathe-apps-container.git
cd mathe-apps-container
./test.sh <app>            # baut und testet (siehe README des Containers)
```

Regeln für Apps (Kennung/Dateinamen nie ändern, Kindertexte kurz, kein Netzzugriff in Apps usw.)
stehen in `AGENTS.md` des Containers.

## Original-Abgleich

Wöchentlich (`.github/workflows/original.yml`) werden Änderungen des Originals an `apps/` und
`tests/e2e_<app>.js` als PR gegen dieses Repository übernommen:

```bash
python3 tools/original.py              # übernehmen (Konflikte → Rückgabe 2)
python3 tools/original.py --pruefen    # nur anzeigen
```
