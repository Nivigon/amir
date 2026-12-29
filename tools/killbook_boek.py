#!/usr/bin/env python3
"""Het opengeslagen Kill Book: design/killbook/open_boek.webp uit de twee Grok-platen in design/killbook/bron/.

    python3 tools/killbook_boek.py          (pip: opencv-python-headless, numpy)

De plaat van het boek had geen schedel; die komt van de andere plaat (een trofeeenkast, zelfde schedel) en zit als
sluiting boven op de rug. Het script haalt het wit weg vanaf de rand, zet de schedel erop met een schaduw en schrijft de webp.
De maten in het spel (KB.maat, KB.uit, KB.vlak) gaan uit van dit beeld: 1665 x 1165, het boek zelf is rij 70 tot 1060.
Daarna: python3 tools/gen-offline-manifest.py
"""
import os
import cv2
import numpy as np

MAP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'design/killbook/')
BOEK = MAP + 'bron/open_boek_grok_f9f47d62-0f74-4b22-9254-ee7e6c09ec0c.jpg'
KAST = MAP + 'bron/schedel_grok_7a7ee073-8f6c-43d1-94c5-6f587bb36ba3.jpg'
BOVEN = 70            # zoveel steekt de schedel boven het boek uit
SCHAAL = 0.72         # de schedel ten opzichte van zijn plaat
RUG = 833             # het midden van de rug


def los(pad):
    """Het wit dat aan de rand hangt weg, met een zachte rand zonder witte halo; bijgesneden."""
    im = cv2.imread(pad)
    licht = im.min(2)
    _, lab = cv2.connectedComponents((licht > 225).astype(np.uint8), connectivity=4)
    rand = (set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])) - {0}
    weg = np.isin(lab, list(rand))
    zoom = (cv2.dilate(weg.astype(np.uint8), np.ones((5, 5), np.uint8)) == 1) & ~weg
    a = np.where(weg, 0, 255).astype(np.uint8)
    a[zoom] = np.clip((245 - licht.astype(int)) * 255 // 110, 0, 255)[zoom]
    dek = np.maximum(a.astype(np.float32) / 255, .15)[..., None]
    f = im.astype(np.float32)
    uit = np.where(zoom[..., None], np.clip((f - 255 * (1 - dek)) / dek, 0, 255), f).astype(np.uint8)
    uit[a == 0] = (20, 24, 30)
    _, lab, st, _ = cv2.connectedComponentsWithStats((a > 40).astype(np.uint8))
    groot = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    a[cv2.dilate(groot, np.ones((3, 3), np.uint8)) == 0] = 0
    y, x = np.where(a > 20)
    return np.dstack([uit, a])[y.min():y.max() + 1, x.min():x.max() + 1]


def leg(op, kleur, dek, x, y):
    h, w = dek.shape
    d = op[y:y + h, x:x + w].astype(np.float32)
    b = dek.astype(np.float32) / 255
    onder = d[..., 3] / 255
    samen = b + onder * (1 - b)
    d[..., :3] = (kleur * b[..., None] + d[..., :3] * (onder * (1 - b))[..., None]) / np.maximum(samen, 1e-4)[..., None]
    d[..., 3] = samen * 255
    op[y:y + h, x:x + w] = d.clip(0, 255).astype(np.uint8)


boek, stuk = los(BOEK), los(KAST)[0:250, 740:932]
# de schedel: de omtrek van het bot, met de oogkassen en de neus erbij
bot = ((stuk[..., :3].min(2) > 95) & (stuk[..., 3] > 200)).astype(np.uint8)
om, _ = cv2.findContours(cv2.morphologyEx(bot, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
m = np.zeros(bot.shape, np.uint8)
cv2.drawContours(m, [max(om, key=cv2.contourArea)], -1, 255, -1)
m = cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))), (3, 3), 0)
schedel = cv2.resize(np.dstack([stuk[..., :3], np.minimum(m, stuk[..., 3])]), None, fx=SCHAAL, fy=SCHAAL, interpolation=cv2.INTER_AREA)

plaat = np.zeros((boek.shape[0] + BOVEN, boek.shape[1], 4), np.uint8)
plaat[BOVEN:] = boek
kol = np.where(schedel[..., 3] > 128)[1]
x, y = RUG - int(kol.min() + kol.max()) // 2, 6
sch = (cv2.GaussianBlur(cv2.copyMakeBorder(schedel[..., 3], 12, 12, 12, 12, cv2.BORDER_CONSTANT), (0, 0), 5) * .6).astype(np.uint8)
sch = np.minimum(sch, plaat[y - 4:y - 4 + sch.shape[0], x - 12:x - 12 + sch.shape[1], 3])      # alleen op het boek
leg(plaat, np.array([6, 10, 16], np.float32), sch, x - 12, y - 4)
leg(plaat, schedel[..., :3].astype(np.float32), schedel[..., 3], x, y)
cv2.imwrite(MAP + 'open_boek.webp', plaat, [cv2.IMWRITE_WEBP_QUALITY, 92])
print('open_boek.webp', plaat.shape[1], 'x', plaat.shape[0])
