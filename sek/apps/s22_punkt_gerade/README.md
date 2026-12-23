# S22 – Punkt und Gerade im Raum (Oberstufe)

Eigene Aufgaben nach dem Aufbau hilfsmittelfreier Abituraufgaben (Analytische Geometrie). Zahlen und Texte sind selbst
entwickelt, keine Übernahme aus dem Aufgabenpool der Länder.

| Modus | Inhalt | Eingabe |
|---|---|---|
| `gerade` | Gleichung durch zwei Punkte, parallel zu einer Achse oder Geraden | sechs Lücken in der Gleichung |
| `probe` | Punktprobe | r aus jeder Zeile, dann Entscheidung |
| `punkt` | Punkt zu r, Schnitt mit Koordinatenebene, Punkt mit gegebener Koordinate | `Q(▢ \| ▢ \| ▢)` |
| `lot` | Lotfußpunkt, mit Regler für r | `F(▢ \| ▢ \| ▢)` |
| `aufgabe` | Gleichung, Punktprobe und Spurpunkt an einer Geraden | nacheinander |

- Jede richtige Geradengleichung gilt, auch mit anderem Stützpunkt oder Vielfachem des Richtungsvektors.
- Material: drehbare 3D-Ansicht (Ziehen oder Pfeiltasten), Engine-Komponente `raum` (selbst gezeichnet, keine Bibliothek).
- Komponenten: `mathtasten`, `raum`.
- `tasks.test.js` prüft durch Einsetzen und sucht den nächsten Punkt auf g durch Probieren.
- `lot` geht über den Grundkurs hinaus; Lagebeziehungen zweier Geraden sind nicht enthalten, Ebenen übt S26.
