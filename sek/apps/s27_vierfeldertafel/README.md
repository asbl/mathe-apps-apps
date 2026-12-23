# S27 – Vierfeldertafel (Oberstufe)

Eigene Aufgaben nach dem Aufbau hilfsmittelfreier Abituraufgaben (Stochastik). Sachverhalte und Zahlen sind selbst
entwickelt, keine Übernahme aus dem Aufgabenpool der Länder.

| Modus | Inhalt | Eingabe |
|---|---|---|
| `ausfuellen` | Tafel aus drei Angaben ergänzen | acht Lücken direkt in der Tafel |
| `rechnen` | „und“, „oder“, „genau eines“, „keines“; bedingte Wahrscheinlichkeiten | `P = ▢` |
| `unabhaengig` | Unabhängigkeit begründen (Stufe 1) oder den Schnitt dafür bestimmen (Stufe 3) | Auswahl bzw. `P = ▢` |
| `term` | Ereignis zu einem Term finden | Auswahl |
| `aufgabe` | Tafel, bedingte Wahrscheinlichkeit und Unabhängigkeit an einem Sachverhalt | nacheinander |

- Stufen: Anteile an allen gegeben · ein Anteil unter A gegeben · Anzahlen statt Anteile.
- Eingaben: Dezimalzahl oder Bruch, auch ungekürzt (`64/100`) oder als Quotient (`0,32/0,5`).
- Neuer Sachverhalt: Eintrag in `data.js` und der Text `sach.<name>`. Die Einleitung darf keine Zahlen enthalten.
- `tasks.test.js` liest die Zahlen aus dem Aufgabentext und baut die Tafel unabhängig von der App auf.
- Grenze: Begründungen und das Formulieren von Ereignissen sind als Auswahl umgesetzt.
