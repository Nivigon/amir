// The Ember Road (GLOED) en zijn marktplein (MARKT): het menu en de keuze uit drie wapens, elk level laadt met zijn hinderlagen, na elk
// level het marktplein met alle vier de handelaars en hun spullen, wat je koopt gaat mee, en game over en Escape.
//
//   node tools/gloed_test.js                  alles
//   node tools/gloed_test.js markt [map]      alleen een deel: menu, levels, markt of mee, met schermbeelden in [map]
//   node tools/gloed_test.js levels:1-4 of markt:stok   een stuk daarvan, om naast elkaar te draaien
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), [deel, stuk] = (process.argv[2] || 'alles').split(':'), map = process.argv[3];
if (map) fs.mkdirSync(map, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0;
const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
(async () => {
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!p.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), fout = [], eigen = 'http://127.0.0.1:' + s.address().port;
  p.on('pageerror', e => fout.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(eigen)) fout.push(r.status() + ' ' + r.url().slice(eigen.length)); });
  await p.goto(eigen + '/index.html');
  await p.waitForFunction(() => typeof kleiCoopStart === 'function' && typeof GLOED_LEVELS !== 'undefined', null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { window.koop = k => mpcWinkelKoop(MPC_WINKEL.find(q => q.k === k)); });
  const foto = n => map ? p.screenshot({ path: map + '/' + n + '.png' }) : null, wacht = ms => p.waitForTimeout(ms);
  const klaar = () => p.waitForFunction(() => pvp && pvp.coop && pvp.coop.ep && running && !laadWacht && !(typeof duoKeuzeOpen === 'function' && duoKeuzeOpen()), null, { timeout: 240000 }).then(() => wacht(700));
  const start = (i, w) => p.evaluate(([i, w]) => { duoKeuze.wapenGloed = w; kleiCoopStart(i, 'e'); }, [i, w]).then(klaar);
  const markt = () => p.waitForFunction(() => marktNu() && running && !laadWacht && vhStartLv === level && kiv.aan, null, { timeout: 240000 }).then(() => wacht(700));
  // op plek a (Amir vanaf links in de hof), op de brug of eronder
  const zet = (a, op) => p.evaluate(([a, op]) => { world = vhX(a); ph = op === 'brug' ? vhStraatH() : vhGrond(world); vhNeer = op !== 'brug'; vhVg = null; camFloor = ph;
    onGround = true; pvh = 0; jump = null; camEase = null; camVast = true; vhCamZet = true; }, [a, op]).then(() => wacht(500));

  if (deel === 'alles' || deel === 'menu'){
    await p.evaluate(() => document.getElementById('btnGloed').click()); await wacht(600); await foto('menu');
    zeg(await p.evaluate(() => document.querySelectorAll('#cardsGloed > *').length) === 10, 'tien kaartjes');
    await p.click('#btnplayGloed'); await wacht(500); await foto('keuze');
    const n = await p.evaluate(() => [...document.querySelectorAll('#dkwapengloed button')].filter(b => b.offsetParent).map(b => b.textContent.trim()));
    zeg(n.length === 3, 'de keuze uit drie wapens', n);
    await p.reload(); await p.waitForFunction(() => typeof GLOED_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(1500);
    await p.evaluate(() => { window.koop = k => mpcWinkelKoop(MPC_WINKEL.find(q => q.k === k)); });
  }
  if (deel === 'alles' || deel === 'levels'){
    const [van, tot] = (stuk || '1-10').split('-').map(Number);
    for (let i = van - 1; i < tot; i++){
      await start(i, ['speer', 'stok', 'vuur'][i % 3]); await foto('level' + (i + 1));
      const r = await p.evaluate(() => ({ naam: level.name, stok: stokAan(), vuur: !!pvp.vuur, hl: (level.hinderlagen || []).length, fase: pvp.coop.fase,
        los: level.fakkels.filter(f => !level.stad.gevels.some(g => { const m = stadGevelMaat(g, nowScale()); return f.x > m.left && f.x < m.right; })).map(f => f.x) }));
      zeg(!r.los.length, '  elke fakkel hangt aan een huis', r.los);
      zeg(r.fase === 'ep' && r.stok === (i % 3 > 0) && r.vuur === (i % 3 === 2), 'start ' + r.naam, r);
      // elke hinderlaag: ernaartoe, wachten tot het gevecht begint, tellen of iedereen er is en binnen de lijn staat, en ze opruimen
      for (let h = 0; h < r.hl; h++){
        await p.evaluate(h => { for (const q of MPC_LIJSTEN) q.l().length = 0; for (const k in keys) keys[k] = false; world = level.hinderlagen[h].x + 60; ph = terrainH(world); pvh = 0; onGround = true; godMode = true; keys.ArrowLeft = true; }, h);
        const vecht = await p.waitForFunction(h => hinder.stand[h] === 'vecht', h, { timeout: 30000 }).then(() => true, () => false);
        await p.evaluate(() => { keys.ArrowLeft = false; godMode = true; }); await wacht(3500); if (h === r.hl - 1) await foto('level' + (i + 1) + '_vecht');
        const st = await p.evaluate(h => { const l = []; for (const q of MPC_LIJSTEN) if (!q.los) for (const o of q.l()) if (mpcLeeft(o)) l.push([q.k, Math.round(o.x), Math.round(o.base || 0)]);
          return { wil: level.spawns.filter(s => s.hl === h).reduce((n, s) => n + (s.n || 1), 0), n: l.length, over: level.spawns.filter(s => s.hl === h && !s.used).length, ver: l.filter(o => Math.abs(o[1] - world) > 1900 || o[1] < hinderGrens(h) - 5), l }; }, h);
        const uit = await p.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; }).then(() => p.waitForFunction(h => hinder.stand[h] === 'vrij', h, { timeout: 8000 }).then(() => true, () => false));
        zeg(vecht && uit && st.n >= st.wil && !st.over && !st.ver.length, '  hinderlaag ' + (h + 1) + ': ' + st.n + ' van ' + st.wil + ' vijanden, en hij gaat open', st.ver.length || st.n < st.wil ? st : undefined);
      }
      // naar het eind: het marktplein, of na level 10 het eindscherm
      await p.evaluate(() => { for (const s of level.spawns) s.used = true; for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; world = levelEndX() - 20; ph = terrainH(world); pvh = 0; onGround = true; });
      if (i < 9) zeg(await p.waitForFunction(i => marktNu() && pvp.coop.ep.i === i && running && !laadWacht && vhStartLv === level, i, { timeout: 40000 }).then(() => true, () => false), '  bij de fakkels: door naar het marktplein');
      else { zeg(await p.waitForFunction(() => pvp.coop.ep.alles && document.getElementById('mpeind').classList.contains('on'), null, { timeout: 20000 }).then(() => true, () => false), '  na level 10: het eindscherm'); await foto('eind'); }
    }
  }
  const naarMarkt = async (i, w) => { await start(i, w); await p.evaluate(() => { pvp.coop.goud = 900; mpEpVolgende(); }); await markt(); };
  if (deel === 'alles' || deel === 'markt') for (const w of stuk ? [stuk] : ['speer', 'stok', 'vuur']){
    const i = { speer: 0, stok: 4, vuur: 7 }[w];
    await naarMarkt(i, w); await foto('markt_' + w + '_binnen');
    zeg(await p.evaluate(i => pvp.coop.ep.i === i && pvp.coop.fase === 'winkel' && pvp.coop.goud === 900 && mpcLevend().n === 0, i), w + ': op het marktplein, met je goud en zonder vijanden');
    zeg(await p.evaluate(() => shani && true) && true, w + ': plek van Shani', await p.evaluate(() => ({ kaart: shaniKaart(), huis: !!shaniHuisOpen(), jer: [jer.aan, jer.plek, jer.h], kiv: [kiv.aan, kiv.voorraad], zicht: [vhA(world)] })));
    // Duka: zijn deur beneden in de hof
    await zet(8.41, 'hof'); await foto('markt_' + w + '_hof');
    await p.keyboard.press('e'); await wacht(1500); await foto('markt_' + w + '_duka');
    zeg(await p.evaluate(() => !!binnenBij(world) && dukaHier()), w + ': Duka staat achter zijn deur');
    await p.evaluate(() => { const W = binnenBij(world).winkel; world = W.x + 40; }); await wacht(300);
    await p.keyboard.press('e'); await wacht(900); await foto('markt_' + w + '_doek');
    const d = await p.evaluate(() => ({ ui: winkelUIAan, wat: MPC_WINKEL.filter(q => mpcWinkelVoorMij(q) && wkkZichtbaar(q)).map(q => q.k) }));
    zeg(d.ui && d.wat.length > 5 && !d.wat.includes('speer'), w + ': zijn toonbank gaat open', d.wat);
    const kal = await p.evaluate(() => { const n = hppotionCarry; koop('kalebas'); return [n, hppotionCarry, lives]; });
    zeg(kal[1] === kal[0] + 1, w + ': een kalebas gaat in je tas', kal);
    await p.evaluate(() => { for (let i = 0; i < 2; i++) koop('tas'); winkelUIDicht(); }); await wacht(300);
    // Bibi Shani: de verftoren op straat
    await p.evaluate(() => { const K = shaniKamer(); world = K.deur != null ? K.deur : vhX(8.383); }); await zet(8.383, 'brug'); await foto('markt_' + w + '_straat');
    await p.keyboard.press('e'); await wacht(1500); await foto('markt_' + w + '_toren');
    zeg(await p.evaluate(() => !!binnenBij(world) && shaniHuisOpen()), w + ': Bibi Shani is thuis');
    await p.evaluate(() => { world = shani.x + 90; }); await wacht(400);
    const sp = await p.evaluate(() => praatDoel()); await p.keyboard.press('e'); await wacht(1500); await foto('markt_' + w + '_shani');
    const sh = await p.evaluate(() => ({ ui: shaniWaar.mijnUI, slots: shaniWaar.slots }));
    zeg(sh.ui && sh.slots && sh.slots.filter(Boolean).length > 0, w + ': ze verkoopt', [sp, sh]);
    await p.evaluate(() => { const k = shaniWaar.slots && shaniWaar.slots.find(Boolean); if (k) koop(k); winkelUIDicht(); }); await wacht(300);
    // Jeradi: wandelt beneden
    await zet(10, 'hof'); await p.evaluate(() => { world = jer.x + 60; ph = vhGrond(world); }); await wacht(300);
    await p.keyboard.press('e');
    const ja = await p.waitForFunction(() => jerWaar.mijnUI, null, { timeout: 9000 }).then(() => true, () => false); await wacht(400); await foto('markt_' + w + '_jeradi');
    const js = await p.evaluate(() => jerWaar.slots);
    zeg(ja && js.includes('fangs') && js.includes('fangsXL') && js.includes('gif') === (w === 'speer'), w + ': Jeradi doet zijn kistje open', js);
    const jk = await p.evaluate(() => { const n = islotAantal('fangs'); koop('fangs'); return [n, islotAantal('fangs'), jerWaar.slots.includes('fangs'), islotKivKoop]; });
    zeg(jk[1] === jk[0] + 1 && !jk[2] && !jk[3], w + ': een zak slangen van hem, een per bezoek', jk);
    await p.evaluate(() => winkelUIDicht()); await wacht(300);
    // Kivuli: door het luik
    await p.evaluate(() => { world = vhX(VKELDER.luik); ph = vhGrond(world); }); await wacht(400); await foto('markt_' + w + '_luik');
    await p.keyboard.press('e'); await wacht(1500); await foto('markt_' + w + '_kelder');
    zeg(await p.evaluate(() => vhkNu(world)), w + ': het luik gaat open naar de kelder');
    await p.evaluate(() => { world = kiv.x + 110; }); await p.waitForFunction(() => kivKanPraat() && kiv.fase === 'rust', null, { timeout: 20000 }); await p.keyboard.press('e'); await p.waitForFunction(() => kivMantel(), null, { timeout: 15000 }).catch(() => {}); await wacht(400); await foto('markt_' + w + '_kivuli');
    const kv = await p.evaluate(() => ({ ui: kivMantel(), slots: kiv.slots }));
    zeg(kv.ui && kv.slots.filter(Boolean).length > 1, w + ': Kivuli doet zijn mantel open', kv.slots);
    const kk = await p.evaluate(() => { const k = kiv.slots.find(s => s && s !== 'kalebas' && !/^ward/.test(s)); const n = islotAantal(k); koop(k); return [k, n, islotAantal(k)]; });
    zeg(kk[2] > kk[1], w + ': en verkoopt', kk);
    await p.evaluate(() => winkelUIDicht()); await wacht(300);
    // de poort
    const voor = await p.evaluate(() => { islot[0] = 'fangs'; return { g: pvp.coop.goud, tas: { ...islotTas }, kal: hppotionCarry, t: pvp.coop.koop.tas, imm: { ...shaniImm } }; });
    await zet(-2, 'brug'); await foto('markt_' + w + '_poort');
    await p.keyboard.press('e'); await wacht(300);
    zeg(await p.evaluate(() => marktNu()), w + ': de eerste E bij de poort vraagt het eerst'); await foto('markt_' + w + '_poortvraag');
    await p.keyboard.press('e'); await p.waitForFunction(() => !marktNu(), null, { timeout: 9000 }).catch(() => {}); await klaar();
    const na = await p.evaluate(() => ({ i: pvp.coop.ep.i, f: pvp.coop.fase, g: pvp.coop.goud, tas: { ...islotTas }, kal: hppotionCarry, t: pvp.coop.koop.tas, imm: { ...shaniImm }, slot: islot[0], kiv: !!kiv.aan }));
    zeg(na.i === i + 1 && na.f === 'ep' && na.g === voor.g && JSON.stringify(na.tas) === JSON.stringify(voor.tas) && na.kal === voor.kal && na.t === voor.t && JSON.stringify(na.imm) === JSON.stringify(voor.imm) && na.slot === 'fangs' && !na.kiv, w + ': het volgende level, met alles wat je had', [voor, na]);
    await foto('markt_' + w + '_verder');
  }
  if (deel === 'alles' || deel === 'mee'){
    // de vondsten: zoveel mensen verslaan als in een paar levels, een tas en een amulet liggen er dan zeker
    await start(1, 'stok');
    const d = await p.evaluate(() => { const uit = { tas: 0, tas5: 0, ward: 0 }; let nr = 0;
      for (let i = 0; i < 140; i++){ pvp.coop.tasRonde = pvp.coop.wardRonde = null; const n = losTassen.length; tasMensTrek({ mpSoort: 'bandiet', x: world, base: 0 }); wardMensTrek({ mpSoort: 'bandiet', x: world, base: 0 });
        for (const q of losTassen.slice(n)){ if (q.d.tas === 4) uit.tas++; if (q.d.tas === 5) uit.tas5++; if (q.d.ward) uit.ward++; } nr++; }
      losTassen.length = 0; return uit; });
    zeg(d.tas >= 3 && d.tas5 === 1 && d.ward >= 3, 'in 140 mensen vallen er tassen en amuletten', d);
    // een amulet gebonden aan de Moonwind Viper en een gevonden Hunter's Pack: mee naar de markt en het level erna
    await p.evaluate(() => { const st = wardNieuw('slang'); st.aan = true; st.b = 'knock'; st.n = 2; wardZet(st); buitZet('tas'); pvp.coop.goud = 300; mpEpVolgende(); }); await markt();
    zeg(await p.evaluate(() => { const st = wardNu(); return !!st && st.n === 2 && buitHeb('tas'); }), 'het amulet en de tas zijn er op het marktplein');
    await p.evaluate(() => { const st = wardNu(); st.n = wardDoel(st); }); await zet(8.383, 'brug'); await p.keyboard.press('e'); await wacht(1500);
    await p.evaluate(() => { world = shani.x + 90; }); await wacht(400);
    zeg(await p.evaluate(() => wardShaniModus()) === 'vol', 'Shani ziet dat het amulet vol is');
    await p.evaluate(() => wardShaniE(true));
    zeg(await p.waitForFunction(() => { const st = wardNu(); return st && !!st.w; }, null, { timeout: 25000 }).then(() => true, () => false), 'haar ritueel loopt');
    await foto('ritueel');
    zeg(await p.evaluate(() => { const st = wardNu(); return !!(st && st.w) && pvp.coop.goud === 275; }), 'haar ritueel maakt het wakker voor 25 goud', await p.evaluate(() => [wardNu(), pvp.coop.goud]));
    await p.evaluate(() => { const st = wardNu(); if (st){ st.w = false; st.n = 2; } winkelUIDicht(); marktVraag = performance.now() + 9e3; marktPoortE(); }); await p.waitForFunction(() => !marktNu()); await klaar();
    const m = await p.evaluate(() => ({ i: pvp.coop.ep.i, w: wardNu(), tas: buitHeb('tas'), slangen: [...new Set(level.spawns.map(s => s.kind).filter(k => ['zwart', 'knock', 'fosfor'].includes(k)))] }));
    zeg(m.i === 2 && m.w && m.w.n === 2 && m.tas && m.slangen.join() === 'knock', 'in het volgende level: het amulet, de tas, en alle slangen van zijn soort', m);
    // dood: het level opnieuw, met wat je aan het begin had
    await p.evaluate(() => { godMode = false; pvp.coop.goud = 999; islotTas = {}; mpCoopOpnieuw(); }); await klaar();
    zeg(await p.evaluate(() => pvp.coop.ep.i === 2 && pvp.coop.goud === 275 && !!wardNu()), 'opnieuw: de stand van het begin van het level');
    await p.evaluate(() => kleiCoopStop()); await wacht(900); await foto('terug');
    zeg(await p.evaluate(() => !pvp && levelList === GLOED_LEVELS && document.getElementById('menuGloed').offsetParent !== null), 'terug naar de kaartjes');
    // Stad 24 zelf is niet veranderd: geen marktpoort, het gekozen licht, het luik zoals het was
    await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_24), STAD_LEVELS); beginPlay('medium'); });
    await p.waitForFunction(() => running && !laadWacht && vhStartLv === level, null, { timeout: 240000 }); await wacht(600);
    zeg(await p.evaluate(() => !marktNu() && !kiv.aan && !level.verfhof.markt && vhLichtTerug === null && shaniKaart() !== 'markt'), 'The Dye Yard zelf is gebleven zoals hij was');
    await zet(8.383, 'brug'); await p.keyboard.press('e'); await wacht(1500); await foto('stad24_toren');
  }
  zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 6));
  await b.close(); s.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
