# S20 Gleichungen umformen

Datei: `dist/s20_gleichungen_umformen.html` · Klasse 7–8 · Komponenten: keine

Lineare Gleichungen direkt anfassen: Terme über das Gleichheitszeichen ziehen, gleichartige Terme aufeinander ziehen,
den Faktor auf die Klammer ziehen, x allein stellen. Alles geht auch durch Antippen und mit der Tastatur.

| Nr | Modus (`modus=`) | Aspekt und Art | Stufen |
|---|---|---|---|
| 1 | `waage` Waage: Was ist im Paket? | Vorstellung: auf beiden Schalen gleich viel wegnehmen, Inhalt eines Pakets eingeben | 1, 3 |
| 2 | `probe` Probe: Passt die Zahl? | Lösungsbegriff: Zahl einsetzen, beide Seiten vergleichen, Ergebnis deuten | 1–4 |
| 3 | `entdecken` Umformen entdecken | Umformen: Die App rechnet jeden Schritt richtig aus | 1–6 |
| 4 | `ueben` Selbst umformen | Umformen: Das Kind wählt die Rechnung. Stufe 1: Antworten auswählen, ab Stufe 2: Rechnung und Ergebnis eingeben | 1–6 |
| 5 | `fehler` Fehler im Rechenweg finden | Prüfen: erste falsche Zeile antippen und verbessern, ab Stufe 2 auch fehlerfreie Rechenwege | 1–5 |
| 6 | `aufstellen` Gleichungen aufstellen | Modellieren: 13 Geschichten, passende Gleichung wählen und lösen | 1–4 |
| 7 | `eigene` Eigene Gleichungen | freier Modus: eingeben, bearbeiten, als Link mit QR-Code verteilen | – |

Stufen: 1 ax + b = c mit positiven Zahlen · 2 auch negative Zahlen · 3 x auf beiden Seiten · 4 Klammern · 5 Brüche (x/4, 3x/4) ·
6 besondere Fälle (keine Lösung, jede Zahl, x = 0). In den Stufen 1 bis 5 sind alle Lösungen ganze Zahlen ungleich 0.

Beim Seitenwechsel, Teilen und Malnehmen steht die Rechnung kurz auf beiden Seiten, bevor das Ergebnis erscheint
(1,5 Sekunden, Antippen kürzt ab).

Diagnose beim Umformen: `VORZEICHEN_SEITENWECHSEL`, `VORZEICHEN_ZUSAMMENFASSEN`, `VARIABLE_VERGESSEN`, `STRICH_STATT_PUNKT`,
`MAL_STATT_TEILEN`, `TEILEN_STATT_MAL`, `VORZEICHEN_TEILEN`, `VORZEICHEN_ERGEBNIS`, `KLAMMER_NUR_ERSTER`,
`KLAMMER_VORZEICHEN`, `SONDERFALL`, `RECHENFEHLER`. Waage: `TEILEN_VERGESSEN`, `KUGELN_VERGESSEN`, `PAKETE_VERGESSEN`.
Probe: `EINSETZEN_ZIFFER`, `STRICH_VOR_PUNKT`, `PROBE_GEDEUTET`. Fehler finden: `ZEILE_STIMMT`, `FOLGEFEHLER`, `FEHLER_UEBERSEHEN`.
Aufstellen: `GROESSEN_VERTAUSCHT`, `ZEICHEN_FALSCH`, `KLAMMER_FALSCH`, `UMFANG_HALB`.

Die Fehler in den Rechenwegen entstehen aus denselben Fehlertypen. Danach wird richtig weitergerechnet, so dass auch das
falsche Ergebnis glaubwürdig ist. In Aufträgen von Classroom hat die App eine Einmal-Adresse, dort fehlt „Als Link verteilen“.

Nicht als Fehler zählen: Umwege, 3x und 5 aufeinander ziehen, „x allein stellen“ zu früh wählen, unvollständige Eingaben
und der erste Rechenfehler je Eingabe. Nach drei Fehlern in einer Aufgabe zeigt die App den Rechenweg (Regel der Engine).

## Eigene Gleichungen

Der Link nutzt die Vorgabe der Engine (`?vorgabe=`) mit der App-Einstellung `gleichungen` (durch `;` getrennt, höchstens 10).
Damit laufen `entdecken` und `ueben` der Reihe nach mit diesen Gleichungen, eine Runde hat mindestens drei Aufgaben.
Erlaubt sind x, ganze Zahlen bis 999, Brüche wie x/4 oder 3x/4 und Klammern wie 2(x − 3), höchstens vier Terme je Seite.
Die Lösung muss ganzzahlig sein, sonst sagt die Eingabe, woran es liegt.

## Regelkern

`LA.app.kern` in `app.js` hat keinen DOM-Zugriff und erzeugt nur äquivalente Gleichungen. Grenzen: Brüche nur vor x,
keine Zahlenbrüche, keine Brüche in Klammern, keine Wurzeln oder Potenzen.
