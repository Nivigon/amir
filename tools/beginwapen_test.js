// Het vinkje van de designer in Survival solo (beginWapen, mpcBeginWapen): met de stokken begin je met Kovu, met de speer met
// Golden Opportunity, ook na opnieuw starten. De fakkel, een tester en een potje zonder vinkje krijgen niets.
// node tools/beginwapen_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), SHOTS = process.argv[2] || null;
const TYPE = {'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'};
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch(), fouten = [];
  let goed = true; const kijk = (ok, w, x) => { if (!ok) goed = false; console.log((ok ? 'OK   ' : 'FOUT ') + w + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  for (const [rol, wapen, aan] of [['designer', 'stok', true], ['designer', 'speer', true], ['designer', 'vuur', true], ['designer', 'speer', false], ['tester', 'stok', true]]){
    const naam = rol + ' ' + wapen + (aan ? '' : ' zonder vinkje'), c = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
    p.on('pageerror', e => fouten.push(naam + ': ' + e.message));
    await p.addInitScript(r => localStorage.setItem('amir.rol', r), rol);
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1200);
    const vink = await p.evaluate(([w, aan]) => {
      mpSoloOpen(); mpWapenZet(w); mpBlokOpen = 'winkel'; mpLobbyToon();
      const l = [...document.querySelectorAll('#mplobby label.mprij')].find(q => /Golden Opportunity/.test(q.textContent)); if (!l) return null;
      const i = l.querySelector('input'); if (i.checked !== aan) i.click();
      return pvp.inst.coop.beginWapen;
    }, [wapen, aan]);
    kijk(rol === 'designer' ? vink === aan : vink === null, naam + ': het vinkje in de lobby', vink);
    if (SHOTS && wapen === 'stok' && vink){ await p.evaluate(() => [...document.querySelectorAll('#mplobby label.mprij')].find(q => /Golden Opportunity/.test(q.textContent)).scrollIntoView({ block: 'center' })); await p.screenshot({ path: path.join(SHOTS, 'lobby.png') }); }
    if (rol === 'tester') await p.evaluate(() => { pvp.inst.coop.beginWapen = true; });   // ook met een bewaard vinkje krijgt een tester niets
    await p.evaluate(() => mpStart());
    const wacht = async () => { await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 }); await p.waitForTimeout(1500); };
    const stand = () => p.evaluate(() => ({ kovu: kovuAan(), skin: stokAan() ? stokSkinNu() : null, goud: gsAan(), hand: speerBlauw || null, in: gsInHand(), rug: rugSperen.length, kaartje: WAPK.fase, ooit: DSV.ooit }));
    const klopt = (s, wat) => { const kr = rol === 'designer' && aan;
      kijk(s.kovu === (kr && wapen === 'stok') && s.goud === (kr && wapen === 'speer') && s.in === s.goud && (!s.kovu || s.skin === 'kovu1') && (!(s.kovu || s.goud) || s.ooit), naam + ': ' + wat, s); };
    await wacht(); klopt(await stand(), 'het wapen in de hand');
    if (SHOTS && aan) await p.screenshot({ path: path.join(SHOTS, naam.replace(/ /g, '_') + '.png') });
    if (rol === 'designer' && aan && wapen !== 'vuur'){ await p.evaluate(() => mpCoopOpnieuw()); await p.waitForTimeout(300); await wacht(); klopt(await stand(), 'ook na opnieuw starten'); }
    await c.close();
  }
  kijk(!fouten.length, 'geen fouten in de pagina', fouten);
  console.log(goed ? 'ALLES GOED' : 'NIET GOED');
  await b.close(); srv.close(); process.exit(goed ? 0 : 1);
});
