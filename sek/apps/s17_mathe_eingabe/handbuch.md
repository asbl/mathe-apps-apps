## Kern
Mathematische Eingabe mit dem MathField (MathLive, Modul mathfield): virtuelles Keyboard auf Touch-Geräten, Eingabe wird als LaTeX geparst und kanonisch geprüft – nicht als Text. Damit lernen Kinder, Formeln strukturiert einzugeben, und das System erkennt „2x“ und „x2“ als verschieden.

## Unterricht
Einsatz in Klasse 9/10 als Eingabe-Werkzeug für Formeln und Gleichungen. „Abschreiben“ trainiert das genaue Abtippen (kanonisches LaTeX via AST-Roundtrip), „Lösen“ die Lösungseingabe im MathField.

## Übung: abschreiben
Eine Formel wird angezeigt (MathLive-Rendering) und ins MathField abgetippt. Prüfung auf kanonisches LaTeX – z. B. „2x+3“ und „3+2x“ sind verschieden, „2*x“ und „2x“ gleich.

## Übung: loesen
Eine lineare Gleichung wird angezeigt; das Kind tippt die Lösung ins MathField ein (z. B. „x=3“). Die Eingabe wird geparst und mit der Lösung verglichen.
