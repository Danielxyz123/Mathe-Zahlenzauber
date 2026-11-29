#!/usr/bin/env python3
"""Erzeugt die App-Symbole für Home-Bildschirm (iPhone, Android) und Browser-Tab.

Aufruf (im Projektordner):
    python tools/symbole.py

Ergebnis: bilder/symbol-180.png, symbol-192.png, symbol-512.png, symbol-maskable-512.png
Benötigt Pillow (pip install pillow). Nur nötig, wenn sich das Symbol ändern soll.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw

PROJEKT = Path(__file__).resolve().parent.parent
ZIEL = PROJEKT / "bilder"
GROSS = 1024  # erst groß zeichnen, dann verkleinern (glatte Kanten)


def stern(mx, my, r_aussen, r_innen, zacken=5, drehung=-90):
    punkte = []
    for i in range(zacken * 2):
        r = r_aussen if i % 2 == 0 else r_innen
        w = math.radians(drehung + i * 180 / zacken)
        punkte.append((mx + r * math.cos(w), my + r * math.sin(w)))
    return punkte


def zeichne(maskable: bool) -> Image.Image:
    bild = Image.new("RGBA", (GROSS, GROSS))
    d = ImageDraw.Draw(bild)
    # Hintergrund: Verlauf Lila -> Dunkelblau
    for y in range(GROSS):
        t = y / GROSS
        farbe = (int(142 - 90 * t), int(91 - 50 * t), int(234 - 90 * t), 255)
        d.line([(0, y), (GROSS, y)], fill=farbe)
    if not maskable:  # abgerundete Ecken für Browser-Tab und iOS-Vorschau
        maske = Image.new("L", (GROSS, GROSS), 0)
        ImageDraw.Draw(maske).rounded_rectangle([0, 0, GROSS - 1, GROSS - 1], radius=220, fill=255)
        bild.putalpha(maske)
        d = ImageDraw.Draw(bild)
    # Maskable: Inhalt im sicheren Bereich (mittlere 80 %)
    s = 0.78 if maskable else 1.0
    m = GROSS / 2
    # Zauberstab
    d.line([(m - 300 * s, m + 300 * s), (m + 40 * s, m - 40 * s)], fill=(43, 29, 20, 255), width=int(70 * s))
    d.line([(m - 300 * s, m + 300 * s), (m - 200 * s, m + 200 * s)], fill=(255, 255, 255, 255), width=int(70 * s))
    # großer Stern
    d.polygon(stern(m + 90 * s, m - 90 * s, 300 * s, 130 * s), fill=(255, 210, 63, 255), outline=(201, 138, 0, 255))
    # Funken
    for fx, fy, fr in [(-260, -270, 60), (300, 230, 48), (330, -330, 36)]:
        d.polygon(stern(m + fx * s, m + fy * s, fr * s, fr * 0.4 * s, 4, -90), fill=(255, 255, 255, 235))
    return bild


def main() -> None:
    ZIEL.mkdir(exist_ok=True)
    normal, maskable = zeichne(False), zeichne(True)
    for groesse in (180, 192, 512):
        quelle = maskable if groesse == 180 else normal   # iOS rundet selbst ab: volles Quadrat
        quelle.resize((groesse, groesse), Image.LANCZOS).save(ZIEL / f"symbol-{groesse}.png", optimize=True)
    maskable.resize((512, 512), Image.LANCZOS).save(ZIEL / "symbol-maskable-512.png", optimize=True)
    print("Symbole erzeugt in", ZIEL.relative_to(PROJEKT))


if __name__ == "__main__":
    main()
