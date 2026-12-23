# S23 – Probeprüfung Teil A (Oberstufe)

Datei: `dist/s23_pruefung_teil_a.html` · bindet S19, S21, S22, S24, S25, S26, S27, S28 und S29 ein (Manifest `teile`)

| Kurs (`stufe=`) | Pflicht | Wahl | BE | Zeit |
|---|---|---|---|---|
| 1 Grundkurs | 1–3, je Sachgebiet eine | 1 aus 4–6 (Niveau 1), 1 aus 7–9 (Niveau 2) | 25 | 100 min |
| 2 Leistungskurs | 1–4, davon zwei Analysis | 2 aus 5–10 (Niveau 2) | 30 | 110 min |

Aufbau nach der „Beschreibung der Struktur“ der gemeinsamen Abituraufgabenpools (Stand 19.06.2024). Alle Aufgaben sind selbst
entwickelt. Jede Aufgabe hat zwei Teilaufgaben und 5 BE.

- **Aufgaben** liefern die eingebundenen Apps über `LA.app.pruefung[niveau]`: Funktionen `(rng) → [{ modus, stufe, be, task }]`.
  Neue Aufgabenarten gehören dorthin. In der Prüfung ruft S23 `render(stage, task, ctx)` mit `ctx.pruefung = true` auf; die Apps
  lassen dann weg, was eine andere Teilaufgabe verrät (fertiger Baum, drehbares Bild, f′).
- **Speichern:** Startzahl, Antworten, Wahl und Zeit liegen in den Profildaten. Der Bogen entsteht aus der Startzahl neu. Ändern
  sich die Aufgaben durch ein Update, wird ein angefangener Stand verworfen.
- **Zeit** zählt nur, solange die Prüfung offen und sichtbar ist. Nach Ablauf kann weitergearbeitet werden, die Überschreitung steht dabei.
- **Bewertung:** nur Ergebnisse, je Teilaufgabe ganz oder gar nicht. Ansatz, Rechenweg und Begründungen bewertet die App nicht.
- **Vorrat:** pro Niveau je zwei Aufgabenarten aus Tangenten, Integralen und Graphen, aus Punkt und Gerade, Ebenen und Lagebeziehungen sowie aus
  Baumdiagramm, Binomialverteilung und Vierfeldertafel. Innerhalb eines Bogens kommt keine zweimal vor, und die Themen eines Sachgebiets wechseln sich ab.
  Das deckt nur einen Teil der Prüfungsthemen ab. Lotfußpunkt, Abstand und Spiegelpunkt gehören zu Niveau 2 und kommen im
  Grundkurs nur als Wahlaufgabe vor.
