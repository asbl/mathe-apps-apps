# S16 – Gleichungen lösen (Prototyp, Klasse 9/10)

Prototyp für das Engine-Modul **`algebra`** (Compute Engine, vendoriert; PR
asbl/mathe-apps-sek#5). Zerlegt in **atomare Übungseinheiten** – jede Einheit ist ein einzelner
Umformschritt bzw. eine kurze Kette – plus Erklärungen:

## Modi

- **umformen** – atomar: eine Umformung wählen (Choice; mit CE auf Äquivalenz geprüft,
  genau eine richtige Option). Stufen: Zahl wegbringen, teilen, Klammer auflösen,
  x auf beiden Seiten.
- **schrittfolge** – mehrschrittig: Kette von 2–4 Umformungen (pro Schritt eine Wahl),
  zum Schluss x eingeben.
- **linear** – lineare Gleichung lösen (ax+b=c, negativ, Klammern, Brüche).
- **quadratisch** – quadratische Gleichung lösen (zwei Lösungen).
- **aequivalent** – äquivalente Gleichung erkennen (Choice).

## Erklärungen

Manifest `erklaerungen` + `LA.app.explanations`: „Gleichungen umformen – Schritt für
Schritt“ (mit Beispielgleichung, die pro Schritt umgeformt wird); bei Fehlercode WRONG
startet die Erklärung direkt am passenden Schritt.

## Dateien

- `manifest.json` – Kennung s16, Klassen 9/10, `components: ["algebra"]`
- `app.js` / `app.css` / `texts.json` / `tasks.test.js` / `handbuch.md`

## Tests

`node apps/s16_gleichungen/tasks.test.js` (49 Tests; außerhalb des Containers mit
`LA_ENGINE=<pfad-zur-sek-engine>`): Kette gliedweise äquivalent (CE), genau eine äquivalente
Option bei Choice-Modi, CE-Lösung = App-Lösung, Fehlercodes.

## Bekannte Grenzen (Prototyp)

- Eingabe über „x = ▢“ mit Zahlentastatur (Modul `mathtasten`): nur ganze Zahlen und Dezimalzahlen, keine Brüche oder Wurzeln.
- Quadratische/substituierte Lösungen werden als Zahlen verglichen (ganzzahlige Lösungen).
- App-Datei ~730 KB (unter der modul-erhöhten Obergrenze; algebra deklariert platzKB 400).
