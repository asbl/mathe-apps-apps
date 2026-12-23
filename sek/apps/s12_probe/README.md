# S12 Probe-Pflichtteil

Datei: `dist/s12_probe.html` · Klasse 7–8 · Komponente: `uebung` · bindet S1–S11 ein (Manifest `teile`)

| Modus (`modus=`) | Art | Stufen |
|---|---|---|
| `training` Training mit Hilfe | normale Runde: Rückmeldung, Hilfebild und Wiederholung nach jeder Aufgabe | 1–3 |
| `probe` Probe ohne Hilfe | acht Aufgaben frei anwählbar, Auswertung mit Lösungswegen am Ende | 1–3 |

Stufe 1 = Gruppe C, 2 = B, 3 = A. Der Bauplan in `data.js` legt je Gruppe acht Themenplätze fest, gewichtet nach der Häufigkeit in den
Pflichtteilen. `metadaten/mathewettbewerb.test.js` im Container prüft ihn gegen die Zuordnung der Übungen.

Je Aufgabe gibt es einen Punkt. Das ist keine Nachbildung der offiziellen Bewertung, dort hat eine Pflichtaufgabe mehrere Teilaufgaben.
Das Thema steht erst in der Auswertung. Fehlercodes und Rückmeldungen kommen aus den eingebundenen Apps. Neue Aufgaben gehören dorthin.
