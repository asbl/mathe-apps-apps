# S19 Gleichungen umformen

Datei: `dist/s19_gleichungen_umformen.html` · Klasse 7–8 · Komponenten: keine

Lineare Gleichungen direkt anfassen: Terme über das Gleichheitszeichen ziehen, gleichartige Terme aufeinander ziehen,
durch den Faktor vor x teilen. Alles geht auch durch Antippen und mit der Tastatur.

| Nr | Modus (`modus=`) | Art | Stufen |
|---|---|---|---|
| 1 | `entdecken` Umformen entdecken | Die App rechnet jeden Schritt richtig aus und nennt die Rechnung auf beiden Seiten | 1–3 |
| 2 | `ueben` Selbst umformen | Das Kind entscheidet bei jedem Schritt über Vorzeichen und Ergebnis | 1–3 |

Stufen: 1 ax + b = c mit positiven Zahlen · 2 ax + b = c, auch negative Zahlen · 3 x auf beiden Seiten.
Alle Lösungen sind ganze Zahlen ungleich 0.

Diagnose: `VORZEICHEN_SEITENWECHSEL`, `VORZEICHEN_ZUSAMMENFASSEN`, `VARIABLE_VERGESSEN`, `STRICH_STATT_TEILEN`,
`MAL_STATT_TEILEN`, `VORZEICHEN_TEILEN`.

## Regelkern

`LA.app.kern` in `app.js` hat keinen DOM-Zugriff und erzeugt nur äquivalente Gleichungen. Unnötige Schritte sind
erlaubt und zählen nicht als Fehler, ebenso der Versuch, 3x und 5 zusammenzufassen. Gezählt werden nur falsche
Antworten im Modus `ueben`. Nach drei Fehlern in einer Aufgabe zeigt die App den ganzen Rechenweg (Regel der Engine).

## Grenzen

Keine Klammern, Brüche, Wurzeln oder Potenzen. Geteilt wird erst, wenn der Term mit x allein steht.
