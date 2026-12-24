// Kivuli bij de tempel van The Raid (Co-op solo): hij verschijnt op het plateau en wandelt door het dorp, blijft staan als je bij hem komt, E opent zijn mantel in de wereld, een
// ding kopen laat de rest hangen maar je koopt er maar een, en na 50 s loopt hij weg. Meldt OK of FOUT, met foto's.
// node tools/kivuli_tempel_test.js [uitmap]          (standaard /tmp/kivuli_tempel)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/kivuli_tempel';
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
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404) console.log('404:', r.url()); });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1500);
  await p.evaluate(() => mpSoloOpen()); await wacht(800);
  await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  await p.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; godMode = true; pvp.coop.goud = 200; const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  await wacht(1000);
  meld(await p.evaluate(() => kivTempelKaart() && kivBesluit() === null), 'The Raid: in de winkel komt hij niet');
  // een eigen knikkerzak van 2 op 14: binnen veertien rondes precies twee keer
  const n = await p.evaluate(() => { let n = 0; pvp.coop.kivZakTempel = null; for (let i = 0; i < 14; i++) if (kivBesluit(false, true)) n++; return n; });
  meld(n === 2, 'een op de zeven: 2 van de 14 rondes (' + n + ')');
  await p.evaluate(() => { kivTempelStart({ v: 3, duka: false, voorraad: ['kalebas', 'bones', 'ants', 'klei'] }); });
  const x = await p.evaluate(() => kiv.x);
  await p.evaluate(x => { world = x + 900; ph = terrainH(world); facing = -1; }, x);
  await wacht(400); await foto('1_verschijnt');
  await wacht(2600); await foto('2_staat');
  meld(await p.evaluate(() => kiv.aan && kiv.tempel && kiv.klok > 45 && kiv.klok < 50), 'hij is er, de klok (50 s) loopt vanaf zijn verschijnen (niet in beeld)');
  // hij wandelt door het dorp: eerst naar de muur toe, over de treden van de tempel naar beneden
  await wacht(5000); await foto('2b_wandelt');
  const w = await p.evaluate(x0 => ({ fase: kiv.fase, dx: kiv.x - x0, h: kiv.h, th: terrainH(kiv.x), anim: kiv.anim }), x);
  meld(w.fase === 'wandel' && w.dx > 100 && Math.abs(w.h - w.th) < 8, 'hij loopt door het dorp (' + JSON.stringify(w) + ')');
  // het pad: nergens hoger dan een trede van de tempel
  const hoog = await p.evaluate(() => { let m = 0; for (let x = KIV.tempel.pad.l; x <= KIV.tempel.pad.r; x += 20) m = Math.max(m, terrainH(x)); return m; });
  meld(hoog <= 130, 'zijn pad is gewone grond en de tempel (hoogste ' + hoog + ')');
  // erbij komen: hij blijft staan en kijkt je aan
  await p.evaluate(() => { world = kiv.x + 120; ph = kiv.h; });
  await wacht(400);
  const s1 = await p.evaluate(() => kiv.x); await wacht(500);
  meld(await p.evaluate(s1 => kiv.fase === 'rust' && kiv.x === s1 && kiv.flip, s1), 'met iemand bij hem blijft hij staan');
  await p.keyboard.press('e'); await wacht(900); await foto('3_mantel');
  meld(await p.evaluate(() => kivMantel() && !paused), 'E opent zijn mantel, het spel loopt door');
  const k0 = await p.evaluate(() => kiv.slots.filter(Boolean).length);
  await p.evaluate(() => { kiv.sel = kiv.slots.findIndex(s => s && s !== 'kalebas'); wkkKoop(); });
  await wacht(500); await foto('4_gekocht');
  const st = await p.evaluate(() => ({ v: kiv.voorraad.slice(), s: kiv.slots.filter(Boolean) }));
  meld(k0 === 4 && st.v.length === 4 && st.s.length === 4 && await p.evaluate(() => /only one thing/.test(mpcWinkelNiet(MPC_WINKEL.find(q => q.k === kiv.voorraad[1])))), 'een ding gekocht: alles blijft hangen, een tweede mag niet (' + JSON.stringify(st) + ')');
  await p.keyboard.press('Escape'); await wacht(300);
  meld(await p.evaluate(() => !winkelUIAan), 'Escape sluit de mantel');
  await p.evaluate(() => { world = kiv.x + 900; ph = terrainH(world); });
  await wacht(3500);
  meld(await p.evaluate(() => kiv.fase === 'wandel'), 'iedereen weg en de jas dicht: hij loopt verder');
  // de minuut om
  await p.evaluate(() => { kiv.klok = 0.2; });
  await wacht(1500); await foto('5_weg');
  await wacht(3500);
  meld(await p.evaluate(() => !kiv.aan), 'na de minuut loopt hij weg en is hij er niet meer');
  // de pauze tussen twee rondes (Tom, 04-12-2026): komt hij, dan duurt de pauze pauzeExtra s langer en blijft hij tot de ronde
  const pz = await p.evaluate(() => { const C = pvp.coop, R = pvp.regels.coop; C.kivZakTempel = [true]; mpcVolgendeRonde();
    return { klok: C.klok, kiv: kiv.aan && kiv.tempel, kk: kiv.klok, verwacht: R.pauze + KIV.tempel.pauzeExtra }; });
  meld(pz.kiv && Math.abs(pz.klok - pz.verwacht) < 0.01 && Math.abs(pz.kk - pz.verwacht) < 0.01, 'in de pauze: hij komt en de pauze duurt langer (' + JSON.stringify(pz) + ')');
  await p.evaluate(() => { kiv.klok = 0.2; }); await wacht(5000);
  const pz2 = await p.evaluate(() => ({ kiv: kiv.aan, klok: pvp.coop.klok, fase: pvp.coop.fase }));
  meld(!pz2.kiv && (pz2.fase !== 'wacht' || pz2.klok <= 3), 'is hij eerder weg, dan vervalt de extra tijd (' + JSON.stringify(pz2) + ')');
  const pz3 = await p.evaluate(() => { const C = pvp.coop, R = pvp.regels.coop; C.ronde = 1; C.rij = []; C.kivZakTempel = [false]; mpcVolgendeRonde(); return { klok: C.klok, kiv: kiv.aan, p: R.pauze }; });
  meld(!pz3.kiv && pz3.klok === pz3.p, 'zonder hem de gewone pauze (' + JSON.stringify(pz3) + ')');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
