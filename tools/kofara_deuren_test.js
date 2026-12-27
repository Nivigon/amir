// De deuren boven in Kofara (Co-op Survival, de map dye): wie op de galerij of het balkon naar buiten komt, blijft daar staan en zakt niet
// naar de straat (vloerBij in de Verfhof). Per soort een vijand uit een bovendeur, en zijn vloer elke halve seconde nagekeken.
// Daarna het venster lager, hoger en terug: ze blijven boven, op dezelfde plek van de galerij (vloerMeeStap).
// node tools/kofara_deuren_test.js [--kaart dye|toren|ishmul] [--shots map] [--html bestand]      --html: een andere index.html. Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const arg = n => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1]; }, HTML = arg('--html'), shots = arg('--shots'), KAART = arg('--kaart') || 'dye';
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (HTML && p.endsWith('/index.html')) p = path.resolve(HTML);
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 960, height: 540 } }), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  page.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await page.goto(url, { timeout: 120000 }); await page.waitForFunction(() => typeof mpSoloOpen === 'function');
  await page.evaluate(() => tlogZet(TLOG.rolKey, 'designer')); await page.reload(); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1200);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  await page.evaluate(k => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }), KAART); await page.click('#mpwpvuur');
  await page.waitForFunction(() => va && va.klaar && vfKan('vlam'), null, { timeout: 60000 }); await page.evaluate(() => mpStart());
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan(), null, { timeout: 300000 });

  if (shots) fs.mkdirSync(shots, { recursive: true });
  const R = await page.evaluate(async () => {
    const C = pvp.coop, uit = [], leeg = () => { for (const q of MPC_LIJSTEN) q.l().length = 0; };
    C.fase = 'wacht'; C.klok = 1e9; leeg();
    const wacht = s => new Promise(o => { const t = vsKlok, f = () => { invuln = 9; lives = 3; vsKlok - t >= s ? o() : requestAnimationFrame(f); }; f(); });
    const orig = mpcNaMaak; let deur = null; mpcNaMaak = function(o, sp, d){ deur = d; return orig.apply(this, arguments); };
    for (const k of ['bandiet', 'schildman', 'zweepman', 'kruisboog']) for (let i = 0; i < 60; i++){
      const voor = new Set(MPC_LIJSTEN.flatMap(q => q.l())); mpcSpawn({ k, hard: false });
      const e = MPC_LIJSTEN.flatMap(q => q.l()).find(o => !voor.has(o));
      if (deur && deur.verdieping > 0){ uit.push({ k, deur: deur.gevel + ':' + deur.verdieping, e, begin: e.base, hoogte: [] }); break; }
      for (const q of MPC_LIJSTEN){ const j = q.l().indexOf(e); if (j >= 0) q.l().splice(j, 1); }   // een benedendeur: opnieuw
    }
    mpcNaMaak = orig;
    for (let i = 0; i < 6; i++){ await wacht(0.5); for (const u of uit) u.hoogte.push(Math.round(u.e.base || 0)); }
    return uit.map(({ e, ...u }) => u);
  });
  for (const k of ['bandiet', 'schildman', 'zweepman', 'kruisboog']){
    const u = R.find(q => q.k === k);
    meld(u && u.begin > 200 && u.hoogte.every(h => Math.abs(h - u.begin) < 3), k + (u ? ' uit deur ' + u.deur + ' blijft boven: ' + u.hoogte.join(' ') : ' kwam nooit uit een deur boven'));
  }
  if (shots) await page.screenshot({ path: path.join(shots, 'deuren.png') });
  // een andere venstermaat (een balk van de browser erbij of eraf): drie soorten bij elke deur op de galerij, en een op straat
  await page.evaluate(() => {
    for (const q of MPC_LIJSTEN) q.l().length = 0;
    setInterval(() => { invuln = 9; lives = 3; }, 30);
    const sc = nowScale(); window.VM = [];
    for (const k of ['bandiet', 'schildman', 'zweepman', 'kruisboog']) for (const d of mpcKaart().deuren.filter(d => !d.balkon && d.verdieping > 0)){
      const o = mpcMaak({ k, hard: false }, stadDeurMaat(d, sc).cx, 1, stadDeurVloer(d, sc)); mpcNaMaak(o, { k }, d); VM.push({ k: k + ' ' + d.gevel, o });
    }
  });
  await page.waitForTimeout(2500);
  for (const [w, h] of [[960, 480], [960, 540], [960, 300], [960, 700], [960, 540]]){
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(900);
    const r = await page.evaluate(() => ({ H, n: VM.length, weg: VM.filter(e => !(e.o.base > 300)).map(e => e.k + ' op ' + Math.round(e.o.base || 0)) }));
    meld(r.H === h && r.n >= 8 && !r.weg.length, 'venster ' + w + 'x' + h + ': ' + (r.weg.length ? r.weg.join(', ') : 'alle ' + r.n + ' nog boven'));
  }
  // en Amir zelf, bij de rand van de galerij, een dak en een rieten kraamdak
  await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; });
  for (const [naam, soort, deel] of [['galerij links', 'galerij', 0.02], ['galerij rechts', 'galerij', 0.98], ['dak', 'dak', 0.95], ['riet', 'riet', 0.9]]){
    await page.evaluate(([soort, deel]) => { const p = stadPlats(nowScale()).find(p => p.stad === soort); world = p.left + (p.right - p.left) * deel; ph = p.topH; pvh = 0; onGround = true; jump = null; camFloor = ph; window.PH = ph; }, [soort, deel]);
    await page.waitForTimeout(300); const h = [await page.evaluate(() => Math.round(ph))];
    for (const hh of [480, 300, 700, 540]){ await page.setViewportSize({ width: 960, height: hh }); await page.waitForTimeout(700); h.push(await page.evaluate(() => Math.round(ph))); }
    meld(await page.evaluate(() => PH > 100) && h.every(q => Math.abs(q - h[0]) < 3), 'Amir op ' + naam + ' blijft staan: ' + h.join(' '));
  }
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
