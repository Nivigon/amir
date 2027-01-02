#!/usr/bin/env node
// De opname van de mentor (The First Hunt, TUT_1, met --level 2 The Spear, TUT_2, en met --level 3 The Blind Strike, TUT_4): speelt het level met Amir en legt per beeld vast welk plaatje
// waar stond. Daaruit tekent het spel de mentor (zie "tutorial: de mentor" in de HTML en notities/tutorial.md).
//
// Per stuk (seg) staat hieronder een rij opdrachten: lopen tot een x, springen, kruipen, rollen, omdraaien en wachten.
// Een stuk eindigt altijd met omdraaien en een idle: vanaf `lus` speelt het spel die idle in een lus terwijl hij wacht.
// Het spoor gaat naar design/tutorial/mentor_spoor.json, op MENTOR.fps (30) beelden per seconde.
//
//   node tools/mentor_opname.js            opnemen en wegschrijven
//   node tools/mentor_opname.js --spoor    elke tiende seconde x, hoogte en op de grond, om de opdrachten af te stellen
//   node tools/mentor_opname.js --droog    niet wegschrijven
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

const ROOT = path.dirname(__dirname);
const args = process.argv.slice(2);
// --level 2: tutorial 2 (The Spear, TUT_2), met een eigen spoor (mentor_spoor_2.json). Daarna tools/gids_bouw.py --spoor 2
const LV = args.includes('--level') ? +args[args.indexOf('--level') + 1] : 1;
// --level 3: The Blind Strike (TUT_4), met mentor_spoor_3.json. Daarna tools/gids_bouw.py --spoor 3
// --level 4: de les met de stokken (STOK_LES), met mentor_spoor_4.json. Hij heeft geen gids_bouw: het spel tekent de beelden van Amir met de stokken, omgekleurd
const UIT = path.join(ROOT, LV === 1 ? 'design/tutorial/mentor_spoor.json' : 'design/tutorial/mentor_spoor_' + LV + '.json');
const NAAM = LV === 4 ? 'Patient Lion' : LV === 3 ? 'Blind Strike' : LV === 2 ? 'The Spear' : 'First Hunt';

// de opdrachten. x is de wereld-x (Amir loopt naar links, dus negatief); `tot` loopt tot die x
const START_1 = [ { tot: -450 }, { draai: 1 }, { idle: 0.6, stil: true }, { lus: 1 }, { idle: 2.6 } ];
// tutorial 2: hij staat verder weg, want de speer staat tussen jullie in (SPEAR_AHEAD, -260)
const START_2 = [ { tot: -520 }, { draai: 1 }, { idle: 0.6, stil: true }, { lus: 1 }, { idle: 2.6 } ];
const SEGS_2 = [
  // 0: naar de plek van de eerste slang
  [ { tot: -1400 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 1: naar de rots, en erop
  [ { tot: -2200 }, { spring: 14, tot: -2440 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 2: van de rots af, naar de plek om te gooien
  [ { tot: -3300 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 3: voorbij de doelen, naar het zegel
  [ { tot: -4650 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 4: op het zegel, even wachten tot de speer trilt, dan erdoorheen rollen en voorbij de rots
  [ { tot: -4790 }, { idle: 0.45 }, { rol: 1, tot: -5160 }, { tot: -5650 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 5: naar het eind
  [ { tot: -6300 }, { draai: 1 }, { lus: 1 }, { idle: 3 } ]
];
const SEGS_1 = [
  // 0: naar de kei, eroverheen
  [ { tot: -690 }, { spring: 14, tot: -1150 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 1: het lage terras op, de richel aan de wand, en het hoge terras op
  [ { tot: -1395 }, { spring: 10, tot: -1700 }, { tot: -1745 }, { spring: 16, tot: -1765 }, { spring: 16, tot: -2300 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 2: eraf, en kruipend onder de omgevallen stam door
  [ { tot: -2850 }, { kruip: true, tot: -3470 }, { tot: -3620 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 3: rollen
  [ { tot: -3760 }, { rol: 1, tot: -4100 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 4: over een smal gat, gewoon lopend
  [ { tot: -4235 }, { spring: 14, tot: -4700 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 5: sprinten
  [ { sprint: true, tot: -5900 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 6: de sprintsprong over het brede ravijn
  [ { sprint: true, tot: -6220 }, { spring: 16, sprint: true, tot: -7050 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  // 7: de race naar de top
  [ { sprint: true, tot: -7265 }, { spring: 14, sprint: true, tot: -7765 }, { spring: 14, sprint: true, tot: -8190 },
    { kruip: true, tot: -8825 }, { sprint: true, tot: -8890 }, { spring: 16, sprint: true, tot: -9290 },
    { spring: 16, sprint: true, tot: -9740 }, { spring: 16, sprint: true, tot: -10200 }, { draai: 1 }, { lus: 1 }, { idle: 3 } ]
];
// The Blind Strike: naar de plek naast de oefenpop (-2000), en daarna naar de toegangspoort (de proefbandiet staat op -4250)
const SEGS_3 = [
  [ { tot: -1450 }, { draai: 1 }, { lus: 1 }, { idle: 2.6 } ],
  [ { tot: -3500 }, { draai: 1 }, { lus: 1 }, { idle: 3 } ]
];
// The Patient Lion, met de stokken. terug: naar rechts lopen tot die x; slag: n keer F achter elkaar; blok: C zo lang vast (s); vang: alsof het
// blok een klap ving, zodat F daarna de counter is; laag: de lage slag; klap: springen en de grondklap. Na `klaar` legt hij de stokken op zijn schouders
const RUST_4 = [ { klaar: 1 }, { idle: 1.75 }, { lus: 1 }, { idle: 3.6 } ];
const SEGS_4 = [
  [ { tot: -1450 }, { draai: 1 }, ...RUST_4 ],                                                                   // 0: meelopen naar de oefenpop
  [ { tot: -1740 }, { slag: 2, idle: 1.3 }, { terug: -1450 }, ...RUST_4 ],                                       // 1: twee slagen op de pop
  [ { tot: -1600 }, { blok: 1.1, idle: 1.5 }, { terug: -1450 }, ...RUST_4 ],                                      // 2: het blok
  [ { tot: -1600 }, { blok: 0.7, vang: 0.5, idle: 1.7 }, { terug: -1450 }, ...RUST_4 ],                           // 3: blok en counter
  [ { tot: -1750 }, { laag: 1, idle: 1.5 }, { terug: -1450 }, ...RUST_4 ],                                        // 4: de lage slag
  [ { tot: -1750 }, { klap: 1, idle: 2.0 }, { terug: -1450 }, ...RUST_4 ],                                        // 5: de grondklap
  [ { tot: -3300 }, { draai: 1 }, ...RUST_4 ]                                                                    // 6: naar de plek van het gevecht
];
const START_4 = [ { tot: -450 }, { draai: 1 }, { idle: 1.9, stil: true }, { lus: 1 }, { idle: 3.6 } ];
const START = LV === 4 ? START_4 : LV === 3 ? START_1 : LV === 2 ? START_2 : START_1, SEGS = LV === 4 ? SEGS_4 : LV === 3 ? SEGS_3 : LV === 2 ? SEGS_2 : SEGS_1;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
                '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.css': 'text/css' };
function server(){
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT)){ res.writeHead(403); res.end(); return; }
      fs.readFile(p, (err, data) => {
        if (err){ res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
        res.end(data);
      });
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

// draait in de pagina: de opdrachten per beeld, en de vangst van elk beeld van Amir
function opname([START, SEGS]){
  const B = window.__op = { klaar: false, fout: null, beelden: [], idx: {}, start: null, segs: [], spoor: [], t: 0 };
  const toets = (k, neer) => dispatchEvent(new KeyboardEvent(neer ? 'keydown' : 'keyup', { key: k }));
  const lijst = [START, ...SEGS];
  let si = 0, ci = 0, cur = { f: [], lus: 0 }, st = null, laatste = null, tel = 0;
  const losAlles = () => { for (const k of ['ArrowLeft', 'ArrowRight', 'Shift', 'ArrowDown', 'ArrowUp', 'c']) if (keys[k]) toets(k, false); };
  mentorOpname = (img, x, y, w, h, fl, pcx, voet, scale) => {
    const s = pvpBron(img);
    if (!s) return;
    if (B.idx[s] == null){ B.idx[s] = B.beelden.length; B.beelden.push(s); }
    laatste = [Math.round(playerX()), Math.round(ph), B.idx[s], +((x - pcx) / scale).toFixed(1), +((y - voet) / scale).toFixed(1),
               +(w / scale).toFixed(1), +(h / scale).toFixed(1), fl ? 1 : 0, onGround ? 1 : 0];
  };
  window.__opStap = () => {
    if (B.klaar || laadWacht) return;                     // het level laadt nog: de lus staat stil
    B.t += 1 / 60;
    if (B.t > 400){ B.fout = 'te lang'; B.klaar = true; return; }
    const c = lijst[si][ci];
    if (!c){                                               // dit stuk is af
      if (si === 0) B.start = { f: cur.f.slice(cur.lus) }; else B.segs.push(cur);
      si++; ci = 0; cur = { f: [], lus: 0 }; st = null;
      if (si >= lijst.length){ losAlles(); B.klaar = true; }
      return;
    }
    // het vorige beeld vastleggen, op 30 per seconde (elk tweede beeld), behalve in het stille aanloopje van de start
    tel++;
    if (laatste && tel % 2 === 0 && !(si === 0 && !(c.idle || c.lus))) cur.f.push(laatste);
    if (laatste && tel % 2 === 0 && c.stil) cur.f.pop();
    if (tel % 6 === 0) B.spoor.push([si, ci, Math.round(world), Math.round(ph), onGround ? 1 : 0, duckT.toFixed(1), jump ? jump.phase : '-', keys['ArrowUp'] ? 'U' : '', st ? (st.los ? 'L' : st.spring) : '']);
    if (!st){                                              // een nieuwe opdracht begint
      st = { t: 0 };
      if (c.lus){ cur.lus = cur.f.length; ci++; st = null; return; }
      if (c.klaar){ cur.klaar = cur.f.length; ci++; st = null; return; }
      if (c.draai){ losAlles(); toets('ArrowRight', true); st.draai = 2; }
      if (c.rol){ st.rol = true; }
      if (c.spring){ st.spring = c.spring; }
    }
    st.t += 1 / 60;
    if (c.draai){ if (--st.draai <= 0){ toets('ArrowRight', false); ci++; st = null; } return; }
    if (c.slag || c.blok || c.laag || c.klap){             // de stokken: een beweging, en daarna stil tot c.idle om is
      const t = Math.round(st.t * 60), tik = () => { toets('f', true); toets('f', false); };
      if (t === 1) losAlles();
      if (c.slag && (t === 4 || t === 22 && c.slag > 1 || t === 28 && c.slag > 1)) tik();
      if (c.blok){
        if (t === 4) toets('c', true);
        if (c.vang && t === Math.round(c.vang * 60)){ stokBlok.gevangen = true; stokBlok.venster = 0.5; tik(); }
        if (t === Math.round(c.blok * 60)) toets('c', false);
      }
      if (c.laag){ if (t === 4) toets('ArrowDown', true); if (t === 14) tik(); if (t === 50) toets('ArrowDown', false); }
      if (c.klap){
        if (t === 4) toets('ArrowUp', true);
        if (t === 22) toets('ArrowUp', false);
        if (!st.klap && t > 10 && ph > st.hoog && ph > 0.62 * CHAR_H * bruScale()){ st.top = true; }
        if (!st.klap && st.top && ph <= st.hoog + 2){ st.klap = t; toets('ArrowDown', true); tik(); }
        if (st.klap && t === st.klap + 20) toets('ArrowDown', false);
        st.hoog = ph;
      }
      if (st.t >= c.idle){ ci++; st = null; }
      return;
    }
    if (c.terug != null){
      if (!keys['ArrowRight']) toets('ArrowRight', true);
      if (world >= c.terug){ toets('ArrowRight', false); ci++; st = null; }
      return;
    }
    if (c.idle){ losAlles(); if (st.t >= c.idle){ ci++; st = null; } return; }
    // lopen naar links, met of zonder sprint en gebukt; springen of rollen aan het begin van de opdracht
    if (!keys['ArrowLeft']) toets('ArrowLeft', true);
    if (c.sprint && !keys['Shift']) toets('Shift', true);
    if (!c.sprint && keys['Shift']) toets('Shift', false);
    if (c.kruip && !keys['ArrowDown']) toets('ArrowDown', true);
    if (!c.kruip && keys['ArrowDown']) toets('ArrowDown', false);
    if (st.spring != null){
      if (st.spring === c.spring && !st.los){ if (onGround){ toets('ArrowUp', true); st.los = !!(jump && jump.phase === 'crouch'); if (!st.los) toets('ArrowUp', false); } }   // pas springen als hij staat
      if (st.los && --st.spring <= 0){ toets('ArrowUp', false); st.spring = null; }
    }
    if (st.rol){ toets('v', true); toets('v', false); st.rol = false; }
    if (c.tot != null && world <= c.tot && (onGround || c.kruip) && (!c.spring || st.los) && !(st.los && st.t < 0.15)){ ci++; st = null; }
    if (st && st.t > 30){ B.fout = 'vast bij stuk ' + si + ' opdracht ' + ci + ' op x ' + Math.round(world); B.klaar = true; }
  };
}

(async () => {
  const srv = await server();
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.log('fout: ' + e.message));
  await page.addInitScript(() => {
    let vt = 1000;
    window.requestAnimationFrame = cb => setTimeout(() => {
      vt += 1000 / 60; cb(vt);
      if (window.__opStap){ try { window.__opStap(); } catch (e){ console.error('opname: ' + e.message); } }
    }, 0);
  });
  await page.goto(url);
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TUT_LEVELS !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(naam => {
    const lijst = naam === 'Patient Lion' ? STOK_LEVELS : TUT_LEVELS;
    const i = lijst.findIndex(l => l.name.includes(naam));
    const def = lijst[i];
    if (def.stokken) STOK.idle.wacht = 0.15;                // hij legt de stokken meteen op zijn schouders
    def._mentor = def.mentor; delete def.mentor;            // opnemen zonder mentor in beeld
    delete def.spawns;                                     // zonder vijanden (The Blind Strike: de proefbandiet)
    delete def.zegels; delete def.speervallen;              // zonder val: hij mag niet geraakt worden (een raakbeeld kent gids_bouw.py niet)
    def.geenSpeer = true;                                  // en zonder speer: de beelden van Amir die gids_bouw.py kent (zoals in The First Hunt)
    setLevel(i, lijst); beginPlay('medium');
  }, NAAM);
  await page.waitForTimeout(800);
  await page.evaluate(opname, [START, SEGS]);
  for (;;){
    await page.waitForTimeout(500);
    const k = await page.evaluate(() => window.__op.klaar);
    if (k) break;
  }
  const B = await page.evaluate(() => window.__op);
  if (args.includes('--spoor')) for (const r of B.spoor) console.log(r.join('\t'));
  if (B.fout){ console.log('FOUT: ' + B.fout); }
  console.log('beelden: ' + B.beelden.length + ', start ' + (B.start ? B.start.f.length : 0) + ', stukken ' + B.segs.map(s => s.f.length + '/' + s.lus).join(' '));
  if (!B.fout && !args.includes('--droog')){
    fs.mkdirSync(path.dirname(UIT), { recursive: true });
    const regel = f => '[' + f.join(',') + ']';
    const tekst = '{\n"fps": 30,\n"beelden": ' + JSON.stringify(B.beelden) + ',\n"start": {"f": [\n' + B.start.f.map(regel).join(',\n') + ']},\n"segs": [\n' +
      B.segs.map(s => '{' + (s.klaar != null ? '"klaar": ' + s.klaar + ', ' : '') + '"lus": ' + s.lus + ', "f": [\n' + s.f.map(regel).join(',\n') + ']}').join(',\n') + '\n]}\n';
    fs.writeFileSync(UIT, tekst);
    console.log('geschreven: ' + path.relative(ROOT, UIT) + ' (' + Math.round(tekst.length / 1024) + ' kB)');
  }
  await browser.close(); srv.close();
})();
