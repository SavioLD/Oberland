"""Stellt den Waldhaus-Kasten aus dem Kundenplakat frei (transparentes PNG).

    python3 creatives/kasten-freistellen.py

Quelle:  bilder/Waldhaus_OMV-1793888067.jpg (unverändert)
Ergebnis: bilder/web/waldhaus-kasten-frei.png

Verfahren: Der Kasten (Holzdekor + Kunststoffrahmen) ist deutlich heller als
der dunkelgrüne Plakathintergrund -> Helligkeitsmaske. Oben rechts berühren
Linien der Baum-Grafik des Plakats den Kastenrand; dort begrenzt eine Kontur
exakt entlang der Oberkante des Rands. Kleine Löcher (dunkle Schrift auf dem
Dekor) werden gefüllt, die großen Griffaussparungen bleiben durchsichtig.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'bilder', 'Waldhaus_OMV-1793888067.jpg')
OUT = os.path.join(ROOT, 'bilder', 'web', 'waldhaus-kasten-frei.png')

X0, Y0, X1, Y1 = 100, 700, 1860, 1715          # Ausschnitt um den Kasten (ohne Spiegelung)
im = Image.open(SRC).convert('RGB').crop((X0, Y0, X1, Y1))
a = np.asarray(im).astype(np.int16)

# 1) Helligkeit: Kasten hell, Hintergrund dunkel (Max-Kanal > 85)
mask = a.max(axis=2) > 85

# 2) Kontur: links großzügig, rechts exakt entlang der Randoberkante
#    (Oberkante rechte Seite: y = 832 + 0,211 · (x − 1250), gemessen im Original)
rim = lambda x: 832 + 0.211 * (x - 1250) - 1
poly = [(115, 890), (800, 705), (807, rim(807)), (1803, rim(1803)), (1803, 1712), (115, 1712)]
pm = Image.new('L', im.size, 0)
ImageDraw.Draw(pm).polygon([(x - X0, y - Y0) for x, y in poly], fill=255)
mask &= np.asarray(pm) > 0

# 3) kleine Störungen entfernen
mask = ndimage.binary_opening(mask, iterations=1)
lab, n = ndimage.label(mask)
sizes = ndimage.sum(mask, lab, range(1, n + 1))
mask = lab == (np.argmax(sizes) + 1)                       # nur der Kasten selbst

# 4) Löcher < 12 000 px füllen (Schrift), Griffaussparungen (viel größer) bleiben offen
holes = ~mask
hl, hn = ndimage.label(holes)
border = set(np.unique(np.concatenate([hl[0], hl[-1], hl[:, 0], hl[:, -1]])))
hs = ndimage.sum(holes, hl, range(1, hn + 1))
for i, s in enumerate(hs, start=1):
    if i not in border and s < 12000:
        mask[hl == i] = True

alpha = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))
out = im.convert('RGBA'); out.putalpha(alpha)
out = out.crop(alpha.getbbox())
out = out.resize((round(out.width * 0.8), round(out.height * 0.8)), Image.LANCZOS)
out.save(OUT, optimize=True)
print(OUT, out.size)
