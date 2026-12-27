#!/usr/bin/env node
// De arena van Ishmul: hoe zwaar is een level, en welk level hoort bij welke ronde van Survival (notities/arena-levels.md).
//
// Dezelfde gevechtslus als tools/karavaan_puzzel_sim.py en tools/ronde_moeilijkheid.py (de vijanden en de speler komen
// daar vandaan, dus een meetlat), met drie dingen erbij: twee verdiepingen, 1 tot 4 spelers, en Mwenge (Torch).
//
// De maat is de KRACHT: hoe sterk een team moet zijn om de helft van de keren te winnen. 1 is een gemiddelde tester met de
// basiskit; 2 doodt twee keer zo snel en wordt half zo vaak geraakt. Het cijfer (1 tot 10) loopt bij 10 vast, de kracht niet.
// De wapens trekt elk potje willekeurig: het gaat om het algemene niveau, niet om een combinatie (Tom, 27-12-2026).
//
//   node tools/arena_sim.js --ijk                 winst per wapencombinatie, naast ronde_moeilijkheid.py te leggen
//   node tools/arena_sim.js --rondes              de kracht van Survival op Ishmul: Easy, Normal en Hard, 1 tot 4 spelers
//   node tools/arena_sim.js --lobby 300 1 uit     300 willekeurige lobby's meten (zaad 1), voor arena_formule.py
//   node tools/arena_sim.js --maak                de levels op hun zwaarte brengen en meten (arena_levels.json)
//   node tools/arena_sim.js --levels              de lijst als tabel, met de ronde waar elk level bij hoort
//   node tools/arena_sim.js --pas uit             de proef: per lobby uit --lobby een level kiezen, bijstellen en meten
//   node tools/arena_sim.js --max                 wat het maximum tegelijk doet
//   node tools/arena_sim.js --eind                de winstkans aan het eind van de schaal en erna
'use strict';
const { execFileSync } = require('child_process');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const path = require('path'), os = require('os');
const L = require('./arena_levels.js');

const A = 251, DT = 0.05;
function pyData(){
  const uit = execFileSync('python3', ['-c', 'import json,karavaan_puzzel_sim as S\nprint(json.dumps([S.VIJ,S.SPELER]))'], { cwd: __dirname });
  return JSON.parse(uit);
}
const [VIJ, SP] = isMainThread ? pyData() : workerData.py;
// Mwenge: geen blok maar de rol en de stoot, trager, een tik en klap die een tweede vijand meenemen. De getallen zijn zo gezet
// dat hij gemiddeld tussen de speer en de stokken in uitkomt (--ijk drukt het af): een aanname, geen meting in het spel
const TORCH = { reik: 280, k: 0.80, blok: 0.35, mee: 0.25 };
const WAPENS = ['speer', 'stok', 'torch'];

// ---- de arena in maten (design/arena/arena.json, plaatpixels naar px: 251 per 210) ----
const px = p => (p - 325.6) * A / 210;
const ARENA = {
  r: px(3674.4), bres: [px(1295), px(1530)], trapOnder: px(2650), trapBoven: px(2560), klim: 2.4, val: 0.7,
  schacht: 1.4 * A,                                 // zo ver van het midden van de bres raakt een schutter wie beneden staat
  plek: { P1: [px(1050), 0], P2: [px(1995), 0], P3: [px(2950), 0], ZL: [40, 0], ZR: [px(3674.4) - 40, 0],
          BL: [40, 1], BR: [px(3674.4) - 40, 1], H: [px(2140), 1], R: [px(1100), 1], G: [px(2920), 1] }
};
const GROEP = { krb: 'krb', krb_h: 'krb', kooi: 'kooi', kooi_d: 'kooi', reinier: 'reinier' };
const DIER = new Set(['groen', 'zwart', 'knock', 'fosfor', 'scorp', 'hyena']);

function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(r){ return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307 * r()); }

// een potje. O: { rij: [[soort, x, vloer]], N, arena, tussen, tegelijk, onder, boven, kracht, wapens }
function potje(O, r){
  const k = O.kracht || 1, vij = [], sp = [], rij = O.rij.slice(), ar = O.arena;
  const starts = ar ? [1500, 1750, 1250, 2000] : [-1150, -2950, -3550, -2070];
  for (let i = 0; i < O.N; i++) sp.push({ w: O.wapens ? O.wapens[i] : WAPENS[Math.floor(r() * 3)], x: starts[i], f: 0, weg: 0, lv: SP.levens,
    dood: false, doodT: 0, inv: 0, doel: null, vg: 0, vorm: Math.exp(gauss(r) * SP.vorm) });
  const mid = (ARENA.bres[0] + ARENA.bres[1]) / 2;
  let t = 0, volgende = 0;
  const zet = (s, x, f) => { const d = VIJ[s]; vij.push({ s, d, x, f, lv: null, dood: false, t0: t, bl: false, weg: 0, kant: x < mid ? 0 : 1 }); };
  while (t < 500){
    t += DT;
    if (rij.length && t >= volgende){
      let on = 0, bo = 0; for (const v of vij) if (!v.dood) v.f ? bo++ : on++;
      if (on + bo < O.tegelijk){
        // de eerste uit de rij waarvan de verdieping nog plek heeft
        const vol = q => { const g = GROEP[q[0]]; if (!g) return false; let c = 0; for (const v of vij) if (!v.dood && GROEP[v.s] === g) c++; return c >= L.SOORT_MAX[g]; };
        const i = ar ? rij.findIndex(q => (q[2] ? bo < O.boven : on < O.onder) && !vol(q)) : 0;
        if (i >= 0){ const q = rij.splice(i, 1)[0]; zet(q[0], q[1], q[2] || 0); volgende = t + O.tussen; }
      }
    }
    for (const v of vij) if (v.d.hoorn && !v.dood && !v.bl && t - v.t0 > v.d.hoorn){ v.bl = true; for (let j = 0; j < 2; j++) zet('hyena', ar ? ARENA.plek.P2[0] : v.x, 0); }
    const lev = sp.filter(p => !p.dood); if (!lev.length) return 0;
    const act = vij.filter(v => !v.dood);
    if (!act.length){ if (!rij.length) return 1; continue; }
    for (const p of sp){ p.aan = p.aan || []; p.aan.length = 0; p.st = 0; }
    for (const v of act){
      const d = v.d;
      if (v.weg > 0){ v.weg -= DT; continue; }
      let p = null, b = 1e9;
      for (const q of lev){ const a = Math.abs(q.x - v.x) + (q.f !== v.f ? 1500 : 0); if (a < b){ b = a; p = q; } }
      let doelX = p.x, raakt = true;
      if (ar && p.f !== v.f){
        raakt = false;
        if (v.s === 'chaser'){                       // de chaser: omlaag springt hij waar hij staat, omhoog over de richels
          if (v.f){ v.f = 0; v.weg = 0.9; continue; }
          if (Math.abs(v.x - ARENA.trapOnder) < 60){ v.f = 1; v.weg = 1.8; v.kant = 1; continue; }
          doelX = ARENA.trapOnder;
        } else if (v.f && d.wijkt){                  // de schutter: naar de rand van de bres, en schuin omlaag
          doelX = v.kant ? ARENA.bres[1] + 30 : ARENA.bres[0] - 30;
          if (Math.abs(v.x - doelX) < 80 && Math.abs(p.x - mid) < ARENA.schacht){ p.aan.push(v); continue; }
        }
      }
      let a = Math.abs(doelX - v.x);
      if (raakt && d.wijkt && a < 420) v.x += Math.sign(v.x - p.x) * d.v * DT;
      else if (a > (raakt ? d.bereik * (d.afst ? 0.6 : 0.9) : 20)) v.x += Math.sign(doelX - v.x) * Math.min(d.v * DT, a);
      if (ar){
        v.x = Math.max(0, Math.min(ARENA.r, v.x));
        if (v.f && v.s !== 'chaser') v.x = v.kant ? Math.max(ARENA.bres[1], v.x) : Math.min(ARENA.bres[0], v.x);   // de bres is een ravijn
      }
      if (raakt && p.weg <= 0 && Math.abs(p.x - v.x) <= d.bereik){ p.aan.push(v); p.st += d.stoor || 0; }
    }
    for (const p of lev){
      if (p.inv > 0){ p.inv -= DT; continue; }
      const n = p.aan.length; if (!n) continue;
      const mult = 1 + SP.omsingel * (n - 1) + p.st;
      for (const v of p.aan){
        let q = v.d.ritme * SP.ritmeF * p.vorm / k;
        if (p.w === 'stok') q *= 1 - v.d.blok * SP.blokF * (n <= SP.blokMax ? 1 : 0.5);
        else if (p.w === 'torch') q *= 1 - TORCH.blok * (n <= SP.blokMax ? 1 : 0.5);
        if (v.d.dolk && t < 3) q *= 1.6;
        if (r() < q * mult * DT){ const s = v.d.schade || 1; p.lv -= Math.floor(s) + (r() < s % 1 ? 1 : 0); p.inv = 1.3; if (p.lv <= 0){ p.dood = true; p.doodT = t; } break; }
      }
    }
    for (const p of lev){
      if (p.dood) continue;
      if (p.weg > 0){ p.weg -= DT; continue; }
      if (!p.doel || p.doel.dood || p.doel.f !== p.doelF){
        let b = 1e9; p.doel = null;
        for (const v of vij) if (!v.dood){
          let a = Math.abs(v.x - p.x); if (v.d.afst && v.d.ritme > 0) a *= 0.55;
          if (v.f !== p.f) a += 900;                 // eerst wat op je eigen verdieping staat
          if (v.d.lv !== 1) a += 120;
          if (a < b){ b = a; p.doel = v; }
        }
        p.vg = 0; if (!p.doel) break; p.doelF = p.doel.f;
      }
      let v = p.doel;
      if (v.f !== p.f){                              // naar de andere verdieping: over de richels omhoog, door de bres omlaag
        const naar = p.f ? mid : ARENA.trapOnder, a = Math.abs(p.x - naar);
        if (a > 40){ p.x += Math.sign(naar - p.x) * Math.min(SP.v * DT, a); continue; }
        if (p.f){ p.f = 0; p.weg = ARENA.val; } else { p.f = 1; p.weg = ARENA.klim; p.x = ARENA.trapBoven; }
        p.doel = null; continue;
      }
      if (!v.d.muur){
        const lo = Math.min(p.x, v.x), hi = Math.max(p.x, v.x); let m = null;
        for (const w of act) if (w.d.muur && !w.dood && w.f === p.f && w.x > lo && w.x < hi && (!m || Math.abs(w.x - p.x) < Math.abs(m.x - p.x))) m = w;
        if (m){ v = p.doel = m; p.doelF = m.f; p.vg = 0; }
      }
      const reik = p.w === 'torch' ? TORCH.reik : SP.reik[p.w], a = Math.abs(v.x - p.x);
      if (a > reik){ p.x += Math.sign(v.x - p.x) * Math.min(SP.v * DT, a - reik * 0.8); continue; }
      const K = (p.w === 'stok' ? v.d.kK : p.w === 'speer' ? v.d.kS : v.d.kS * TORCH.k) * (1 + 0.15 * Math.max(0, p.aan.length - 1)) * SP.tijdF * p.vorm / k;
      p.vg += DT / K;
      if (p.vg >= 1){
        p.vg = 0;
        const hap = (w, h) => { if (w.lv == null) w.lv = p.w === 'stok' ? w.d.lvK : w.d.lv; w.lv -= h; if (w.lv <= 0) w.dood = true; };
        hap(v, 1);
        if (p.w === 'torch'){ const w = act.find(w => w !== v && !w.dood && w.f === p.f && Math.abs(w.x - v.x) < 200); if (w) hap(w, TORCH.mee); }
      }
    }
    for (const p of sp) if (p.dood && t - p.doodT > SP.revive){
      const m = sp.find(q => !q.dood);
      if (m && !m.aan.length){ p.dood = false; p.lv = 1; p.inv = 2; p.x = m.x + 70; p.f = m.f; p.weg = 0; p.doel = null; }
    }
  }
  return 0;
}
// rijM(r) geeft per potje een verse rij; zo telt de spreiding van een Survival-ronde mee
function winst(O, rijM, n, zaad){ let w = 0; for (let i = 0; i < n; i++){ const r = mulberry(zaad * 7919 + i * 104729); w += potje(Object.assign({}, O, { rij: rijM(r) }), r); } return w / n; }
function krachtVan(O, rijM, n, zaad){
  let lo = Math.log(0.05), hi = Math.log(40);
  for (let i = 0; i < 11; i++){ const m = (lo + hi) / 2; winst(Object.assign({}, O, { kracht: Math.exp(m) }), rijM, i < 4 ? Math.ceil(n / 3) : n, zaad + (i > 5 ? i : 0)) >= 0.5 ? hi = m : lo = m; }
  return Math.exp((lo + hi) / 2);
}

// ---- Survival op Ishmul: mpcRonde met alle knoppen van de lobby ----
const TREK = { rol: { slang: 'd', scorp: 'd', hyena: 'd', bandiet: 'v', chaser: 'v', zweepman: 'v', kruisboog: 's', schildman: 's', kooiman: 's' },
  aandeel: { d: 35, v: 40, s: 25 }, gewicht: { slang: 4, scorp: 2, hyena: 3, bandiet: 2, chaser: 1, zweepman: 1, kruisboog: 2, schildman: 2, kooiman: 1 },
  punten: { slang: [0.3, 1.6], scorp: [1.6, 1.6], hyena: [1.8, 1.8], bandiet: [6.7, 10.7], chaser: [7.1, 7.1], zweepman: [4.7, 4.7], kruisboog: [4.7, 10.3], schildman: [5.8, 9], kooiman: [6, 6] },
  units: { slang: [['groen'], ['zwart', 'knock', 'fosfor']], scorp: [['scorp'], ['scorp']], hyena: [['hyena'], ['hyena']], bandiet: [['bandiet'], ['elite']], chaser: [['chaser'], ['chaser']],
    zweepman: [['zweep'], ['zweep']], kruisboog: [['krb'], ['krb_h']], schildman: [['schb_g'], ['schb_m']], kooiman: [['kooi'], ['kooi']] } };
const VAR = new Set(['slang', 'bandiet', 'schildman', 'kruisboog']);
const alles = st => { const o = {}; for (const k in TREK.rol) o[k] = VAR.has(k) ? st : 'aan'; return o; };
const PRESET = { Easy: { start: 1, erbij: 1, vij: alles('makkelijk') }, Normal: { start: 1, erbij: 1, vij: alles('beide') }, Hard: { start: 2, erbij: 2, vij: alles('moeilijk') } };
function kansen(vij){
  const aan = Object.keys(TREK.rol).filter(k => vij[k] && vij[k] !== 'uit'), rs = {}, u = {};
  for (const k of aan) rs[TREK.rol[k]] = (rs[TREK.rol[k]] || 0) + TREK.gewicht[k];
  const tot = Object.keys(rs).reduce((s, q) => s + TREK.aandeel[q], 0);
  for (const k of aan) u[k] = TREK.aandeel[TREK.rol[k]] / tot * TREK.gewicht[k] / rs[TREK.rol[k]];
  return u;
}
const stp = (l, v) => v === 'moeilijk' ? l[1] : v === 'beide' ? (l[0] + l[1]) / 2 : l[0];
function tal(n, C){
  const g = vij => { const K = kansen(vij); let s = 0; for (const k in K) s += K[k] * stp(TREK.punten[k], vij[k]); return s; };
  const al = {}; for (const k in TREK.rol) al[k] = C.vij[k] && C.vij[k] !== 'uit' ? C.vij[k] : VAR.has(k) ? 'beide' : 'aan';
  return Math.max(1, Math.round((C.start + (n - 1) * C.erbij) * Math.min(2, Math.max(0.5, g(al) / g(C.vij)))));
}
function ishRij(n, C, r){
  const T = tal(n, C), K = kansen(C.vij), ks = Object.keys(K), tel = {}, uit = [];
  for (let i = 0; i < T; i++){
    let k;
    for (let p = 0; p < 60; p++){
      let u = r(); for (k of ks){ u -= K[k]; if (u <= 0) break; }
      const spec = k === 'kruisboog' || k === 'schildman';
      if (spec && n < 3) continue;
      if (k === 'kooiman' && (tel.kooiman || 0) >= (n < 8 ? 1 : 2)) continue;
      if (spec && (tel.kruisboog || 0) + (tel.schildman || 0) >= Math.max(1, Math.floor(T / 4))) continue;
      break;
    }
    tel[k] = (tel[k] || 0) + 1;
    const h = C.vij[k] === 'moeilijk' || C.vij[k] === 'beide' && r() < 0.5, l = TREK.units[k][h ? 1 : 0], u = l[Math.floor(r() * l.length)];
    uit.push([u, DIER.has(u) ? -4370 : r() < 0.35 ? -100 : [-1040, -2860, -3690][Math.floor(r() * 3)], 0]);
  }
  return uit;
}
const ishO = (N, C, n) => ({ N, arena: false, tussen: Math.max(0.35, 1.5 * Math.pow(1 - (C.tempo || 0) / 100, n - 1)), tegelijk: Math.min(C.groei ? Math.max(C.tegelijk || 10, C.plafond || 20) : 99, (C.tegelijk || 10) + (C.groei ? Math.floor((n - 1) / C.groei) : 0)) });

// ---- een arenalevel ----
function arenaRij(leden){ return leden.map(q => [q[0], ...ARENA.plek[q[1]]]); }
function arenaO(N, lv){ const M = L.maxVan(N, lv.id); return { N, arena: true, tussen: lv.t || 1.2, tegelijk: M.samen, onder: M.onder, boven: M.boven }; }

function taak(q){
  if (q.soort === 'ish') return krachtVan(ishO(q.N, q.C, q.r), r => ishRij(q.r, q.C, r), q.n, q.zaad || 1);
  if (q.soort === 'vast') return krachtVan(Object.assign({ N: q.N, arena: false, tussen: 1.5, tegelijk: 10 }, q.O || {}), r => q.rij.map(u => [u, DIER.has(u) ? -4370 : r() < 0.35 ? -100 : [-1040, -2860, -3690][Math.floor(r() * 3)], 0]), q.n, q.zaad || 1);
  if (q.soort === 'arena') return krachtVan(Object.assign(arenaO(q.N, q.lv), q.O || {}), () => arenaRij(q.lv.leden), q.n, q.zaad || 1);
  if (q.soort === 'arenawin') return winst(Object.assign(arenaO(q.N, q.lv), q.O), () => arenaRij(q.lv.leden), q.n, 4);
  if (q.soort === 'maak'){                          // hoeveel leden uit de groei: het dichtst bij het doel (2 spelers)
    // winst bij kracht = doel: boven de helft is te licht. Stap voor stap verdubbelen, dan halveren
    const W = n => winst(Object.assign(arenaO(2, q.lv), { kracht: q.lv.doel }), () => arenaRij(L.met(q.lv, n)), q.n, 5);
    let lo = 1 - q.lv.kern.length, st = 1, hi = lo + 1;
    while (hi < 80 && W(hi) > 0.5){ lo = hi; st *= 2; hi = lo + st; }
    while (hi - lo > 1){ const m = (lo + hi) >> 1; W(m) > 0.5 ? lo = m : hi = m; }
    return Math.abs(W(lo) - 0.5) < Math.abs(W(hi) - 0.5) ? lo : hi;
  }
  if (q.soort === 'win') return winst(Object.assign({ N: q.N, arena: false, tussen: 1.5, tegelijk: 10, wapens: q.wapens }, q.O || {}), r => q.rij.map(u => [u, DIER.has(u) ? -4370 : r() < 0.35 ? -100 : [-1040, -2860, -3690][Math.floor(r() * 3)], 0]), q.n, 3);
}
function reken(taken){
  return new Promise((ok, mis) => {
    const uit = new Array(taken.length), W = Math.min(os.cpus().length, taken.length); let i = 0, af = 0;
    if (!taken.length) return ok(uit);
    for (let w = 0; w < W; w++){
      const wk = new Worker(__filename, { workerData: { py: [VIJ, SP] } });
      const geef = () => { if (i < taken.length){ wk.postMessage([i, taken[i]]); i++; } else wk.terminate(); };
      wk.on('message', ([j, v]) => { uit[j] = v; if (++af === taken.length) ok(uit); geef(); }); wk.on('error', mis); geef();
    }
  });
}
module.exports = { ishRij, ishO, mulberry, ARENA, VIJ, reken, tal, kansen, TREK, PRESET, alles, stp };
if (!isMainThread) parentPort.on('message', ([j, q]) => parentPort.postMessage([j, taak(q)]));
else if (require.main === module) require('./arena_sim_cli.js');
