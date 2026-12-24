#!/usr/bin/env python3
"""Zet de outfits van vuur-Amir in het spel. VOORBEREID (24-12-2026), pas draaien als Tom het zegt.

    python3 tools/vuuramir/outfits_inbouw.py --proef <bestand.html>   op een kopie, het spel blijft zoals het is
    python3 tools/vuuramir/outfits_inbouw.py --echt                   in amir-king-of-africa.html

Elke ankertekst moet precies een keer voorkomen; anders stopt het script zonder iets te schrijven. Het doet alleen het kleuren
(blok VA). De keuze in het menu hoort bij wat er dan ligt: vaOutfitZet(id). Zie "Outfits" in notities/vuurspuwer.md.
Na het inbouwen kan dit script weg.
"""
import os, sys
SPEL = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../amir-king-of-africa.html'))
STUK = [
("function vaLaad(){\n", '''// de outfits (karakters/amir/vuur/outfits.json): per vel een zonekaart (zones/<set>.png, tools/vuuramir/zones.py), gekleurd zoals
// mkLap bij Mkuki: de doelkleur maal de helderheid gedeeld door vref. Per beeld een keer, in vaDoek. vaOutfitZet(id) wisselt
let vaOutfit = null;                               // de id, of null: nog niet gelezen (amir.vuuroutfit)
function vaOutfitNu(){
  if (vaOutfit === null){ try { vaOutfit = localStorage.getItem('amir.vuuroutfit') || 'vu1'; } catch (e){ vaOutfit = 'vu1'; } }
  const L = va.outfits.lijst; return L.find(o => o.id === vaOutfit) || L[0];
}
function vaOutfitZet(id){
  if (id === vaOutfit) return;
  vaOutfit = id; try { localStorage.setItem('amir.vuuroutfit', id); } catch (e){}
  if (va) va.doek.clear();                         // de vorige kleur hoeft niet te blijven staan
}
function vaKleur(set, v, kl){                      // een stuk uit het vel (v: x, y, b, h) in de kleuren van outfit kl
  const w = v[2], h = v[3], c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }), O = va.outfits, K = O.kaart;
  g.drawImage(va.zone[set], v[0], v[1], w, h, 0, 0, w, h); const z = g.getImageData(0, 0, w, h).data;
  g.clearRect(0, 0, w, h); g.drawImage(va.vel[set], v[0], v[1], w, h, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4){
    if (z[i + 3] < 128 || !p[i + 3]) continue;
    const k = K.findIndex(q => Math.abs(q[0] - z[i]) < 40 && Math.abs(q[1] - z[i + 1]) < 40 && Math.abs(q[2] - z[i + 2]) < 40);
    if (k < 0) continue;
    const f = Math.min(1.45, Math.max(0.15, Math.max(p[i], p[i + 1], p[i + 2]) / O.vref[k])), q = kl.zones[k];
    p[i] = q[0] * f; p[i + 1] = q[1] * f; p[i + 2] = q[2] * f;
  }
  g.putImageData(d, 0, 0); return c;
}
function vaLaad(){
'''),
("  va = { data: null, vel: {}, item: {}, doek: new Map() };", "  va = { data: null, vel: {}, zone: {}, item: {}, outfits: null, doek: new Map() };"),
("  fetch(VA.dir + 'vuur.json').then(r => r.ok ? r.json() : Promise.reject(r.status)).then(J => {\n    for (const n in J.sets) va.vel[n] = loadQuiet([VA.dir + n + '.png']);",
 "  const haal = n => fetch(VA.dir + n).then(r => r.ok ? r.json() : Promise.reject(r.status));\n  Promise.all([haal('vuur.json'), haal('outfits.json')]).then(([J, O]) => {\n    va.outfits = O;\n    for (const n in J.sets){ va.vel[n] = loadQuiet([VA.dir + n + '.png']); va.zone[n] = loadQuiet([VA.dir + 'zones/' + n + '.png']); }"),
("Object.values(va.vel).every(imgReady) &&", "Object.values(va.vel).every(imgReady) && Object.values(va.zone).every(imgReady) &&"),
("  const id = set + f; let c = va.doek.get(id);", "  const kl = vaOutfitNu(), id = kl.id + set + f; let c = va.doek.get(id);"),
("  const lijf = v => g.drawImage(vel, v[0] * q, v[1] * q, v[2] * q, v[3] * q, v[4], v[5], v[2], v[3]);",
 "  const lijf = v => kl.zones ? g.drawImage(vaKleur(set, v, kl), v[4], v[5]) : g.drawImage(vel, v[0] * q, v[1] * q, v[2] * q, v[3] * q, v[4], v[5], v[2], v[3]);"),
]
A = sys.argv[1:]
if A[:1] == ['--proef'] and len(A) == 2: uit = A[1]
elif A == ['--echt']: uit = SPEL
else: sys.exit(__doc__)
t = open(SPEL, encoding='utf-8', newline='').read()
if 'function vaOutfitNu' in t: sys.exit('zit er al in')
mis = [oud.strip()[:90] for oud, _ in STUK if t.count(oud) != 1]
if mis: sys.exit('FOUT, deze ankers zijn veranderd, niets geschreven:\n  ' + '\n  '.join(mis))
for oud, nieuw in STUK: t = t.replace(oud, nieuw)
open(uit, 'w', encoding='utf-8', newline='').write(t); print('goed:', uit)
