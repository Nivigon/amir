// De winkel van Duka in Survival solo: zijn de dingen even groot als in de oude winkel, ligt er niets over Leave, Ready en Undo, koopt een tweede
// klik op een upgrade altijd (ook op het woord Enhance), is het er altijd dag, en vraagt de deur op een map zonder Water Court of je Ready bent.
// node tools/winkel_koop_test.js [kaart, standaard fivelives; ook ishmul, raid, dye] [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), kaart = process.argv[2] || 'fivelives', shots = process.argv[3] || null;
const SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 702 } });
  const zeg = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms), tot = (f, ms = 20000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  let fout = 0; const meld = (ok, t) => { if (!ok) fout++; console.log((ok ? 'OK    ' : 'FOUT  ') + t); };
  p.on('pageerror', e => meld(false, e.message));
  const foto = n => shots && p.screenshot({ path: path.join(shots, kaart + '_' + n + '.png') }); if (shots) fs.mkdirSync(shots, { recursive: true });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await w(800);
  await zeg(() => { const o = kivStart; kivStart = () => o(null); mpSoloOpen(); }); await w(300);   // geen Kivuli: die zet de toonbank stil
  await zeg(k => { pvp.wapen[pvp.mij] = 'stok'; mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; Object.assign(pvp.inst.coop, { pauze: 3, winkelNa: 1, winkelEerst: true }); }); mpStart(); }, kaart);
  meld(await tot(() => pvp && pvp.coop && running && !laadWacht && pvp.coop.inWinkel && !stadTrapFade, 90000), 'in de winkel op ' + kaart + ': ' + await zeg(() => level.name));
  await zeg(() => { godMode = true; pvp.coop.goud = 500; const q = level.binnen.find(x => x.winkel); world = kamerX(q, q.kamer.winkel.r + 30); ph = 0; camVorig = null; });
  await tot(() => winkelKlaar()); await w(1000);
  // het licht: dag, hoe laat het ook is
  await zeg(() => mpcVersieZet('maan')); await w(1200); await foto('nacht');
  meld(await zeg(() => kmBuiten() === KM_BUITEN.dag[kamerG.K.licht]), 'in de diepe nacht de kleur van overdag');
  await zeg(() => winkelUIOpen()); await w(900);
  // de maat: in Amir, zoals WKK zegt
  const m = await zeg(() => ({ bord: wkk.borden[0].r.w / (CHAR_H * nowScale() * viewZoom()), wil: WKK.bord.B }));
  meld(Math.abs(m.bord / m.wil - 1) < 0.03, 'de bordjes zijn ' + m.bord.toFixed(2) + ' Amir breed (hoort ' + m.wil + ')');
  // een upgrade: twee klikken, ruim een seconde na elkaar
  await zeg(() => { const i = wkkCats().findIndex(q => q.k === 'upgrades'); wkkKies(i, 0); const e = wkkLijst('upgrades')[0]; if (!mpcWinkelHeb(e.q)) wkkKoop(); }); await w(500); await foto('upgrades');
  const open = () => zeg(() => !document.getElementById('wkkvraag').classList.contains('weg'));
  for (const [n, naam] of [[0, 'het rondje'], [1, 'het woord Enhance']]){
    await zeg(() => { wkkVraagDicht(); mpcDubbel = { id: null, t: 0 }; });
    const q = await zeg(n => { const i = wkk.upKnop[0].i, r = wkk.upKnop.filter(k => k.i === i)[n].r; return [r.x + r.w / 2, r.y + r.h / 2]; }, n);
    await p.mouse.click(...q); const een = await open(); await w(1100); await p.mouse.click(...q); await w(150);
    meld(!een && await open(), naam + ': pas de tweede klik vraagt het, ook na een seconde');
  }
  await zeg(() => { wkkVraagDicht(); pvp.coop.goud = 500; });
  const rij = await zeg(() => { const r = document.querySelectorAll('#wkkups button')[1].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.click(...rij); const na1 = await zeg(() => pvp.coop.goud); await w(1100); await p.mouse.click(...rij); await w(200);
  meld(na1 === 500 && await zeg(() => pvp.coop.goud) < 500, 'de regel op het doek: de eerste klik kiest, de tweede koopt');
  // de knoppen: nergens iets overheen (na een koop staat Undo er ook)
  for (const [W, H] of [[1536, 702], [1280, 620], [1920, 960]]){
    await p.setViewportSize({ width: W, height: H }); await w(400); await foto('knoppen_' + W);
    const dicht = await zeg(() => ['wkkklaar', 'wkkdicht', 'wkkundo', 'wkkkoop'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); let n = 0; if (!r.width) return [i, 100];
      for (let x = 1; x < 10; x++) for (let y = 1; y < 10; y++){ const e = document.elementFromPoint(r.left + r.width * x / 10, r.top + r.height * y / 10); if (e && e.id === i) n++; } return [i, Math.round(n / 0.81)]; }).filter(q => q[1] < 88));
    meld(!dicht.length, W + 'x' + H + ': Ready, Leave, Undo en Buy zijn vrij ' + (dicht.length ? JSON.stringify(dicht) : ''));
  }
  await p.setViewportSize({ width: 1536, height: 702 }); await zeg(() => winkelUIDicht()); await w(300);
  // de deur
  const vraagt = await zeg(() => kwKlaarDeur(binnenBij(world)));
  meld(vraagt === (kaart === 'fivelives'), vraagt ? 'de deur vraagt of je Ready bent' : 'de deur gaat gewoon naar buiten');
  await p.keyboard.down('ArrowRight'); await tot(() => performance.now() < wkDeurVraag || !binnenBij(world), 15000); await p.keyboard.up('ArrowRight'); await w(300); await foto('deur');
  if (vraagt){
    meld(await zeg(() => wkDeurTekst() === 'Ready to leave? E' && binnenEBij().soort === 'klaar' && !pvp.coop.mijnKlaar), 'in de deur staat de vraag, en je bent nog niet Ready');
    await p.keyboard.press('e'); await w(300); meld(await zeg(() => pvp.coop.mijnKlaar && wkDeurTekst() === 'Not ready'), 'E is Ready, en daarna staat er Not ready');
    await p.keyboard.press('e'); await w(300); meld(await zeg(() => !pvp.coop.mijnKlaar && pvp.coop.inWinkel), 'E is weer Not ready');
    await p.keyboard.press('e'); meld(await tot(() => !pvp.coop.inWinkel && !stadTrapFade, 20000), 'nog een E en je gaat naar buiten');
  } else meld(await zeg(() => !binnenBij(world) && pvp.coop.inWinkel && !pvp.coop.mijnKlaar), 'je staat buiten en bent nog niet Ready');
  console.log(fout ? fout + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(fout ? 1 : 0);
});
