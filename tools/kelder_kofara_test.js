// De nieuwe kelder van Kofara (Stad 29, VHN): begint hij onder aan de trap, klinken de acht stemregels op hun tijd en op volgorde, komt de
// rat langs alle routes, kun je praten (en niet midden in een gesprek), kom je de trap op en weer naar binnen, en houdt Stad 24 de oude kelder?
// En Kivuli bij de poort (VHP): een op de 50 bezoeken uit een bewaarde zak, de knop, en wie naar de poort mag vragen.
//
//   node tools/kelder_kofara_test.js               alles (ongeveer een halve minuut)
//   node tools/kelder_kofara_test.js poort         een deel (nieuw, oud of poort), op een trage machine
//   node tools/kelder_kofara_test.js foto <map>    schermbeelden van 1920x1080 van alle momenten in <map>
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), deel = process.argv[2] || 'alles', map = process.argv[3] || '.';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0;
const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
async function start(b, eigen, level, w, h){
  const p = await b.newPage({ viewport: { width: w, height: h } }), fout = [];
  await p.addInitScript(() => { try { if (!localStorage.getItem('amirKelderPoort')) localStorage.setItem('amirKelderPoort', '{"n":0,"op":50}'); } catch (e) {} });   // niet per ongeluk de zeldzame scene
  p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(eigen)) fout.push(r.status() + ' ' + r.url().slice(eigen.length)); });
  await p.goto(eigen + '/index.html');
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 60000 }); await p.waitForTimeout(1000);
  await p.evaluate(l => { setLevel(STAD_LEVELS.findIndex(q => q.name.startsWith(l + ':')), STAD_LEVELS); beginPlay('medium'); }, level);
  await p.waitForFunction(() => running && !laadWacht && vhStartLv === level, null, { timeout: 90000 }); await p.waitForTimeout(500);
  return { p, fout };
}
(async () => {
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), eigen = 'http://127.0.0.1:' + s.address().port;
  if (deel === 'foto'){
    fs.mkdirSync(map, { recursive: true }); const { p, fout } = await start(b, eigen, 'Stad 29', 1920, 1080);
    // naam, plek van Amir (Amir), tijd in de ronde, route en tijd van de rat
    for (const [n, a, t, r, rt] of [['start', null, -1], ['kivuli', 7.6, 9.5], ['munt', 7.6, 10.6], ['wuift', 7.6, 20], ['loopt', 7.6, 24.5, 5, 2], ['jeradi', 7.4, 34], ['bang', 7.4, 39.5], ['aren_t', 7.4, 44, 4, 1.4], ['oogjes', 7.6, 53, 6, 0.6]]){
      await p.evaluate(([a, t, r, rt]) => { if (a != null){ world = vhkX(a); ph = camFloor = vhkGrond(world); camEase = null; camVast = true; } if (t >= 0) vhnS.t = t; if (r != null) vhnS.rat = { r, t: rt, duur: 9 }; }, [a, t, r, rt]);
      await p.waitForTimeout(250); await p.screenshot({ path: path.join(map, n + '.png') });
    }
    zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5));
  } else {
    const nieuw = async () => {
      const { p, fout } = await start(b, eigen, 'Stad 29', 800, 450), K = p.keyboard;
      zeg(await p.evaluate(() => vhkNu() && Math.abs(vhkA(world) - VKELDER.aankomst) < 0.05 && Math.abs(ph - vhkGrond(world)) < 1), 'begint in de kelder, op de trap', await p.evaluate(() => ({ kelder: vhkNu(), a: +vhkA(world).toFixed(2), h: Math.round(ph), grond: Math.round(vhkGrond(world)) })));
      zeg(await p.evaluate(() => vhKnop == null || vhKnop.style.display === 'none'), 'geen knop voor dag en nacht');
      // de klok vier keer zo snel: een hele ronde
      await p.evaluate(() => { window.G = []; window.RR = new Set(); const o = vhnSpeel; vhnSpeel = (n, a, v) => { G.push([n, +vhnS.t.toFixed(1)]); return o(n, a, v); }; const st = vhnStap; vhnStap = dt => { for (let i = 0; i < 4; i++) st(dt); if (vhnS.rat) RR.add(vhnS.rat.r); }; vhnS.wacht = 0; world = vhkX(7.6); ph = camFloor = 0; });
      await p.waitForFunction(() => vhnS.t > 9 && vhnS.t < 20, null, { timeout: 20000 });
      zeg(await p.evaluate(() => { world = vhkX(8.9); return vhkE(world, 0) === null; }), 'geen E bij Kivuli zolang Jalusi met hem praat');
      zeg(await p.evaluate(() => { const E = vhkE(vhkX(8.4), 0); khekT = -1e9; if (!E || E.soort !== 'hekrammel' || !E.verstopt) return false; const w = world; world = vhkX(8.4); const ok = binnenE(); world = w; return ok && performance.now() - khekT < 200 && vhkNu(); }), 'E bij het valhek: het rammelt, zonder E in beeld');
      zeg(await p.evaluate(() => { world = vhkX(5.3); const e = vhkE(world, 0); return e && e.wie === 'jeradi'; }), 'wel E bij Jeradi');
      const f0 = await p.evaluate(() => filterTraagTot);
      await p.waitForFunction(() => vhnS.t < 0 && G.filter(g => g[0] !== 'rat').length >= 8, null, { timeout: 40000 });
      const g = await p.evaluate(() => G.filter(g => g[0] !== 'rat').map(g => g[0])), ver = ['jalusi_voor_jou', 'kivuli_geen_vriend', 'jalusi_favoriet', 'kivuli_vertrekt', 'jalusi_havenmeester', 'jeradi_leugens', 'jalusi_vrienden', 'jalusi_toch'];
      zeg(JSON.stringify(g) === JSON.stringify(ver), 'acht regels, op volgorde, elk een keer', g.length);
      zeg(await p.evaluate(() => filterTraagTot) === f0, 'geen dure filters (slow in F9)');
      await p.evaluate(() => { vhnS.wacht = 99; }); await p.waitForFunction(() => RR.size >= 7, null, { timeout: 40000 }).catch(() => {});
      zeg(await p.evaluate(() => RR.size) === 7, 'de rat loopt al zijn routes', await p.evaluate(() => [...RR].sort()));
      zeg(await p.evaluate(() => { world = vhkX(8.9); const e = vhkE(world, 0); if (!e || e.wie !== 'kivuli') return false; vhkPraat('kivuli'); return vhkZeg.t > 0; }), 'na het gesprek kun je met Kivuli praten');
      await p.evaluate(() => { world = vhkX(11.5); ph = camFloor = 0; onGround = true; }); await K.down('ArrowRight'); await p.waitForFunction(() => vhkA(world) > VKELDER.uit + 0.1, null, { timeout: 9000 }); await K.up('ArrowRight');
      zeg(await p.evaluate(() => Math.abs(ph - vhkGrond(world)) < 3 && vhkE(world, ph).soort === 'uit'), 'de trap op, en bovenaan kun je eruit');
      await K.press('e'); await p.waitForFunction(() => !vhkNu(), null, { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(800);
      zeg(await p.evaluate(() => !vhkNu() && !vhnS.in), 'E brengt hem naar de hof, en beneden is het stil');
      await K.press('e'); await p.waitForFunction(() => vhkNu() && vhnS.in, null, { timeout: 6000 }).catch(() => {});
      zeg(await p.evaluate(() => vhkNu() && vhnS.in), 'en met E weer naar binnen');
      zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5));
    }, oud = async () => {
      const { p, fout } = await start(b, eigen, 'Stad 24', 800, 450);
      await p.evaluate(() => { vhkWie = ['kivuli']; world = vhkX(7.6); ph = camFloor = 0; }); await p.waitForTimeout(700);
      zeg(await p.evaluate(() => !vhnLv() && vhkNu() && !!vhkBaks && !vhnIms && level.fakkels.filter(f => f.vhk).length === 7), 'Stad 24 houdt de oude kelder, met zeven fakkels');
      zeg(!fout.length, 'Stad 24: geen fouten of 404', fout.slice(0, 5));
    };
    const poort = async () => {
      const { p, fout } = await start(b, eigen, 'Stad 29', 800, 450), zak = () => p.evaluate(() => JSON.parse(localStorage.getItem(VHP.sleutel)));
      zeg((await zak()).n === 1 && await p.evaluate(() => !vhnS.poort), 'poort: het begin van het level telt als bezoek', await zak());
      const r = await p.evaluate(() => { const bew = localStorage.getItem(VHP.sleutel), s = vhpStart, l = vhpLaad, raak = []; let i = 0; vhpStart = () => raak.push(i); vhpLaad = () => {}; for (; i < 20000; i++) vhpBezoek(); vhpStart = s; vhpLaad = l; localStorage.setItem(VHP.sleutel, bew); return { raak: raak.length, minstens: Math.min(...raak.slice(1).map((x, k) => x - raak[k])) }; });
      zeg(r.raak === 400 && r.minstens > 15, 'poort: 400 keer op 20000 bezoeken, nooit kort na elkaar', r);
      await p.click('#kelderpoort'); await p.waitForFunction(() => vhnS.poort && vhnS.poort.t > 0.5, null, { timeout: 40000 });
      zeg(await p.evaluate(() => vhnS.poort.gezien && Math.abs(vhkA(world) - VKELDER.aankomst) < 0.1), 'poort: de knop zet Amir op de trap en start de scene');
      const vraag = () => p.evaluate(() => { const P = vhnS.poort; P.t = 30; vhpPraat(); const m = praatKeusOpties.map(o => o.naam).join(); praatKeusDicht(); return m; });
      zeg(/gate/.test(await vraag()), 'poort: wie hem zag zakken mag ernaar vragen');
      zeg(await p.evaluate(() => { const t = vhnS.poort.t; vhnS.poort.t = 2; const a = vhpMuziek(); vhnS.poort.t = vhpPlan().g + 0.1; const b = vhpMuziek(), w = world; world = vhX(VKELDER.luik); const c = vhpMuziek(); world = w; vhnS.poort.t = t; return a && b && !c; }), 'poort: zijn muziek speelt het hele bezoek, en niet erbuiten');
      // het gesprek: doorvragen, laten gaan en weglopen, laten gaan en de winkel
      const zegt = r => p.waitForFunction(r => vhkZeg.t > 0 && new RegExp(r).test(vhkZeg.tekst), r, { timeout: 12000 }).then(() => true, () => false), kies = async t => { await p.waitForFunction(() => praatKeusAan, null, { timeout: 9000 }).catch(() => {}); await p.evaluate(t => { const i = praatKeusOpties.findIndex(o => o.naam === t); praatKies(i); }, t); };
      const begin = () => p.evaluate(() => { world = vhkX(5.6); ph = camFloor = 0; onGround = true; Object.assign(vhnS.poort, { t: 30, fase: null, dicht: false }); vhkZeg.t = 0; vhpPraat(); });
      await begin(); await kies('Ask about the falling gate'); await p.waitForTimeout(300); zeg(await p.evaluate(() => vhnS.poort.fase === 'blik' && vhkZeg.t <= 0 && !praatKeusAan), 'gesprek: hij kijkt en zegt niets');
      await p.waitForFunction(() => praatKeusAan, null, { timeout: 9000 }).catch(() => {}); zeg(await p.evaluate(() => document.querySelector('#praatkeus em').textContent === VHP.blik && praatKeusOpties.map(o => o.naam).join() === 'Repeat yourself,Leave it'), 'gesprek: de blik, met twee keuzes');
      await kies('Repeat yourself'); zeg(await zegt('^What gate\\?$') && await p.evaluate(() => vhkZeg.n === 0 && vhkZeg.kop === VHP.antwoord.kop) && await p.waitForFunction(() => vhkZeg.n === null && vhnS.poort.sprak, null, { timeout: 5000 }).then(() => true, () => false), 'gesprek: doorvragen: eerst hoe hij kijkt, dan ontkent hij het');
      await p.waitForFunction(() => vhnS.poort.fase === 'laat' && vhkZeg.t <= 0, null, { timeout: 9000 }).catch(() => {}); await p.evaluate(() => { window.stem = []; const o = vhnSpeel; vhnSpeel = (n, a, v) => { stem.push(n); o(n, a, v); }; world += 90; });
      zeg(await zegt('^Ninety-one steps\\.\\.\\.$') && await zegt('ninety-one\\.\\.\\.$') && await p.evaluate(() => stem.join() === 'kivuli_treden'), 'gesprek: loop je dan weg, dan telt hij, met stem');
      await p.evaluate(() => { vhnS.poort.nee = false; });
      await begin(); await kies('Ask about the falling gate'); await kies('Leave it'); await p.waitForTimeout(1200);
      zeg(await p.evaluate(() => vhkZeg.t <= 0 && vhnS.poort.fase === 'laat'), 'gesprek: na Leave it zwijgt hij zolang je blijft staan');
      await p.evaluate(() => { world += 90; }); zeg(await zegt('^Ninety-one steps'), 'gesprek: loop je weg, dan zegt hij het toch'); zeg(await p.waitForFunction(() => vhnS.poort.fase === 'klaar' && vhkZeg.t <= 0, null, { timeout: 9000 }).then(() => true, () => false) && await p.evaluate(() => vhkZeg.tekst === VHP.tel.tekst[1]), 'gesprek: en dan alleen de treden');
      await begin(); await kies('Ask about the falling gate'); await kies('Leave it'); await p.evaluate(() => vhpPraat()); await kies('Open shop');
      zeg(await p.waitForFunction(() => kivMantel() && kiv.anim === 'jasHold', null, { timeout: 9000 }).then(() => true, () => false), 'winkel: Open shop doet zijn mantel open');
      const w1 = await p.evaluate(() => { const v = kiv.voorraad.slice(), k = v[1]; kivSel(kiv.slots.indexOf(k)); wkkKoop(); const na = kiv.voorraad.slice(), mag = mpcWinkelNiet(MPC_WINKEL.find(q => q.k === na[1])); return { v, k, na, tas: islotTas[k] || 0, mag, zweeg: vhnS.poort.fase }; });
      zeg(w1.v.length >= 3 && w1.na.length === w1.v.length - 1 && !w1.na.includes(w1.k) && w1.tas > 0 && /only one/.test(w1.mag) && w1.zweeg === 'laat', 'winkel: je koopt een ding, het is van de haak en in je tas', w1);
      await p.evaluate(() => winkelUIDicht()); zeg(await zegt('^Ninety-one steps') && await p.evaluate(() => !kiv.aan), 'gesprek: gaat de winkel dicht, dan zegt hij het toch');
      await p.waitForFunction(() => vhnS.poort.fase === 'klaar', null, { timeout: 9000 }).catch(() => {}); await p.evaluate(() => vhpPraat());
      zeg(await p.evaluate(n => kivMantel() && kiv.voorraad.join() === n && islotKivKoop, w1.na.join()), 'winkel: wat weg is blijft weg, en je koopt er maar een');
      await p.evaluate(() => winkelUIDicht()); await p.waitForFunction(() => !kiv.aan, null, { timeout: 9000 }).catch(() => {}); zeg(await p.evaluate(() => !kiv.aan && !winkelUIAan), 'winkel: daarna is alles weer dicht');
      await p.evaluate(() => { window.binnen = world; vhnBegin(); world = vhX(VKELDER.luik); ph = vhHofH(); }); await p.waitForTimeout(300);
      await p.evaluate(() => { vhpZakWeg({ n: 9, op: 10 }); world = binnen; ph = vhkGrond(world); }); await p.waitForFunction(() => !!vhnS.poort, null, { timeout: 5000 }).catch(() => {});
      zeg(await p.evaluate(() => !!vhnS.poort), 'poort: een raak bezoek door het luik start hem vanzelf');
      await p.evaluate(() => { vhnBegin(); world = vhX(VKELDER.luik); ph = vhHofH(); vhpStart(); vhnS.poort.t = VHP.klap + 1; }); await p.waitForTimeout(300);
      await p.evaluate(() => { world = binnen; ph = vhkGrond(world); }); await p.waitForTimeout(400);
      zeg(await p.evaluate(() => !vhnS.poort.gezien) && !/gate/.test(await vraag()), 'poort: wie te laat komt mag er niet naar vragen');
      zeg(!fout.length, 'poort: geen fouten of 404', fout.slice(0, 5));
    };
    const D = { nieuw, oud, poort }; await Promise.all((D[deel] ? [D[deel]] : [nieuw, oud, poort]).map(f => f()));
  }
  await b.close(); s.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
})();
