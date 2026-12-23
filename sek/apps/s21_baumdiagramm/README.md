# S21 – Baumdiagramm (Oberstufe)

Eigene Aufgaben nach dem Aufbau hilfsmittelfreier Abituraufgaben (Stochastik). Sachverhalte und Zahlen sind selbst
entwickelt, keine Übernahme aus dem Aufgabenpool der Länder.

| Modus | Inhalt | Eingabe |
|---|---|---|
| `ausfuellen` | alle Zweige beschriften | sechs Lücken direkt im Baum |
| `rechnen` | Pfad- und Summenregel | `P = ▢` |
| `term` | Ereignis zu einem Term finden, auch mit „1 −“ | Auswahl |
| `bedingt` | Rückschluss von der zweiten auf die erste Stufe | `P = ▢` |
| `aufgabe` | Baum, Rechnung und Rückschluss an einem Sachverhalt | nacheinander |

- Stufen: Anteile direkt gegeben · ein Anteil an allen gegeben (Division nötig) · Ziehen ohne Zurücklegen mit Brüchen.
- Eingaben: Dezimalzahl oder Bruch, auch ungekürzt (`32/50`) oder als Quotient (`0,32/0,5`).
- Nur das Modul `mathtasten`, daher deutlich kleiner als S19.
- Neuer Sachverhalt: Eintrag in `data.js` und die drei Texte `sach.<name>`, `sach.<name>.schnitt`, `frage.<name>`.
- `tasks.test.js` liest die Zahlen aus dem Aufgabentext und zählt die Fälle unabhängig von der App aus.
- Grenze: Die Aufgabe, ein Ereignis frei zu formulieren, ist als Auswahl umgesetzt.
