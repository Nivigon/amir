#!/usr/bin/env python3
"""De stem van Jeradi (codenaam Gerard 1): Toms ElevenLabs-downloads (sounds/jeradi/bron/) naar losse mp3's voor het spel.

    python3 tools/jeradi_stem.py

De fluisterstukken 1 en 6 waren veel zachter; elk stuk gaat voor 60% naar dezelfde luidheid. Per regel: stilte voor en achter eraf (kleine marge), op luidheid gebracht zoals Bibi Shani (rond -17 LUFS, piek -2 dB), mono,
44,1 kHz, 96 kbps. De fluisteropname wordt als geheel op luidheid gebracht en dan op de stiltes in zeven stukken geknipt,
zodat het een doorlopend gefluister blijft.
"""
import glob, os, re, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(ROOT, 'sounds', 'jeradi'); SR = 44100
# tijd in de bestandsnaam -> (naam, luidheid in LUFS)
REGELS = {'17_40_35': ('betrapt_langzaam', -17), '17_40_52': ('groet_moe', -17), '17_41_36': ('groet_dichterbij', -17),
          '17_41_52': ('aanbod_kijk', -17), '17_42_08': ('aanbod_slaap', -17), '17_42_25': ('koop_goed', -17), '17_42_44': ('koop_draagt', -17),
          '17_43_01': ('geengoud', -17), '17_43_18': ('genoeg', -17), '17_43_35': ('afscheid', -17),
          '17_43_53': ('kuch', -20), '17_44_05': ('mmhm', -20), '17_44_16': ('betrapt_kort', -17)}
FLUISTER, FLUISTER_LUFS = '17_40_06', -19
KNIP = [5.29, 8.10, 12.32, 16.12, 20.22, 25.63]        # midden in de stiltes van ongeveer een seconde

def lees(t):
    f = glob.glob(os.path.join(D, 'bron', f'*{t}*'))[0]
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()

def ff(x, *a):
    return subprocess.run(['ffmpeg', '-hide_banner', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', *a], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)

def lufs(x):
    x = np.concatenate([x, np.zeros(max(0, SR // 2 - len(x)), np.float32)])
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', ff(x, '-af', 'ebur128', '-f', 'null', '-').stderr.decode())[-1])

def hard(x, doel):                                    # naar het doel, met een zachte begrenzer op -2 dB
    for _ in range(3):
        g = 10 ** ((doel - lufs(x)) / 20)
        x = np.frombuffer(ff(x * g, '-af', 'alimiter=limit=0.76:attack=4:release=60:level=false', '-f', 'f32le', '-').stdout, np.float32).copy()
    return x

def trim(x, db=-44, voor=.05, na=.12):
    n = SR // 100; r = np.sqrt([np.mean(x[i:i + n] ** 2) for i in range(0, len(x) - n, n)]); aan = np.nonzero(r > r.max() * 10 ** (db / 20) * 2)[0]
    a = max(0, int(aan[0] * n - voor * SR)); b = min(len(x), int((aan[-1] + 1) * n + na * SR)); y = x[a:b].copy()
    i, u = int(.008 * SR), int(.06 * SR); y[:i] *= np.linspace(0, 1, i); y[-u:] *= np.linspace(1, 0, u)
    return y

def schrijf(naam, x):
    p = os.path.join(D, naam + '.mp3'); ff(x, '-c:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', p)
    print(f'{naam:18s} {len(x) / SR:5.2f} s  {lufs(x):6.1f} LUFS  piek {20 * np.log10(np.abs(x).max()):5.1f} dB')

if __name__ == '__main__':
    for t, (naam, doel) in REGELS.items(): schrijf(naam, trim(hard(trim(lees(t)), doel)))
    x = hard(lees(FLUISTER), FLUISTER_LUFS); s = [0, *[int(k * SR) for k in KNIP], len(x)]
    for i in range(7): y = trim(x[s[i]:s[i + 1]], db=-38); schrijf(f'fluister_{i + 1}', hard(y, .4 * lufs(y) + .6 * FLUISTER_LUFS))
