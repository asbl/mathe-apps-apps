# S19 – Tangenten (Oberstufe, Pilot)

Erste App für die Oberstufe: eigene Aufgaben nach dem Muster der hilfsmittelfreien Abituraufgaben (Analysis,
Aufgabengruppe 1). Texte und Zahlen sind selbst entwickelt, keine Übernahme aus dem Aufgabenpool der Länder.

| Modus | Inhalt | Eingabe |
|---|---|---|
| `ableiten` | f′ angeben | freier Term, Vergleich auf Gleichwertigkeit |
| `steigung` | m = f′(x₀) | Lücke `m = ▢` |
| `tangente` | Tangentengleichung | Lücken `y = ▢ · x + ▢` |
| `parallel` | Punkt mit paralleler Tangente | Q auf dem Graphen ziehen, Koordinaten eingeben |
| `aufgabe` | alle vier Schritte an einer Funktion | nacheinander, falsche Schritte zählen als Fehlversuch |

- Module: `plot`, `algebra`, `mathtasten`, `mathfield`. Die Datei ist dadurch rund 1,7 MB groß.
- Aufgabenvorrat: alle Funktionen aus festen Koeffizientenlisten, bei denen y-Wert, Steigung und Achsenabschnitt ganzzahlig sind.
- `tasks.test.js` rechnet mit dem Differenzenquotienten nach und löst jeden Fehlercode aus.
- Grenzen: Rechenwege und Begründungen werden nicht geprüft; Folgefehler entstehen nicht, weil jeder Schritt vor dem nächsten geklärt wird.
