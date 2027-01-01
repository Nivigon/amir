#!/usr/bin/env python3
"""Is alleen het uiterlijk van de gids veranderd (kleur, speer, scherpte), dan moeten zijn ankers blijven zoals ze waren: gids_bouw.py
rekent ze net anders uit en dan verschuift hij. Dit script legt elk nieuw vak op het oude vak met hetzelfde nummer (het silhouet zegt hoeveel
het verschoven is) en neemt het oude anker over. Het spoor en de timing uit de oude gids.json blijven ook staan.
    python3 tools/gids_anker_houden.py <map met de oude gids.json en vellen>
Draai dit na gids_uiterlijk.py en gids_draai.py, voor gids_zonenbot.py. Meldt per animatie hoe goed de silhouetten op elkaar
passen (boven 0,94 is goed) en hoeveel pixels het vak verschoof."""
import json, os, sys
import numpy as np
from PIL import Image
from gids_bouw import ROOT, UIT
from gids_uiterlijk import GELIJK


def alfa(vel, f, w, h):
    a = np.asarray(vel.crop((f[0], f[1], f[0] + f[2], f[1] + f[3])).getchannel('A')).astype('f') / 255
    r = np.zeros((h, w), 'f'); r[:a.shape[0], :a.shape[1]] = a; return r


def leg(oud_vel, nieuw_vel, F0, F1):
    uit, m = [], []
    for o, n in zip(F0, F1):
        w, h = o[2] + n[2], o[3] + n[3]; a, b = alfa(oud_vel, o, w, h), alfa(nieuw_vel, n, w, h)
        c = np.fft.irfft2(np.fft.rfft2(b) * np.conj(np.fft.rfft2(a)), (h, w)); dy, dx = np.unravel_index(c.argmax(), c.shape)
        dy, dx = int(dy - h if dy > h / 2 else dy), int(dx - w if dx > w / 2 else dx)
        m.append((c.max() / (a.sum() + b.sum() - c.max()), abs(dx), abs(dy))); uit.append([*n[:4], round(o[4] + dx, 1), round(o[5] + dy, 1)])
    return uit, np.array(m)


if __name__ == '__main__':
    van = sys.argv[1]; O = json.load(open(os.path.join(van, 'gids.json'))); N = json.load(open(os.path.join(UIT, 'gids.json')))
    for naam, A in O['anims'].items():
        B = N['anims'][naam]
        if len(A['f']) != len(B['f']): raise SystemExit(f'{naam}: aantal beelden veranderd')
        f, m = leg(Image.open(os.path.join(van, os.path.basename(A['src']))).convert('RGBA'), Image.open(os.path.join(ROOT, B['src'])).convert('RGBA'), A['f'], B['f'])
        if naam == 'sprong':
            for k, j in GELIJK.items(): f[k] = list(f[j])
        A['f'], A['src'] = f, B['src']
        print(f"{naam}: past {m[:, 0].min():.3f}, verschoven hooguit {int(m[:, 1:].max())} px")
    json.dump(O, open(os.path.join(UIT, 'gids.json'), 'w'), separators=(',', ':'))
