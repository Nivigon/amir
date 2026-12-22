// The Raid in Co-op solo: de poort in elke stand, de kei die wegrolt, een vijand uit een tent, uit de rots en uit een
// kooi, en bandieten die op de poort slaan als niemand buiten de muur staat. Maakt schermafdrukken en meldt OK of FOUT.
// node tools/raid_test.js [uitmap]          (standaard /tmp/raid)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/raid';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const fout = [];
  p.on('pageerror', e => { fout.push(e.message); console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404) console.log('404:', r.url()); });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1500);
  await p.evaluate(() => mpSoloOpen()); await wacht(800);
  await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  // de rondes stil: wij zetten de vijanden zelf neer
  await p.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; godMode = true; const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  await wacht(1500);
  meld(await p.evaluate(() => level.name === 'Co-op: The Raid on Ndarakwe' && level.lagen === MPC_KAARTEN.raid.lagen[mpcVersieNu]), 'The Raid, met het uitzicht van zijn tijd');
  meld(await p.evaluate(() => level.fakkels.length === 4), 'de fakkels van het level staan tegen de muren');
  const wal = await p.evaluate(() => { const q = raidWal(); return { x: q.x, px: raidWx(q, RAID.stuk.wal, RAID.stuk.wal.poort.x, nowScale()) }; });
  // de poort in elke stand, van buiten
  for (const n of [7, 6, 4, 2, 0]){
    await p.evaluate(([n, x]) => { raidPoortZet(n); world = x + 330; ph = 0; facing = -1; }, [n, wal.px]);
    await wacht(700); await foto('poort_' + n);
  }
  meld(await p.evaluate(w => level.zwevers.some(z => z.rd && z.onder > 300) && !level.terraces.some(t => t.rd && t.h > 400 && Math.abs(t.r - w) < 5), wal.px), 'kapot: de wal is een zwevende laag boven de gang');
  await p.evaluate(x => { world = x - 250; ph = 0; facing = -1; }, wal.px);
  await wacht(900); await foto('poort_gang');
  const vg = await p.evaluate(() => raidWal()._vaag);
  meld(vg > 0.5, 'in de gang vervaagt de voorkant (' + vg.toFixed(2) + ')');
  await p.evaluate(() => raidPoortZet(RAID.poort.levens));
  meld(await p.evaluate(w => level.terraces.some(t => t.rd && t.h > 400 && Math.abs(t.r - w) < 5), wal.px), 'weer heel: de wal is weer een blok');
  // na de markt: de poort open voor de spelers (raidPoortLos), Amir loopt er met de toetsen onderdoor naar buiten; de eerste
  // vijand doet hem dicht, en wie dan tussen de planken staat schuift eruit. Ook met een beschadigde poort; kapot blijft kapot
  const loop = async (van, ms) => { await p.evaluate(x => { world = x; ph = 0; jump = null; onGround = true; facing = 1; }, van); await p.keyboard.down('ArrowRight'); await wacht(ms); await p.keyboard.up('ArrowRight'); return p.evaluate(() => Math.round(world)); };
  let lx = await loop(wal.px - 260, 2500);
  meld(lx < wal.px, 'dicht: Amir komt er niet door (' + (lx - Math.round(wal.px)) + ')');
  await p.evaluate(x => { raidPoortZet(5); rmDicht(); pvp.coop.rmNa = false; world = x - 700; }, wal.px);
  await wacht(900); await foto('poort_los');
  meld(await p.evaluate(() => raidPoortPijl.a > 0.9 && raidPijl.a === 0), 'de poort open: de pijl naar buiten, geen pijl bij de springdoek');
  lx = await loop(wal.px - 260, 2500);
  meld(lx > wal.px + 60, 'na de markt: Amir loopt onder de poort door naar buiten (' + (lx - Math.round(wal.px)) + ')');
  await wacht(500);
  meld(await p.evaluate(() => raidPoortPijl.a === 0), 'buiten: geen pijl meer');
  await p.evaluate(x => { world = x - 700; ph = 0; pvp.coop.klok = 2.9; }, wal.px); await wacht(1500);
  const bijna = await p.evaluate(() => { const q = raidWal(), r = { b: q.losB, los: q.los, v: q._los }; pvp.coop.klok = 1e9; return r; });
  meld(bijna.b && bijna.los && bijna.v < 0.95 && bijna.v >= 0.35, 'de laatste 3 s: de poort waarschuwt en is nog open (' + JSON.stringify(bijna) + ')');
  await foto('poort_bijna');
  await p.evaluate(x => { world = x - 40; ph = 0; }, wal.px); await wacht(500); await foto('poort_los_in');
  await p.evaluate(() => { pvp.coop.fase = 'golf'; mpcSpawn({ k: 'bandiet', hard: false }); bandieten.length = 0; pvp.coop.fase = 'wacht'; });
  await wacht(500);
  const dicht = await p.evaluate(() => { const B = raidPoortBlok(); return { los: raidWal().los, hp: raidWal().hp, in: world > B.l && world < B.r, h: Math.round(ph) }; });
  meld(!dicht.los && dicht.hp === 5 && !dicht.in && dicht.h < 5, 'de eerste vijand: de poort dicht, zijn levens gelijk, Amir ernaast op de grond (' + JSON.stringify(dicht) + ')');
  await foto('poort_weer_dicht');
  await p.evaluate(x => { raidPoortLos(true); world = x - 260; }, wal.px); await wacht(200);   // open naar binnen: een sprong dwars door een dichte muur zet het spel terug
  await p.evaluate(() => raidPoortLos(false)); await wacht(200);
  lx = await loop(wal.px - 260, 2500);
  meld(lx < wal.px, 'weer dicht: Amir komt er niet door (' + (lx - Math.round(wal.px)) + ')');
  meld(await p.evaluate(() => { raidPoortZet(0); raidPoortLos(true); const r = !raidWal().los; raidPoortZet(RAID.poort.levens); return r; }), 'een kapotte poort blijft gewoon kapot');
  // de kei
  const rots = await p.evaluate(() => raidStukken('rots')[0].x);
  await p.evaluate(x => { world = x + 250; ph = 0; facing = -1; }, rots);
  await wacht(800); await foto('kei_0');
  await p.evaluate(() => raidKeiRol(false));
  await wacht(500); await foto('kei_1');
  await wacht(500); await foto('kei_2');
  await wacht(1200); await foto('kei_3');
  meld(await p.evaluate(() => raidStukken('rots')[0].kei === 'gerold'), 'de kei is weggerold, het gruis ligt er');
  // vijanden: kies de plek met de hand (de knikkerzak)
  const spawn = async (k, id, hard) => p.evaluate(([k, id, hard]) => {
    const oud = raidKnikker; raidKnikker = pl => pl.find(q => q.id === id) || pl[0];
    try { mpcSpawn({ k, hard: !!hard }); } finally { raidKnikker = oud; }
  }, [k, id, hard]);
  // de eerste tent die een spawnplek is (de rechtertent is decor, spawn: false)
  const ti = await p.evaluate(() => raidStukken('tent').findIndex(q => q.spawn !== false));
  const tent = await p.evaluate(i => raidWx(raidStukken('tent')[i], RAID.stuk.tent, 576, nowScale()), ti);
  await p.evaluate(x => { world = x - 500; facing = 1; }, tent);
  await wacht(600);
  await spawn('bandiet', 't' + ti);
  const ut = await p.evaluate(([x, i]) => ({ dx: bandieten.map(o => Math.round(o.x - x)), o: raidStukken('tent')[i]._o }), [tent, ti]);
  meld(ut.dx.some(d => Math.abs(d) < 150) && ut.o > 0, 'een bandiet uit de tent, de flap gaat open (' + JSON.stringify(ut) + ')');
  await wacht(250); await foto('tent_1');
  await wacht(700); await foto('tent_2');
  await p.evaluate(() => { bandieten.length = 0; });
  // uit de rots: een hyena rechts op de grond, een kruisboog boven op het plateau, een bandiet uit de linkeropening
  const rr = await p.evaluate(() => raidWx(raidStukken('rots')[0], RAID.stuk.rots, RAID.openingen.rechts, nowScale()));
  await p.evaluate(x => { world = x + 450; facing = -1; }, rr);
  await wacht(600);
  await spawn('hyena', 'rr'); await spawn('kruisboog', 'rb'); await spawn('bandiet', 'rl');
  await wacht(500); await foto('rots_1');
  await wacht(800); await foto('rots_2');
  meld(await p.evaluate(() => kruisbogen.some(o => o.base > 300)), 'een kruisboog boven op het plateau');
  meld(await p.evaluate(x => hyenas.some(o => Math.abs(o.x - x) < 400), rr), 'een hyena uit de rechteropening');
  await p.evaluate(() => { bandieten.length = 0; hyenas.length = 0; kruisbogen.length = 0; });
  // op het plateau nooit meer dan RAID.bovenMens die geen kruisboog zijn; een kruisboog mag er dan nog wel bij
  for (let i = 0; i < 5; i++) await spawn('bandiet', 'rb');
  await spawn('kruisboog', 'rb');
  const bv = await p.evaluate(() => ({ ban: bandieten.filter(o => o.base > 300).length, krb: kruisbogen.filter(o => o.base > 300).length }));
  meld(bv.ban === 2 && bv.krb === 1, 'boven hooguit twee bandieten, een kruisboog mag er wel bij (' + JSON.stringify(bv) + ')');
  await p.evaluate(() => { bandieten.length = 0; kruisbogen.length = 0; });
  // uit een kooi: de hyena
  const kooi = await p.evaluate(() => dkLijst.find(k => k.dier === 'hyena').x);
  await p.evaluate(x => { world = x - 450; facing = 1; }, kooi);
  await wacht(600);
  await spawn('hyena', 'k' + await p.evaluate(() => dkLijst.findIndex(k => k.dier === 'hyena')));
  await wacht(350); await foto('kooi_1');
  await wacht(700); await foto('kooi_2');
  await wacht(800); await foto('kooi_3');
  meld(await p.evaluate(() => hyenas.some(o => o.mpSoort === 'hyena')), 'een hyena uit de kooi, als vijand van Co-op');
  meld(await p.evaluate(() => dkLijst.find(k => k.dier === 'hyena').st.fase === 'leeg'), 'de kooi is leeg');
  await p.evaluate(() => raidKooienVol());
  meld(await p.evaluate(() => dkLijst.filter(k => k.open === 'mpc').every(k => k.st.fase === 'dicht')), 'aan het begin van een ronde zijn de kooien weer vol');
  await p.evaluate(() => { hyenas.length = 0; });
  // de poort aanvallen: Amir boven op de muur (niemand buiten), drie bandieten buiten
  await p.evaluate(px => {
    world = px - 150; ph = Math.round((RAID.stuk.wal.grond - 177) * RAID_KY()); facing = 1;
    for (let i = 0; i < 3; i++){ const o = mpcMaak({ k: 'bandiet', hard: false }, px + 400 + i * 150, 1, 0); mpcNaMaak(o, { k: 'bandiet', hard: false }, null); }
  }, wal.px);
  await wacht(5000); await foto('poort_aanval');
  await wacht(4000);
  const na = await p.evaluate(() => raidWal().hp);
  meld(na < 7, 'bandieten slaan op de poort als niemand buiten staat (nog ' + na + ' van 7)');
  await p.evaluate(px => { world = px + 380; ph = 0; facing = -1; }, wal.px);
  await wacht(500);
  // staat Amir buiten, dan gaan ze op hem af
  const doel = await p.evaluate(() => bandieten.map(o => mpcDoel(o)));
  meld(doel.every(d => d === 0), 'staat Amir buiten, dan is hij het doel (' + doel.join(',') + ')');
  // staat Amir buiten maar boven op de rots, waar ze niet bij kunnen, dan wachten ze even en gaan dan naar de poort
  await spawn('kruisboog', 'rb');
  const top = await p.evaluate(() => { const o = kruisbogen.find(o => o.base > 300); kruisbogen.length = 0; return o && { x: o.x, h: o.base }; });
  await p.evaluate(t => { world = t.x; ph = t.h; facing = -1; }, top);
  await wacht(400);
  const d1 = await p.evaluate(() => bandieten.map(o => mpcDoel(o)));
  meld(d1.every(d => d === 0), 'Amir boven op de rots: eerst nog het doel (' + d1.join(',') + ')');
  await wacht(2600);
  const d2 = await p.evaluate(() => ({ d: bandieten.map(o => mpcDoel(o)), h: Math.round(ph) }));
  meld(d2.h > 300 && d2.d.every(d => d === 'P'), 'Amir onbereikbaar op de rots: na 2 s naar de poort (' + JSON.stringify(d2) + ')');
  await wacht(1500); await foto('poort_rots');
  await p.evaluate(px => { world = px + 380; ph = 0; facing = -1; }, wal.px);
  await wacht(300);
  const d3 = await p.evaluate(() => bandieten.map(o => mpcDoel(o)));
  meld(d3.every(d => d === 0), 'Amir weer op de grond buiten: meteen weer het doel (' + d3.join(',') + ')');
  await p.evaluate(() => { bandieten.length = 0; });
  // de zweepman slaat van verder dan de bandiet: ook zijn klappen tellen op de poort (RAID.poort.bijZweep)
  await p.evaluate(px => { raidPoortZet(RAID.poort.levens); world = px - 900; ph = 0; facing = 1; zwmLaad();
    const sp = { k: 'zweepman', hard: false }, o = mpcMaak(sp, px + 700, -1, 0); mpcNaMaak(o, sp, null); }, wal.px);
  await wacht(14000);
  const zhp = await p.evaluate(() => raidWal().hp);
  meld(zhp < 7, 'de zweepman slaat de poort (nog ' + zhp + ' van 7)');
  await p.evaluate(() => { zweepmannen.length = 0; raidPoortZet(RAID.poort.levens); });
  // het team binnen met de poort dicht: elke soort heeft een taak bij de poort (RAID_POORT_SOORTEN), zodat de ronde niet stilligt.
  // De kooiman, de schutter en de hyena halen er een leven af; een slang en een schorpioen glippen eronderdoor naar binnen
  for (const [k, wil] of [['kooiman', 'slaat'], ['kruisboog', 'slaat'], ['hyena', 'slaat'], ['slang', 'binnen'], ['scorp', 'binnen']]){
    await p.evaluate(([k, px]) => { for (const q of MPC_LIJSTEN) if (!q.los) mpcZet(q, []); raidPoortZet(RAID.poort.levens); world = px - 900; ph = 0; facing = 1;
      const sp = { k, hard: false }, o = mpcMaak(sp, px + 500, -1, 0); mpcNaMaak(o, sp, null); window.__o = Array.isArray(o) ? o[0] : o; }, [k, wal.px]);
    let uit = null;
    for (let i = 0; i < 40 && !uit; i++){
      await wacht(500);
      uit = await p.evaluate(([wil, px]) => { world = px - 900; ph = 0;
        return wil === 'slaat' ? (raidWal().hp < RAID.poort.levens ? 'nog ' + raidWal().hp : null) : (__o.x < px && mpcLeeft(__o) ? 'binnen op ' + Math.round(__o.x) : null); }, [wil, wal.px]);
    }
    const hp = await p.evaluate(() => raidWal().hp);
    meld(!!uit && (wil === 'slaat' || hp === 7), 'het team binnen: de ' + k + (wil === 'slaat' ? ' doet de poort wat' : ' glipt onder de poort door en doet hem niets') + ' (' + (uit || 'niets') + ', poort ' + hp + ')');
  }
  await p.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los) mpcZet(q, []); raidPoortZet(RAID.poort.levens); });
  // het beest uit een kooi: de ronde wacht tot hij buiten is en dood (mpcLevend telt de kooi die opengaat)
  const kooiOk = await p.evaluate(() => {
    const k = dkLijst.find(k => k.open === 'mpc' && DKOOI.beest.has(k.dier) && k.st && k.st.fase === 'dicht'); if (!k) return false;
    const C = pvp.coop; C.fase = 'golf'; C.rij = []; C.spawnKlok = 0; window.__k = k;
    raidKooiOpen(k, { k: k.dier === 'slang' ? 'slang' : k.dier, hard: false }); return true;
  });
  const kf = [];
  for (let i = 0; i < 10; i++){ await wacht(200); kf.push(await p.evaluate(() => pvp.coop.fase + '/' + __k.dier + '/' + __k.st.fase + '/' + mpcLevend().n )); }
  meld(kooiOk && kf.every(f => f.startsWith('golf/')) && await p.evaluate(() => __k.st.fase === 'leeg' && mpcLevend().n === 1), 'de ronde wacht op het beest uit de kooi (' + kf.join(',') + ')');
  await p.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los) mpcZet(q, []); pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; });
  // het huis van het dorpshoofd: de deur in elke stand, van buiten (rechts)
  const deur = await p.evaluate(() => { const q = raidHuis(); return q ? raidPoortX(q) : null; });
  meld(deur != null, 'het huis van het dorpshoofd staat links van de tempel');
  for (const n of [7, 6, 4, 2, 0]){
    await p.evaluate(([n, x]) => { raidPoortZet(n, raidHuis()); world = x + 420; ph = 0; facing = -1; }, [n, deur]);
    await wacht(700); await foto('deur_' + n);
  }
  await p.evaluate(() => raidPoortZet(RAID.huis.levens, raidHuis()));
  meld(await p.evaluate(x => level.terraces.some(t => t.rd && t.h > 1000 && Math.abs(t.r - x) < 5), deur), 'het huis is een muur tot boven het dak, met de rechterkant op de deur');
  // zolang de poort staat is de deur geen doel
  meld(await p.evaluate(() => raidDoelStuk() === raidWal()), 'zolang de poort staat slaan ze op de poort');
  // de poort kapot: drie bandieten bij de tempel, Amir ver weg bij de rots, dan slaan ze op de deur
  await p.evaluate(([px, dx]) => {
    raidPoortZet(0);
    world = px + 1200; ph = 0; facing = -1;
    for (let i = 0; i < 3; i++){ const o = mpcMaak({ k: 'bandiet', hard: false }, dx + 300 + i * 140, 1, 0); mpcNaMaak(o, { k: 'bandiet', hard: false }, null); }
  }, [wal.px, deur]);
  meld(await p.evaluate(() => raidDoelStuk() === raidHuis()), 'de poort kapot: nu is de deur het doel');
  await wacht(4500);
  await p.evaluate(x => { world = x + 520; ph = 0; facing = -1; }, deur);
  await wacht(300); await foto('deur_aanval');
  await p.evaluate(x => { world = x + 4000; }, deur);
  await wacht(3500);
  const dhp = await p.evaluate(() => raidHuis().hp);
  meld(dhp < 12, 'bandieten slaan op de deur als de poort kapot is (nog ' + dhp + ' van 12)');
  meld(await p.evaluate(() => JSON.stringify(raidNetUit()) === JSON.stringify([0, 1, raidHuis().hp, pvp.coop.fase === 'golf' ? 1 : 0])), 'de deur gaat mee in cs (' + await p.evaluate(() => JSON.stringify(raidNetUit())) + ')');
  // Amir vlak bij een bandiet aan de deur: dan vecht die met hem (RAID.huis.bij)
  const doel2 = await p.evaluate(() => { const o = bandieten[0]; world = o.x + 40; ph = 0; facing = -1; return mpcDoel(o); });
  meld(doel2 === 0, 'staat Amir bij een bandiet aan de deur, dan is hij het doel (' + doel2 + ')');
  // de deur valt: het eindscherm met de eigen tekst
  await p.evaluate(() => { bandieten.length = 0; const q = raidHuis(); while (q.hp > 0){ q.inv = 0; raidPoortRaak(false, q); } });
  await wacht(500); await foto('deur_gevallen');
  await wacht(3200);
  const eind = await p.evaluate(() => ({ fase: pvp.coop.fase, t: (document.getElementById('mpeind') || {}).innerText || '' }));
  meld(eind.fase === 'uit' && /chief's house has fallen/.test(eind.t), 'de deur gevallen: het eindscherm (' + eind.t.split('\n')[0] + ')');
  await foto('deur_eind');
  meld(!fout.length, 'geen fouten in de console' + (fout.length ? ': ' + fout[0] : ''));
  console.log(fouten ? fouten + ' FOUT' : 'alles OK', '- schermafdrukken in', UIT);
  await b.close(); srv.close();
});
