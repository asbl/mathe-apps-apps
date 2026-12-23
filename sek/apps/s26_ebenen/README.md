# S26 – Ebenen im Raum (Oberstufe)

Eigene Aufgaben nach dem Aufbau hilfsmittelfreier Abituraufgaben (Analytische Geometrie). Zahlen und Texte sind selbst
entwickelt, keine Übernahme aus dem Aufgabenpool der Länder.

| Modus | Stufe 1 | Stufe 2 |
|---|---|---|
| `gleichung` Ebenengleichung | Punkt und Normalenvektor, senkrecht zu einer Geraden | aus drei Punkten, aus der Parameterform |
| `punkte` Punkte in der Ebene | Schnittpunkte mit den Achsen | fehlende Koordinate |
| `schnitt` Gerade und Ebene | Gerade als Gleichung | Gerade durch zwei Punkte |
| `lage` Lage von g zu E | schneidet oder echt parallel | auch „liegt in E“ |
| `abstand` Abstand | Punkt und Ebene | Spiegelpunkt |
| `aufgabe` Ganze Aufgabe | Gleichung aus drei Punkten, Abstand, Schnittpunkt | – |

- Jede Gleichung derselben Ebene gilt, also auch jedes Vielfache.
- Bei `lage` ist das Skalarprodukt mit dem Normalenvektor aus der angegebenen Gleichung gemeint.
- Bei `abstand` hat der Normalenvektor die Länge 3, alle Ergebnisse sind ganzzahlig.
- Material: drehbare 3D-Ansicht der Engine-Komponente `raum`. Module: `mathtasten`, `raum`.
- `LA.app.pruefung` liefert Aufgaben für die Probeprüfung (S23).
- `tasks.test.js` prüft durch Einsetzen und sucht den nächsten Punkt der Ebene durch Probieren.
- Nicht enthalten: Winkel, Lage zweier Ebenen, Schnittgeraden, Ebenenscharen, Volumen, Begründungsaufgaben.
