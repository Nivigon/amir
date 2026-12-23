// Proefrit voor de vuurspuwer (VS) in de sandbox: elke actie met de echte toetsen, met een vijand erbij, en kijken of hij
// doet wat hij moet doen. node tools/vuurspuwer_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), fouten = new Set(), v = {};
  let mis = 0;
  const rit = async deel => {                       // twee delen naast elkaar, elk in zijn eigen venster
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function'); await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 }); await page.waitForTimeout(1000);
  await page.evaluate(() => { document.getElementById('sbvuur').click(); while (sbVuurSpoor !== 'embers') document.getElementById('sbvuurspoor').click(); sandboxEl.style.display = 'none'; });
  await page.waitForFunction(() => imgReady(stokBank.slag[8]) && imgReady(stokBank.blok[5]) && imgReady(stokBank.stapslag[27]) && imgReady(stokBank.springen[2])); await page.waitForTimeout(400);
  const K = page.keyboard, wacht = ms => page.evaluate(ms => new Promise(ok => { const t0 = vsKlok, w0 = performance.now(); (function kijk(){ if ((vsKlok - t0) * 1000 >= ms || performance.now() - w0 > ms * 6 + 500) ok(); else requestAnimationFrame(kijk); })(); }), ms);   // speltijd, niet de klok: ook goed op een haperende computer
  let n = deel * 20;
  const foto = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  // schoon veld, een vijand op ver Amir links van hem die stilstaat; ver null: geen
  const zet = (soort, ver, mond = 5) => page.evaluate(([soort, ver, mond]) => {
    for (const q of MPC_LIJSTEN) q.l().length = 0;
    vsReset(); vsMond = mond; world = 0; facing = -1; invuln = 0; atkCooldown = 0; hits = 0;
    if (ver != null){ sbSpawn(soort, -1, -ver * islotA()); const o = islotVijanden()[0][1]; o.x = -ver * islotA(); if (soort === 'hyena1'){ o.state = 'loer'; } o.hp = o.maxHp = 3; o.rust = 99; window.doel = o; window.vast = o.x; }
  }, [soort, ver, mond]);
  const kijk = () => page.evaluate(() => ({ mond: +vsMond.toFixed(2), hp: window.doel ? +(+doel.hp).toFixed(2) : null, brandt: vsBrandt.length, x: +(world / islotA()).toFixed(2), embers: vsEmbers.length, muren: vsMuren.length }));
  const eis = (naam, ok) => { v[naam].ok = !!ok; if (!ok) mis++; };
  if (deel === 0){
  await zet('bandiet', null); await wacht(300); await foto('staan');
  await K.down('ArrowLeft'); await wacht(500); await foto('rennen'); await K.up('ArrowLeft');
  await zet('bandiet', 0.9); await K.press('f', { delay: 40 }); await wacht(330); await foto('fakkelslag'); await wacht(500); v.slag = await kijk(); eis('slag', v.slag.hp < 3 && v.slag.mond === 5);
  await zet('bandiet', 1.8); await K.down('f'); await wacht(350); await foto('laden'); await K.up('f'); await wacht(130); await foto('blast_a'); await wacht(110); await foto('blast_b'); await wacht(500); v.blast = await kijk(); eis('blast', v.blast.hp < 3 && v.blast.brandt === 0 && Math.abs(v.blast.mond - 4) < 0.01);
  await wacht(2600); v.gebrand = await kijk(); eis('gebrand', v.gebrand.hp === v.blast.hp && v.gebrand.brandt === 0);
  await zet('bandiet', 3.6); await K.down('f'); await wacht(300); await K.up('f'); await wacht(500); v.kortMist = await kijk(); eis('kortMist', v.kortMist.hp === 3);
  await zet('bandiet', 3.3); await K.down('f'); await wacht(1000); await foto('vol'); await K.up('f'); await wacht(230); await foto('blast_vol'); await wacht(400); v.vol = await kijk(); eis('vol', v.vol.hp < 2 && Math.abs(v.vol.mond - 3) < 0.01);
  return; }
  await zet('bandiet', null, 0); await K.down('f'); await wacht(350); await K.up('f'); await wacht(120); await foto('leeg'); v.leeg = await kijk(); eis('leeg', v.leeg.mond === 0);
  // een tik op C is genoeg; altijd 2 s, ook voor een halve slok, en intussen doet geen toets iets. Een treffer breekt het af
  for (const van of [0, 4.5]){
    await zet('bandiet', null, van);
    const u = await page.evaluate(async () => {
      const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), f = t => { let n = 0; return (async () => { while (!t() && n++ < 600) await raf(); })(); };
      d('keydown', 'c'); await f(() => vsDrinkT > 0); d('keyup', 'c'); const t0 = vsKlok, x = world; let los = false;
      for (const k of ['f', 'v', 'ArrowUp', 'ArrowDown', 'ArrowLeft']) d('keydown', k);
      while (vsDrinkT > 0){ if (rol || jump || vsLaad || atkFrame >= 0 || duckT > 0 || world !== x) los = true; if (vsDrinkT > 1) for (const k of ['f', 'v', 'ArrowUp', 'ArrowDown', 'ArrowLeft']) d('keyup', k); await raf(); }
      return { duur: +(vsKlok - t0).toFixed(2), los, mond: vsMond };
    });
    v['drinken' + van] = u; eis('drinken' + van, Math.abs(u.duur - 2) < 0.08 && !u.los && u.mond === 5);
  }
  await zet('bandiet', null, 0); await K.press('c', { delay: 60 }); await wacht(400); await foto('drinken'); await wacht(500); await page.evaluate(() => { hurt = 0.3; }); await wacht(100);
  v.afgebroken = await kijk(); eis('afgebroken', v.afgebroken.mond > 1.5 && v.afgebroken.mond < 4.5 && await page.evaluate(() => vsDrinkT === 0)); await wacht(500);
  await zet('bandiet', null); await K.down('Shift'); await K.down('ArrowLeft'); await wacht(200); await K.down('f'); await wacht(560); await foto('embers'); v.embers = await kijk(); await K.up('f'); await wacht(450); await foto('embers_pof'); await K.up('ArrowLeft'); await K.up('Shift'); eis('embers', v.embers.embers >= 3 && v.embers.mond < 4.1);
  // het spoor van drank: leggen, een vijand vertragen, omdraaien en met een Blast van een kant aansteken
  await page.evaluate(() => { while (sbVuurSpoor !== 'drank') document.getElementById('sbvuurspoor').click(); });
  await zet('bandiet', null); await K.down('Shift'); await K.down('ArrowLeft'); await wacht(200); await K.down('f'); await wacht(900); await foto('drank'); await K.up('f'); await wacht(350); await K.up('ArrowLeft'); await K.up('Shift');
  v.drank = await page.evaluate(() => { const l = vsPlassen.slice(), m = l[Math.floor(l.length / 2)]; sbSpawn('bandiet', -1, m.x); const o = islotVijanden()[0][1]; o.x = m.x; o.hp = o.maxHp = 3; o.rust = 99; window.doel = o; const op = mobTraagK(o); return { plassen: l.length, mond: +vsMond.toFixed(2), traag: op, ernaast: mobTraagK({ x: m.x + 9999, base: 0 }), brandt: l.some(p => p.vuur >= 0) }; });
  eis('drank', v.drank.plassen >= 5 && v.drank.traag < 0.5 && v.drank.ernaast === 1 && !v.drank.brandt);
  await K.press('ArrowRight', { delay: 60 }); await page.evaluate(() => { vsMond = 5; }); await K.down('f'); await wacht(300); await K.up('f'); await wacht(330); await foto('drank_lont'); await wacht(350); await foto('drank_brandt');
  v.lont = await page.evaluate(() => ({ aan: vsPlassen.filter(p => p.vuur >= 0).length, van: vsPlassen.length, hp: doel.hp, brandt: vsBrandt.length })); eis('lont', v.lont.aan === v.lont.van && v.lont.van >= 5 && v.lont.hp < 3 && v.lont.brandt === 1);
  // de contactdrank: hij blijft liggen tot een vijand er zelf in loopt, dan gaat het hele spoor
  await page.evaluate(() => { while (sbVuurSpoor !== 'contact') document.getElementById('sbvuurspoor').click(); });
  await zet('bandiet', null); await K.down('Shift'); await K.down('ArrowRight'); await wacht(200); await K.down('f'); await wacht(900); await K.up('f'); await wacht(500); await K.up('ArrowRight'); await K.up('Shift'); await wacht(300); await foto('contact_ligt');
  const vooraf = await page.evaluate(() => { const l = vsPlassen, x = Math.min(...l.map(p => p.x)); sbSpawn('bandiet', -1, x - 200); const o = islotVijanden()[0][1]; o.x = x - 1.2 * islotA(); o.hp = o.maxHp = 3; o.rust = 0; window.doel = o; return { aan: l.filter(p => p.vuur >= 0).length, van: l.length }; });
  let raak = false, aan = 0; for (let i = 0; i < 50 && aan < vooraf.van; i++){ await wacht(80); const r = await page.evaluate(() => vsPlassen.filter(p => p.vuur >= 0).length); aan = Math.max(aan, r); if (r && !raak){ raak = true; await foto('contact_vlam'); } }
  await foto('contact_brandt'); v.contact = { ...vooraf, straks: aan, hp: await page.evaluate(() => doel.hp) }; eis('contact', vooraf.aan === 0 && vooraf.van >= 5 && aan === vooraf.van && v.contact.hp < 3);
  // gratis, met de fakkel
  await zet('bandiet', null); await page.evaluate(() => { for (let i = 1; i < 5; i++) vsPlassen.push({ x: -i * 0.5 * islotA(), h: 0, t: 0.3, R: 0.3 * islotA(), vuur: -1, lont: -1 }); });
  await K.press('f', { delay: 40 }); await wacht(700); v.fakkel = await page.evaluate(() => ({ aan: vsPlassen.filter(p => p.vuur >= 0).length, mond: vsMond })); eis('fakkel', v.fakkel.aan === 4 && v.fakkel.mond === 5);
  // zelf in vlam: rol door een brandende plas, F nog in de rol, en de Blast is vol en kost niets; daarna door de vijand heen
  const plas = () => page.evaluate(() => vsPlassen.push({ x: -0.8 * islotA(), h: 0, t: 1, R: 0.35 * islotA(), vuur: 0, lont: -1 }));
  await zet('bandiet', null); await page.evaluate(() => { rolKoel = 0; }); await K.press('v', { delay: 40 }); await wacht(1000); const droog = await page.evaluate(() => vsGloed);
  await zet('bandiet', 4.2, 1); await page.evaluate(() => { rolKoel = 0; }); await plas(); await K.press('v', { delay: 40 }); await wacht(480); await foto('gloed_rol'); await K.press('f', { delay: 40 });
  let vol = false; for (let i = 0; i < 20 && !vol; i++){ await wacht(30); vol = await page.evaluate(() => !!vsBlast && vsBlast.B === VS.blast.vol); } await wacht(200); await foto('gloed_blast'); await wacht(350);
  v.gloed = { droog, vol, ...(await kijk()), rolKoel: await page.evaluate(() => rolKoel) }; eis('gloed', droog === 0 && vol && v.gloed.mond >= 1 && v.gloed.hp < 2 && v.gloed.brandt === 1 && v.gloed.rolKoel === 0);
  await page.evaluate(() => { doel.x = playerX() - 0.9 * islotA(); }); await K.press('v', { delay: 40 }); await wacht(950); await K.down('ArrowLeft'); await wacht(250); await foto('gloed_rent'); v.weer = await page.evaluate(() => ({ gloed: +vsGloed.toFixed(2), loop: vsLoopK(), sporen: vsSporen.length })); await K.up('ArrowLeft'); eis('weer', v.weer.gloed > 1 && v.weer.loop === 1.3 && v.weer.sporen > 2);
  await page.evaluate(() => { vsReset(); }); await wacht(700);
  await zet('bandiet', 1.2); await K.press('ArrowUp'); await wacht(240); await K.press('f'); await wacht(120); await foto('backjump_a'); await wacht(200); await foto('backjump_b'); await wacht(700); await foto('muur'); v.backjump = await kijk(); eis('backjump', v.backjump.x > 0.8 && v.backjump.muren === 1 && v.backjump.hp < 3 && Math.abs(v.backjump.mond - 3) < 0.01);
  await zet('bandiet', 3); await page.evaluate(() => { doel.rust = 0; doel.hp = 50; const x = -1.2 * islotA(); vsMuren.push({ x, h: 0, t: 0.3, lNu: x, rNu: x }); }); 
  let dichtst = 99; for (let i = 0; i < 24; i++){ await wacht(100); dichtst = Math.min(dichtst, await page.evaluate(() => (vsMuren.length ? -doel.x / islotA() : 99))); } await foto('muur_houdt'); v.muurHoudt = { dichtst: +dichtst.toFixed(2) }; eis('muurHoudt', dichtst > 1.1);
  for (const s of ['scorp', 'hyena1', 'kooiman', 'zweepman', 'kruisboogbandiet', 'schildman']){
    try { await zet(s, 1.8); } catch (e){ v[s] = 'niet te plaatsen'; continue; }
    await K.down('f'); await wacht(300); await K.up('f'); await wacht(500); v[s] = { ...(await kijk()), schild: await page.evaluate(() => doel.schild), leeft: await page.evaluate(() => mpcLeeft(doel)) };
  }
  await page.evaluate(() => document.getElementById('sbvuur').click()); v.uit = await page.evaluate(() => ({ stokken: STOK_AAN, vuur: sbVuur })); eis('uit', !v.uit.stokken && !v.uit.vuur);
  };
  await Promise.all([rit(0), rit(1)]);
  for (const k in v) console.log(k.padEnd(10), JSON.stringify(v[k]));
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console'); console.log(mis ? mis + ' MIS' : 'alles goed');
  await browser.close(); srv.close(); process.exit(mis || fouten.size ? 1 : 0);
});
