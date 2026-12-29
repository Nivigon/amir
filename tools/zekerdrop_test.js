// De vinkjes dat Veteran's Axe en Brother's Blade zeker vallen (mpZekerVink): alleen de designer ziet ze en alleen bij hem tellen ze.
// Een tester ziet wel de vakjes van Rainibe en N'dondo, en een oud bewaard vinkje van hem telt niet. Ook in The Heist.
// node tools/zekerdrop_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = {'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg'};
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch(), fouten = [];
  let goed = true; const kijk = (ok, w, x) => { if (!ok) goed = false; console.log((ok ? 'OK   ' : 'FOUT ') + w + ' ' + JSON.stringify(x)); };
  await Promise.all(['designer', 'tester'].map(async rol => { for (const kaart of ['dye', 'heist']){   // de twee rollen naast elkaar
    const D = rol === 'designer', H = kaart === 'heist', naam = rol + ' ' + kaart;
    const c = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
    p.on('pageerror', e => fouten.push(naam + ': ' + e.message));
    await p.addInitScript(r => localStorage.setItem('amir.rol', r), rol);
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1200);
    const v = await p.evaluate(kaart => {
      mpSoloOpen(); const c = pvp.inst.coop; pvp.inst.kaart = kaart; c.vij.reinier = c.vij.nando = 'aan'; c.bijlZeker = c.speerZeker = true;
      const bin = document.createElement('div'); (kaart === 'heist' ? heistVijRaster : mpVijRaster)(bin, c);
      return { vink: [...bin.querySelectorAll('input[type=checkbox]')].map(i => i.parentNode.textContent), elites: [...bin.querySelectorAll('.mpvchip u')].map(u => u.textContent).filter(t => /Rainibe|dondo/.test(t)) };
    }, kaart);
    kijk(v.vink.length === (D ? (H ? 1 : 2) : 0), naam + ': de vinkjes', v.vink);
    kijk(v.elites.length === (H ? 1 : 2), naam + ': de elites aan of uit', v.elites);
    await p.evaluate(() => mpStart());
    await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
    const r = await p.evaluate(() => ({ bijl: pvp.regels.coop.bijlZeker, speer: pvp.regels.coop.speerZeker, elite: pvp.regels.coop.vij.reinier }));
    kijk(r.bijl === D && r.speer === D && r.elite === 'aan', naam + ': de regels van het potje', r);
    await c.close();
  } }));
  kijk(!fouten.length, 'geen fouten in de pagina', fouten);
  console.log(goed ? 'ALLES GOED' : 'NIET GOED');
  await b.close(); srv.close(); process.exit(goed ? 0 : 1);
});
