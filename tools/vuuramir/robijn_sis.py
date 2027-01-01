# het lange gesis van de robijnfakkel: dezelfde opname als Brinta's ijzer (sounds/brinta_brand.mp3), iets lager en langer gehouden terwijl de ring oploopt. Schrijft sounds/robijn_sis.mp3
import subprocess, numpy as np
R = 44100
def ff(*a, data=None): return subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], input=data, capture_output=True, check=True).stdout
a = np.frombuffer(ff('-i', 'sounds/brinta_brand.mp3', '-ac', '1', '-ar', str(int(R / .85)), '-f', 'f32le', '-'), 'f4').astype(float); a /= abs(a).max()
env = np.sqrt(np.convolve(a ** 2, np.ones(2205) / 2205, 'same')) + .004; kern = (a / env)[int(.12 * R):int(.75 * R)]; w = int(.12 * R); lang = kern.copy(); f = np.linspace(0, 1, w)
while len(lang) < 1.35 * R: lang = np.concatenate([lang[:-w], lang[-w:] * np.sqrt(1 - f) + kern[:w] * np.sqrt(f), kern[w:]])
lang = lang[:int(1.35 * R)] * np.interp(np.arange(int(1.35 * R)) / R, [0, .15, .7, .85, 1, 1.35], [0, .5, 1, 1.15, .5, 0]); lang *= .8 / abs(lang).max()
ff('-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '128k', 'sounds/robijn_sis.mp3', data=lang.astype('f4').tobytes())
