#!/usr/bin/env python3
"""Baut das ganze Spiel in eine einzige HTML-Datei zum Verschicken.

Aufruf (im Projektordner):
    python tools/einzeldatei.py                       -> release/zahlenzauber.html
    python tools/einzeldatei.py zahlenzauber_V3.html  -> release/zahlenzauber_V3.html

Der Spielstand geht beim Wechsel auf eine neue Datei nicht verloren, wenn im
Elternbereich eine Speicherdatei angelegt wurde: In der neuen Version auf dem
Startbildschirm „Speicherdatei öffnen“ wählen.

Alle lokalen Stylesheets (<link rel="stylesheet" href="css/...">) und Skripte
(<script src="..."></script>) aus index.html werden in der gleichen Reihenfolge
direkt eingebettet. Externe Adressen (z. B. Google Fonts) bleiben Links:
Ohne Internet nimmt der Browser dann Ersatzschriften.
Es werden nur Bausteine aus der Python-Standardbibliothek verwendet.
"""
import datetime
import re
import sys
from pathlib import Path

PROJEKT = Path(__file__).resolve().parent.parent
QUELLE = PROJEKT / "index.html"
ZIEL = PROJEKT / "release" / "zahlenzauber.html"

LINK = re.compile(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>')
SKRIPT = re.compile(r'<script\s+src="([^"]+)"\s*>\s*</script>')


def ist_lokal(pfad: str) -> bool:
    return not re.match(r"^(https?:)?//", pfad)


def lies(pfad: str) -> str:
    datei = (PROJEKT / pfad).resolve()
    if PROJEKT not in datei.parents:
        sys.exit(f"Fehler: {pfad} liegt außerhalb des Projekts")
    if not datei.is_file():
        sys.exit(f"Fehler: {pfad} wird in index.html eingebunden, existiert aber nicht")
    return datei.read_text(encoding="utf-8")


def main() -> None:
    ziel = ZIEL
    if len(sys.argv) > 1:
        name = Path(sys.argv[1]).name
        if not name.endswith(".html"):
            name += ".html"
        ziel = ZIEL.parent / name
    html = QUELLE.read_text(encoding="utf-8")
    eingebettet = []

    def css(m: re.Match) -> str:
        pfad = m.group(1)
        if not ist_lokal(pfad):
            return m.group(0)
        eingebettet.append(pfad)
        return f"<style>/* {pfad} */\n{lies(pfad)}\n</style>"

    def js(m: re.Match) -> str:
        pfad = m.group(1)
        if not ist_lokal(pfad):
            return m.group(0)
        eingebettet.append(pfad)
        # "</script" im Code würde das eingebettete Skript vorzeitig beenden
        code = re.sub(r"</(script)", r"<\\/\1", lies(pfad), flags=re.IGNORECASE)
        return f"<script>/* {pfad} */\n{code}\n</script>"

    html = LINK.sub(css, html)
    html = SKRIPT.sub(js, html)

    stand = datetime.date.today().isoformat()
    html = html.replace("<head>", f"<head>\n<!-- Zahlenzauber als Einzeldatei, gebaut am {stand} mit tools/einzeldatei.py -->", 1)

    ziel.parent.mkdir(exist_ok=True)
    ziel.write_text(html, encoding="utf-8", newline="\n")
    groesse = ziel.stat().st_size / 1024
    print(f"{len(eingebettet)} Dateien eingebettet -> {ziel.relative_to(PROJEKT)} ({groesse:.0f} KB)")


if __name__ == "__main__":
    main()
