// De opdrachten van tools/arena_sim.js (zie de kop daar).
'use strict';
const fs = require('fs'), path = require('path');
const S = require('./arena_sim.js'), L = require('./arena_levels.js');
const [wat, ...arg] = process.argv.slice(2);
const lees = n => JSON.parse(fs.readFileSync(path.join(__dirname, n)));
const punten = (F, l) => l.reduce((s, q) => s + F.gewicht[q[0]], 0);
// de gemiddelde samenstelling van ronde n met lobby C, en de kracht die de formule daarbij geeft
function samen(n, C, r){ const c = {}; for (let j = 0; j < 60; j++) for (const u of S.ishRij(n, C, r)) c[u[0]] = (c[u[0]] || 0) + 1 / 60; return c; }
function krachtR(F, N, c, teg, tus){
  let P = 0; for (const u in c) P += c[u] * F.gewicht[u];
  return Math.exp(F.a[N - 1] + F.b[N - 1] * Math.log(P) + F.teg * Math.log(teg / 10) + F.tus * Math.log(tus / 1.5));
}
// het level bijstellen naar een kracht: leden uit de groei erbij of eraf
function stel(F, lv, N, doel){
  let best = null;
  for (let n = 1 - lv.kern.length; n < 150; n++){
    const k = lv.k[N - 1] * Math.pow(punten(F, L.met(lv, n)) / punten(F, lv.leden), F.b[N - 1]), e = Math.abs(Math.log(k / doel));
    if (!best || e < best.e) best = { n, e };
  }
  return best.n;
}
const doe = {
  async ijk(){
    const R = [['bandiet', 'bandiet', 'bandiet', 'hyena', 'hyena', 'hyena', 'schb_g'], ['elite', 'elite', 'elite', 'elite'], ['hyena', 'hyena', 'hyena', 'schb_g', 'schb_g', 'krb_h']];
    const W = [['speer', 'stok'], ['stok', 'stok'], ['speer', 'speer'], ['torch', 'torch']];
    const u = await S.reken(R.flatMap(rij => W.map(wapens => ({ soort: 'win', N: 2, rij, wapens, n: 1500 }))));
    R.forEach((r, i) => console.log(r.join(' ') + '\n   ' + W.map((w, j) => w.join('+') + ' ' + Math.round(100 * u[i * 4 + j]) + '%').join('   ')));
  },
  async rondes(){
    const RR = [1, 3, 5, 7, 10, 15, 20, 30], q = [];
    for (const p in S.PRESET) for (const N of [1, 2, 3, 4]) for (const r of RR) q.push({ p, soort: 'ish', N, r, C: S.PRESET[p], n: 150 });
    const k = await S.reken(q);
    q.forEach((x, i) => { if (i % RR.length === 0) process.stdout.write('\n' + x.p + ', ' + x.N + ' spelers: '); process.stdout.write('r' + x.r + ' ' + k[i].toFixed(2) + '  '); }); console.log();
  },
  async lobby(aantal, zaad, uit){
    const r = S.mulberry(+zaad), pk = a => a[Math.floor(r() * a.length)], V = ['slang', 'bandiet', 'schildman', 'kruisboog'], q = [];
    while (q.length < +aantal){
      const C = { start: 1 + Math.floor(r() * 6), erbij: 1 + Math.floor(r() * 3), tegelijk: 4 + Math.floor(r() * 17), groei: pk([0, 0, 4, 3, 2, 1]), plafond: pk([15, 20, 25, 30]), tempo: pk([0, 0, 3, 6, 10]), vij: {} };
      for (const k in S.TREK.rol) C.vij[k] = r() < 0.25 ? 'uit' : V.includes(k) ? pk(['makkelijk', 'moeilijk', 'beide']) : 'aan';
      const n = 1 + Math.floor(r() * r() * 24); if (!Object.keys(S.kansen(C.vij)).length || S.tal(n, C) > 45) continue;
      q.push({ soort: 'ish', N: 1 + q.length % 4, r: n, C, n: 90 });
    }
    const k = await S.reken(q);
    fs.writeFileSync(uit, JSON.stringify(q.map((x, i) => { const O = S.ishO(x.N, x.C, x.r); return { N: x.N, k: k[i], c: samen(x.r, x.C, r), teg: O.tegelijk, tus: O.tussen, r: x.r, C: x.C }; })));
  },
  async maak(){
    const e = await S.reken(L.LEVELS.map(lv => ({ soort: 'maak', lv, n: 150 }))), o = {}, q = [];
    L.LEVELS.forEach((l, i) => { for (const N of [1, 2, 3, 4]) q.push({ soort: 'arena', N, lv: Object.assign({}, l, { leden: L.met(l, e[i]) }), n: 240 }); });
    const k = await S.reken(q);
    L.LEVELS.forEach((l, i) => { o[l.id] = { erbij: e[i], k: [0, 1, 2, 3].map(j => +k[i * 4 + j].toFixed(3)) }; console.log(l.id.padEnd(4), l.naam.padEnd(22), 'doel', l.doel.toFixed(2), 'leden', L.met(l, e[i]).length, ' kracht', o[l.id].k.join(' ')); });
    fs.writeFileSync(path.join(__dirname, 'arena_levels.json'), JSON.stringify(o, null, 1) + '\n');
  },
  async levels(){
    const F = lees('arena_formule.json'), r = S.mulberry(9), K = {};
    for (const p in S.PRESET){ K[p] = []; for (let n = 1; n <= 80; n++) K[p].push(krachtR(F, 2, samen(n, S.PRESET[p], r), 10, 1.5)); }
    const ronde = (p, k) => { let b = 0; K[p].forEach((x, i) => { if (Math.abs(Math.log(x / k)) < Math.abs(Math.log(K[p][b] / k))) b = i; }); return b === 79 ? '80+' : b + 1; };
    const NM = { groen: 'zandslang', zwart: 'zwarte slang', knock: 'knockslang', fosfor: 'fosforslang', scorp: 'schorpioen', krb: 'kruisboog', krb_h: 'kruisboog met hoorn', schb_g: 'schild (licht)', schb_m: 'schild (zwaar)', zweep: 'zweepman', kooi: 'kooiman', reinier: 'Reinier' };
    const tel = l => { const c = {}; for (const [u] of l) c[u] = (c[u] || 0) + 1; return Object.entries(c).map(([u, n]) => n + ' ' + (NM[u] || u)).join(', '); };
    let vorig = '';
    for (const l of L.LEVELS){
      const nv = parseInt(l.id); if (nv !== vorig){ vorig = nv; console.log('\n### Niveau ' + nv + '\n\n| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |\n|---|---|---|---|---|---|---|---|---|---|---|'); }
      const b = l.leden.filter(q => 'PZ'.includes(q[1][0])), h = l.leden.filter(q => !'PZ'.includes(q[1][0]));
      console.log('| ' + [l.id, l.naam, l.idee, tel(b) || '-', tel(h) || '-', l.leden.length, String(l.t).replace('.', ',') + ' s', l.k.map(x => x.toFixed(2).replace('.', ',')).join(' / '), ...['Easy', 'Normal', 'Hard'].map(p => ronde(p, l.k[1]))].join(' | ') + ' |');
    }
  },
  async pas(bestand){
    const F = lees('arena_formule.json'), m = [], q = [];
    for (const d of JSON.parse(fs.readFileSync(bestand))){
      if (d.k < 0.08) continue;
      const doel = krachtR(F, d.N, d.c, d.teg, d.tus), af = l => Math.abs(Math.log(l.k[d.N - 1] / doel));
      const lv = L.LEVELS.slice().sort((a, b) => af(a) - af(b))[m.length % 3], n = stel(F, lv, d.N, doel);
      m.push({ d, lv }); q.push({ soort: 'arena', N: d.N, lv: Object.assign({}, lv, { leden: L.met(lv, n) }), n: 150 });
    }
    const k = await S.reken(q), E = m.map((x, i) => Math.log(k[i] / x.d.k)), A = E.map(Math.abs).sort((a, b) => a - b);
    console.log(A.length + ' lobby\'s: gemiddeld ' + (100 * E.reduce((a, b) => a + b) / E.length).toFixed(1) + '%, mediaan ' + (100 * A[A.length >> 1]).toFixed(1) + '% ernaast, 90% binnen ' + (100 * A[Math.floor(A.length * 0.9)]).toFixed(1) + '%');
    for (const [nm, fn] of [['spelers', x => x.d.N], ['kracht', x => x.d.k < 0.3 ? '<0,3' : x.d.k < 1 ? '0,3-1' : x.d.k < 3 ? '1-3' : '>3']]){
      const g = {}; m.forEach((x, i) => (g[fn(x)] = g[fn(x)] || []).push(E[i]));
      console.log(nm + ': ' + Object.keys(g).map(z => z + ' (' + g[z].length + ') ' + (100 * g[z].reduce((a, b) => a + b) / g[z].length).toFixed(0) + '%').join('   '));
    }
  },
  async max(){
    const q = []; for (const id of ['4c', '6c', '8a', '9b']) for (const m of [5, 8, 11, 16]) q.push({ soort: 'arena', N: 2, lv: L.LEVELS.find(l => l.id === id), O: { tegelijk: m, onder: Math.ceil(m * 0.6), boven: Math.ceil(m * 0.5) }, n: 200 });
    const k = await S.reken(q); for (let i = 0; i < 16; i += 4) console.log(q[i].lv.id, [5, 8, 11, 16].map((m, j) => m + ' tegelijk: ' + k[i + j].toFixed(2)).join('   '));
  },
  async eind(){
    const l = L.LEVELS[29], q = []; for (const n of [l.erbij, l.erbij + 30, l.erbij + 80]) for (const N of [1, 2, 3, 4]) for (const kracht of [1, 2, 3]) q.push({ soort: 'arenawin', N, lv: Object.assign({}, l, { leden: L.met(l, n) }), O: { kracht }, n: 300 });
    const w = await S.reken(q); for (let i = 0; i < q.length; i += 3) console.log('10c met ' + q[i].lv.leden.length + ' leden, ' + q[i].N + ' spelers: winst bij kracht 1, 2 en 3: ' + [0, 1, 2].map(j => Math.round(100 * w[i + j]) + '%').join(', '));
  }
};
const f = doe[(wat || '').replace('--', '')];
if (!f){ console.log('Kies: ' + Object.keys(doe).map(k => '--' + k).join(' ')); process.exit(1); }
f(...arg).then(() => process.exit(0));
