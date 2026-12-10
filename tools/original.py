#!/usr/bin/env python3
"""Übernimmt Änderungen des Originals (Bingenberger/mathe_lernapps) an den Grundschul-Apps als Dreiwege-Patch.
Nur Python-Standardbibliothek. Konfiguration (Remote, Bereich, Ausnahmen) steht in original.json.

    python3 tools/original.py [--bis <commit>] [--pruefen]

Eigene Änderungen an diesen Dateien bleiben erhalten; nur wo beide dieselbe Stelle geändert haben, entstehen
Konfliktmarken. Der Stand des letzten Abgleichs steht in <bereich>/ORIGINAL.
Wird vom Container (mathe-apps-container) per „python3 tools/sammlung.py original“ aufgerufen und wöchentlich
per .github/workflows/original.yml in diesem Repository ausgeführt (PR gegen dieses Repository).
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "original.json").read_text(encoding="utf-8"))


def fail(msg: str) -> None:
    raise SystemExit("FEHLER: " + msg)


def run(cmd, cwd=ROOT, check=True, capture=False):
    r = subprocess.run([str(c) for c in cmd], cwd=cwd, text=True, capture_output=capture)
    if check and r.returncode:
        fail(f"{' '.join(map(str, cmd))} (Rückgabe {r.returncode})" + (("\n" + r.stdout + r.stderr) if capture else ""))
    return r


def original(bis: str | None, pruefen: bool) -> int:
    o = CFG
    stand = ROOT / o["bereich"] / "ORIGINAL"
    alt = stand.read_text().strip()
    run(["git", "fetch", "-q", o["repo"], o["zweig"]])
    neu = bis or run(["git", "rev-parse", "FETCH_HEAD"], capture=True).stdout.strip()
    if neu == alt:
        print(f"Original unverändert ({alt[:7]}).")
        return 0
    apps = set()
    for rev in (alt, neu):
        out = run(["git", "ls-tree", "--name-only", rev, "apps/"], capture=True).stdout.split()
        apps |= {p.split("/", 1)[1] for p in out}
    ohne = set(o.get("ohne", []))
    specs = [f"apps/{a}" for a in sorted(apps) if f"apps/{a}" not in ohne] + [f"tests/e2e_{a}.js" for a in sorted(apps) if f"apps/{a}" not in ohne]
    specs += o.get("dazu", [])                          # Test-Helfer der Apps, z. B. tests/lib/
    vorschau_specs = [f"dist/vorschau/{a}.jpg" for a in sorted(apps) if f"apps/{a}" not in ohne]   # → <bereich>/vorschau/
    log = run(["git", "log", "--oneline", f"{alt}..{neu}", "--"] + specs + [f"dist/vorschau/{a}.jpg" for a in sorted(apps)], capture=True).stdout.strip()
    if not log:
        print(f"Original {alt[:7]} → {neu[:7]}: keine Änderung an Apps oder App-Tests.")
        if not pruefen:
            stand.write_text(neu + "\n")
            run(["git", "add", stand])
        return 0
    print(f"Original {alt[:7]} → {neu[:7]}, Commits mit App-Änderungen:\n{log}")
    if pruefen:
        return 0
    diff = run(["git", "diff", "--binary", "--no-renames", f"--src-prefix=a/{o['bereich']}/", f"--dst-prefix=b/{o['bereich']}/",
                alt, neu, "--"] + specs, capture=True).stdout
    diff += run(["git", "diff", "--binary", "--no-renames", "--relative=dist/", f"--src-prefix=a/{o['bereich']}/",
                 f"--dst-prefix=b/{o['bereich']}/", alt, neu, "--"] + vorschau_specs, capture=True).stdout
    r = subprocess.run(["git", "apply", "--3way", "--index", "-"], cwd=ROOT, input=diff, text=True, capture_output=True)
    print(r.stdout + r.stderr)
    stand.write_text(neu + "\n")
    run(["git", "add", stand])
    if r.returncode:
        print("Konflikte – Konfliktmarken in den genannten Dateien auflösen, dann committen.")
        return 2
    print("Übernommen. Prüfen im Container mit: python3 tools/sammlung.py test --engine grundschule --e2e")
    return 0


def main(argv: list[str]) -> int:
    pruefen = "--pruefen" in argv
    bis = None
    if "--bis" in argv:
        i = argv.index("--bis")
        if i + 1 >= len(argv):
            fail("--bis braucht einen Wert")
        bis = argv[i + 1]
    return original(bis, pruefen)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
